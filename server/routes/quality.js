const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { QCTest, NonConformance, Batch } = require('../models');
const { authenticate, authorizeModule } = require('../middleware/auth');

router.use(authenticate);
router.use(authorizeModule('quality'));

// GET /api/quality/tests
router.get('/tests', async (req, res) => {
  try {
    const { status, testType, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (testType) where.testType = testType;
    if (search) {
      where[Op.or] = [
        { testNumber: { [Op.like]: `%${search}%` } },
        { testName: { [Op.like]: `%${search}%` } },
      ];
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await QCTest.findAndCountAll({
      where,
      include: [{ model: Batch, as: 'batch', attributes: ['batchNumber', 'productName'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ tests: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/quality/tests/:id
router.get('/tests/:id', async (req, res) => {
  try {
    const test = await QCTest.findByPk(req.params.id, {
      include: [{ model: Batch, as: 'batch' }],
    });
    if (!test) return res.status(404).json({ error: 'Test not found' });
    res.json(test);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/quality/tests
router.post('/tests', async (req, res) => {
  try {
    const test = await QCTest.create(req.body);
    if (req.app.get('io')) {
      req.app.get('io').emit('qctest:created', test);
    }
    res.status(201).json(test);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/quality/tests/:id
router.put('/tests/:id', async (req, res) => {
  try {
    const test = await QCTest.findByPk(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found' });
    await test.update(req.body);
    if (req.app.get('io')) {
      req.app.get('io').emit('qctest:updated', test);
    }
    res.json(test);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/quality/non-conformances
router.get('/non-conformances', async (req, res) => {
  try {
    const ncs = await NonConformance.findAll({
      include: [
        { model: Batch, as: 'batch', attributes: ['batchNumber', 'productName'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(ncs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/quality/non-conformances
router.post('/non-conformances', async (req, res) => {
  try {
    const nc = await NonConformance.create(req.body);
    res.status(201).json(nc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/quality/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const totalTests = await QCTest.count({ where: { createdAt: { [Op.gte]: sixMonthsAgo } } });
    const passedTests = await QCTest.count({ where: { status: 'passed', createdAt: { [Op.gte]: sixMonthsAgo } } });
    const failedTests = await QCTest.count({ where: { status: 'failed', createdAt: { [Op.gte]: sixMonthsAgo } } });
    const pendingTests = await QCTest.count({ where: { status: 'pending' } });
    const overdueTests = await QCTest.count({
      where: { status: 'pending', dueDate: { [Op.lt]: new Date() } },
    });

    // Monthly defect rate
    const tests = await QCTest.findAll({
      where: { createdAt: { [Op.gte]: sixMonthsAgo }, status: { [Op.in]: ['passed', 'failed'] } },
      attributes: ['status', 'createdAt', 'testType'],
    });

    const monthlyData = {};
    tests.forEach(t => {
      const month = new Date(t.createdAt).toISOString().slice(0, 7);
      if (!monthlyData[month]) monthlyData[month] = { total: 0, failed: 0 };
      monthlyData[month].total += 1;
      if (t.status === 'failed') monthlyData[month].failed += 1;
    });

    const defectRateTrend = Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        defectRate: ((data.failed / data.total) * 100).toFixed(1),
        total: data.total,
        failed: data.failed,
      }));

    // Test type distribution
    const testsByType = {};
    tests.forEach(t => {
      if (!testsByType[t.testType]) testsByType[t.testType] = 0;
      testsByType[t.testType] += 1;
    });
    const typeDistribution = Object.entries(testsByType).map(([type, count]) => ({ type, count }));

    // Open NCs
    const openNCs = await NonConformance.count({ where: { status: { [Op.in]: ['open', 'investigating'] } } });
    const totalNCs = await NonConformance.count({ where: { createdAt: { [Op.gte]: sixMonthsAgo } } });

    res.json({
      kpis: {
        totalTests,
        passedTests,
        failedTests,
        pendingTests,
        overdueTests,
        passRate: totalTests ? ((passedTests / (passedTests + failedTests)) * 100).toFixed(1) : 0,
        openNCs,
        totalNCs,
      },
      defectRateTrend,
      typeDistribution,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
