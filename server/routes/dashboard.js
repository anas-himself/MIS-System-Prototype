const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Batch, QCTest, Order, Invoice, Employee, Expense, FinishedGood } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/dashboard/executive - Company-wide KPIs
router.get('/executive', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Revenue
    const invoices = await Invoice.findAll({ where: { invoiceDate: { [Op.gte]: sixMonthsAgo } } });
    const totalRevenue = invoices.reduce((s, i) => s + (i.totalAmount || 0), 0);

    // Expenses
    const expenses = await Expense.findAll({ where: { date: { [Op.gte]: sixMonthsAgo.toISOString().slice(0, 10) } } });
    const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);

    // Production
    const totalBatches = await Batch.count({ where: { createdAt: { [Op.gte]: sixMonthsAgo } } });
    const completedBatches = await Batch.count({ where: { status: 'completed', createdAt: { [Op.gte]: sixMonthsAgo } } });
    const batches = await Batch.findAll({ where: { status: 'completed', yield: { [Op.not]: null }, createdAt: { [Op.gte]: sixMonthsAgo } } });
    const avgOEE = batches.length ? (batches.reduce((s, b) => s + b.yield, 0) / batches.length).toFixed(1) : 0;

    // Quality
    const totalTests = await QCTest.count({ where: { createdAt: { [Op.gte]: sixMonthsAgo } } });
    const passedTests = await QCTest.count({ where: { status: 'passed', createdAt: { [Op.gte]: sixMonthsAgo } } });

    // Sales
    const totalOrders = await Order.count({ where: { orderDate: { [Op.gte]: sixMonthsAgo } } });
    const deliveredOrders = await Order.count({ where: { status: 'delivered', orderDate: { [Op.gte]: sixMonthsAgo } } });

    // Headcount
    const headcount = await Employee.count({ where: { status: 'active' } });

    // Monthly revenue trend
    const monthlyRevenue = {};
    invoices.forEach(i => {
      const month = new Date(i.invoiceDate).toISOString().slice(0, 7);
      if (!monthlyRevenue[month]) monthlyRevenue[month] = { revenue: 0, expenses: 0 };
      monthlyRevenue[month].revenue += i.totalAmount || 0;
    });
    expenses.forEach(e => {
      const month = e.date.slice(0, 7);
      if (!monthlyRevenue[month]) monthlyRevenue[month] = { revenue: 0, expenses: 0 };
      monthlyRevenue[month].expenses += e.amount || 0;
    });
    const revenueTrend = Object.entries(monthlyRevenue)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, revenue: Math.round(data.revenue), expenses: Math.round(data.expenses), profit: Math.round(data.revenue - data.expenses) }));

    // Top products by sales
    const orders = await Order.findAll({
      where: { orderDate: { [Op.gte]: sixMonthsAgo } },
      attributes: ['netAmount'],
    });

    res.json({
      kpis: {
        totalRevenue: Math.round(totalRevenue),
        totalExpenses: Math.round(totalExpenses),
        netProfit: Math.round(totalRevenue - totalExpenses),
        profitMargin: totalRevenue > 0 ? parseFloat(((totalRevenue - totalExpenses) / totalRevenue * 100).toFixed(1)) : 0,
        avgOEE: parseFloat(avgOEE),
        batchCompletion: totalBatches ? parseFloat(((completedBatches / totalBatches) * 100).toFixed(1)) : 0,
        qualityPassRate: totalTests ? parseFloat(((passedTests / totalTests) * 100).toFixed(1)) : 0,
        orderFulfillment: totalOrders ? parseFloat(((deliveredOrders / totalOrders) * 100).toFixed(1)) : 0,
        headcount,
        totalOrders,
      },
      revenueTrend,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
