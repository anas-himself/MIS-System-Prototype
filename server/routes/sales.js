const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Customer, Order, OrderItem, Invoice, FinishedGood } = require('../models');
const { authenticate, authorizeModule } = require('../middleware/auth');

router.use(authenticate);

// GET /api/sales/customers
router.get('/customers', async (req, res) => {
  try {
    const customers = await Customer.findAll({ order: [['name', 'ASC']] });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/orders
router.get('/orders', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { orderNumber: { [Op.like]: `%${search}%` } },
      ];
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: Customer, as: 'customer', attributes: ['name', 'region'] },
        { model: OrderItem, as: 'items', include: [{ model: FinishedGood, as: 'product', attributes: ['name', 'code'] }] },
      ],
      order: [['orderDate', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ orders: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/orders/:id
router.get('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: OrderItem, as: 'items', include: [{ model: FinishedGood, as: 'product' }] },
        { model: Invoice, as: 'invoice' },
      ],
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sales/orders
router.post('/orders', async (req, res) => {
  try {
    const order = await Order.create(req.body);
    if (req.body.items && req.body.items.length > 0) {
      await Promise.all(req.body.items.map(item =>
        OrderItem.create({ ...item, orderId: order.id })
      ));
    }
    const fullOrder = await Order.findByPk(order.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: OrderItem, as: 'items' },
      ],
    });
    if (req.app.get('io')) {
      req.app.get('io').emit('order:created', fullOrder);
    }
    res.status(201).json(fullOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/sales/invoices
router.get('/invoices', async (req, res) => {
  try {
    const invoices = await Invoice.findAll({
      include: [
        { model: Customer, as: 'customer', attributes: ['name'] },
        { model: Order, as: 'order', attributes: ['orderNumber'] },
      ],
      order: [['invoiceDate', 'DESC']],
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const totalOrders = await Order.count({ where: { orderDate: { [Op.gte]: sixMonthsAgo } } });
    const deliveredOrders = await Order.count({ where: { status: 'delivered', orderDate: { [Op.gte]: sixMonthsAgo } } });
    const pendingOrders = await Order.count({ where: { status: { [Op.in]: ['pending', 'confirmed', 'processing'] } } });

    const orders = await Order.findAll({
      where: { orderDate: { [Op.gte]: sixMonthsAgo } },
      include: [{ model: Customer, as: 'customer', attributes: ['name', 'region'] }],
    });

    // Monthly sales
    const monthlySales = {};
    orders.forEach(o => {
      const month = new Date(o.orderDate).toISOString().slice(0, 7);
      if (!monthlySales[month]) monthlySales[month] = { revenue: 0, orders: 0 };
      monthlySales[month].revenue += o.netAmount || 0;
      monthlySales[month].orders += 1;
    });
    const salesTrend = Object.entries(monthlySales)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, ...data }));

    // Top customers
    const customerSales = {};
    orders.forEach(o => {
      const name = o.customer?.name || 'Unknown';
      if (!customerSales[name]) customerSales[name] = 0;
      customerSales[name] += o.netAmount || 0;
    });
    const topCustomers = Object.entries(customerSales)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, revenue]) => ({ name, revenue: Math.round(revenue) }));

    // Sales by region
    const regionSales = {};
    orders.forEach(o => {
      const region = o.customer?.region || 'Unknown';
      if (!regionSales[region]) regionSales[region] = 0;
      regionSales[region] += o.netAmount || 0;
    });
    const salesByRegion = Object.entries(regionSales).map(([region, revenue]) => ({ region, revenue: Math.round(revenue) }));

    const totalRevenue = orders.reduce((s, o) => s + (o.netAmount || 0), 0);
    const fulfillmentRate = totalOrders ? ((deliveredOrders / totalOrders) * 100).toFixed(1) : 0;

    res.json({
      kpis: {
        totalOrders,
        deliveredOrders,
        pendingOrders,
        totalRevenue: Math.round(totalRevenue),
        fulfillmentRate: parseFloat(fulfillmentRate),
        avgOrderValue: totalOrders ? Math.round(totalRevenue / totalOrders) : 0,
      },
      salesTrend,
      topCustomers,
      salesByRegion,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
