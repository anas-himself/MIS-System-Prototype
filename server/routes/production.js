const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Batch, ProductionLine, BatchStage, DowntimeEvent } = require('../models');
const { authenticate, authorizeModule } = require('../middleware/auth');

router.use(authenticate);
router.use(authorizeModule('production'));

// GET /api/production/lines
router.get('/lines', async (req, res) => {
  try {
    const lines = await ProductionLine.findAll({ order: [['name', 'ASC']] });
    res.json(lines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/production/batches
router.get('/batches', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { batchNumber: { [Op.like]: `%${search}%` } },
        { productName: { [Op.like]: `%${search}%` } },
      ];
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Batch.findAndCountAll({
      where,
      include: [{ model: ProductionLine, as: 'productionLine' }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ batches: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/production/batches/:id
router.get('/batches/:id', async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id, {
      include: [
        { model: ProductionLine, as: 'productionLine' },
        { model: BatchStage, as: 'stages', order: [['stageOrder', 'ASC']] },
      ],
    });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    res.json(batch);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/production/batches
router.post('/batches', async (req, res) => {
  try {
    const batch = await Batch.create(req.body);
    // Create default stages
    const stages = ['Dispensing', 'Granulation', 'Compression', 'Coating', 'Packaging'];
    await Promise.all(stages.map((name, i) =>
      BatchStage.create({ batchId: batch.id, stageName: name, stageOrder: i + 1 })
    ));
    const fullBatch = await Batch.findByPk(batch.id, {
      include: [
        { model: ProductionLine, as: 'productionLine' },
        { model: BatchStage, as: 'stages' },
      ],
    });
    if (req.app.get('io')) {
      req.app.get('io').emit('batch:created', fullBatch);
    }
    res.status(201).json(fullBatch);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/production/batches/:id
router.put('/batches/:id', async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    await batch.update(req.body);
    const updated = await Batch.findByPk(batch.id, {
      include: [{ model: ProductionLine, as: 'productionLine' }],
    });
    if (req.app.get('io')) {
      req.app.get('io').emit('batch:updated', updated);
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/production/downtime
router.get('/downtime', async (req, res) => {
  try {
    const events = await DowntimeEvent.findAll({
      include: [{ model: ProductionLine, as: 'productionLine' }],
      order: [['startTime', 'DESC']],
      limit: 100,
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/production/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const totalBatches = await Batch.count({ where: { createdAt: { [Op.gte]: sixMonthsAgo } } });
    const completedBatches = await Batch.count({ where: { status: 'completed', createdAt: { [Op.gte]: sixMonthsAgo } } });
    const inProgressBatches = await Batch.count({ where: { status: 'in-progress' } });
    const onHoldBatches = await Batch.count({ where: { status: 'on-hold' } });

    // Monthly production
    const batches = await Batch.findAll({
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      attributes: ['status', 'plannedQuantity', 'actualQuantity', 'createdAt', 'yield'],
    });

    const monthlyData = {};
    batches.forEach(b => {
      const month = new Date(b.createdAt).toISOString().slice(0, 7);
      if (!monthlyData[month]) monthlyData[month] = { planned: 0, actual: 0, count: 0, completed: 0 };
      monthlyData[month].planned += b.plannedQuantity || 0;
      monthlyData[month].actual += b.actualQuantity || 0;
      monthlyData[month].count += 1;
      if (b.status === 'completed') monthlyData[month].completed += 1;
    });

    const monthlyProduction = Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, ...data }));

    // Line utilization
    const lines = await ProductionLine.findAll({
      include: [{ model: Batch, as: 'batches', where: { createdAt: { [Op.gte]: sixMonthsAgo } }, required: false }],
    });
    const lineUtilization = lines.map(l => ({
      name: l.name,
      batchCount: l.batches?.length || 0,
      status: l.status,
    }));

    // Downtime by reason
    const downtimeEvents = await DowntimeEvent.findAll({
      where: { startTime: { [Op.gte]: sixMonthsAgo } },
    });
    const downtimeByReason = {};
    downtimeEvents.forEach(d => {
      if (!downtimeByReason[d.reason]) downtimeByReason[d.reason] = 0;
      downtimeByReason[d.reason] += d.durationMinutes || 0;
    });
    const downtimeChart = Object.entries(downtimeByReason).map(([reason, minutes]) => ({ reason, minutes: Math.round(minutes) }));

    // Average yield
    const completedWithYield = batches.filter(b => b.status === 'completed' && b.yield);
    const avgYield = completedWithYield.length > 0
      ? (completedWithYield.reduce((s, b) => s + b.yield, 0) / completedWithYield.length).toFixed(1)
      : 0;

    res.json({
      kpis: {
        totalBatches,
        completedBatches,
        inProgressBatches,
        onHoldBatches,
        completionRate: totalBatches ? ((completedBatches / totalBatches) * 100).toFixed(1) : 0,
        avgYield: parseFloat(avgYield),
      },
      monthlyProduction,
      lineUtilization,
      downtimeChart,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
