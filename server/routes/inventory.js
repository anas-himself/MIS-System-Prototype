const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { RawMaterial, FinishedGood, StockMovement } = require('../models');
const { authenticate, authorizeModule } = require('../middleware/auth');

router.use(authenticate);
router.use(authorizeModule('inventory'));

// GET /api/inventory/raw-materials
router.get('/raw-materials', async (req, res) => {
  try {
    const { search, category } = req.query;
    const where = {};
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } },
      ];
    }
    const items = await RawMaterial.findAll({ where, order: [['name', 'ASC']] });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/inventory/finished-goods
router.get('/finished-goods', async (req, res) => {
  try {
    const { search, category } = req.query;
    const where = {};
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } },
      ];
    }
    const items = await FinishedGood.findAll({ where, order: [['name', 'ASC']] });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/inventory/raw-materials
router.post('/raw-materials', async (req, res) => {
  try {
    const item = await RawMaterial.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/inventory/finished-goods
router.post('/finished-goods', async (req, res) => {
  try {
    const item = await FinishedGood.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/inventory/movements
router.get('/movements', async (req, res) => {
  try {
    const { itemType, page = 1, limit = 50 } = req.query;
    const where = {};
    if (itemType) where.itemType = itemType;
    const offset = (page - 1) * limit;
    const { count, rows } = await StockMovement.findAndCountAll({
      where,
      order: [['movementDate', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ movements: rows, total: count, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/inventory/movements
router.post('/movements', async (req, res) => {
  try {
    const movement = await StockMovement.create(req.body);
    // Update stock level
    const Model = req.body.itemType === 'raw_material' ? RawMaterial : FinishedGood;
    const item = await Model.findByPk(req.body.itemId);
    if (item) {
      const qty = req.body.movementType === 'outward' ? -req.body.quantity : req.body.quantity;
      await item.update({ currentStock: item.currentStock + qty });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('stock:updated', { itemType: req.body.itemType, itemId: req.body.itemId });
    }
    res.status(201).json(movement);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/inventory/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const rawMaterials = await RawMaterial.findAll();
    const finishedGoods = await FinishedGood.findAll();

    const lowStockRM = rawMaterials.filter(r => r.currentStock <= r.reorderLevel);
    const lowStockFG = finishedGoods.filter(f => f.currentStock <= f.reorderLevel);

    const threeMonths = new Date();
    threeMonths.setMonth(threeMonths.getMonth() + 3);
    const expiringRM = rawMaterials.filter(r => r.expiryDate && new Date(r.expiryDate) <= threeMonths);
    const expiringFG = finishedGoods.filter(f => f.expiryDate && new Date(f.expiryDate) <= threeMonths);

    // Stock value by category
    const rmByCategory = {};
    rawMaterials.forEach(r => {
      if (!rmByCategory[r.category]) rmByCategory[r.category] = 0;
      rmByCategory[r.category] += (r.currentStock * (r.unitPrice || 0));
    });
    const stockByCategory = Object.entries(rmByCategory).map(([category, value]) => ({ category, value: Math.round(value) }));

    // Monthly movements
    const movements = await StockMovement.findAll({
      where: { movementDate: { [Op.gte]: sixMonthsAgo } },
    });
    const monthlyMovements = {};
    movements.forEach(m => {
      const month = new Date(m.movementDate).toISOString().slice(0, 7);
      if (!monthlyMovements[month]) monthlyMovements[month] = { inward: 0, outward: 0 };
      if (m.movementType === 'inward') monthlyMovements[month].inward += m.quantity;
      else if (m.movementType === 'outward') monthlyMovements[month].outward += m.quantity;
    });
    const movementTrend = Object.entries(monthlyMovements)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, ...data }));

    const totalRMValue = rawMaterials.reduce((s, r) => s + (r.currentStock * (r.unitPrice || 0)), 0);
    const totalFGValue = finishedGoods.reduce((s, f) => s + (f.currentStock * (f.unitPrice || 0)), 0);

    res.json({
      kpis: {
        totalRawMaterials: rawMaterials.length,
        totalFinishedGoods: finishedGoods.length,
        lowStockAlerts: lowStockRM.length + lowStockFG.length,
        expiringItems: expiringRM.length + expiringFG.length,
        totalStockValue: Math.round(totalRMValue + totalFGValue),
        totalRMValue: Math.round(totalRMValue),
        totalFGValue: Math.round(totalFGValue),
      },
      lowStockRM: lowStockRM.map(r => ({ id: r.id, name: r.name, code: r.code, current: r.currentStock, reorder: r.reorderLevel })),
      lowStockFG: lowStockFG.map(f => ({ id: f.id, name: f.name, code: f.code, current: f.currentStock, reorder: f.reorderLevel })),
      expiringItems: [...expiringRM.map(r => ({ ...r.toJSON(), type: 'Raw Material' })), ...expiringFG.map(f => ({ ...f.toJSON(), type: 'Finished Good' }))],
      stockByCategory,
      movementTrend,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
