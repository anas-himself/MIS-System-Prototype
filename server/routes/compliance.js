const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { SOP, ChangeControl, AuditLog } = require('../models');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/sops', async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.department) where.department = req.query.department;
    res.json(await SOP.findAll({ where, order: [['documentNumber', 'ASC']] }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/sops', async (req, res) => {
  try { res.status(201).json(await SOP.create(req.body)); }
  catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/change-controls', async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    res.json(await ChangeControl.findAll({
      where, include: [{ model: SOP, as: 'relatedSop', attributes: ['documentNumber', 'title'] }],
      order: [['requestedDate', 'DESC']],
    }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/change-controls', async (req, res) => {
  try { res.status(201).json(await ChangeControl.create(req.body)); }
  catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/audit-logs', async (req, res) => {
  try {
    const where = {};
    if (req.query.entity) where.entity = req.query.entity;
    const offset = ((req.query.page || 1) - 1) * 50;
    const { count, rows } = await AuditLog.findAndCountAll({ where, order: [['timestamp', 'DESC']], limit: 50, offset });
    res.json({ logs: rows, total: count, page: parseInt(req.query.page || 1) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/dashboard', async (req, res) => {
  try {
    const threeMonths = new Date(); threeMonths.setMonth(threeMonths.getMonth() + 3);
    const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const totalSOPs = await SOP.count();
    const activeSOPs = await SOP.count({ where: { status: 'active' } });
    const expiringSOPs = await SOP.count({ where: { expiryDate: { [Op.lte]: threeMonths }, status: 'active' } });
    const pendingChanges = await ChangeControl.count({ where: { status: { [Op.in]: ['initiated', 'under_review'] } } });
    const audits = await AuditLog.findAll({ where: { timestamp: { [Op.gte]: sixMonthsAgo } } });
    const auditByEntity = {};
    audits.forEach(a => { auditByEntity[a.entity] = (auditByEntity[a.entity] || 0) + 1; });
    const sops = await SOP.findAll({ where: { status: 'active' } });
    const sopByDept = {};
    sops.forEach(s => { sopByDept[s.department] = (sopByDept[s.department] || 0) + 1; });
    res.json({
      kpis: { totalSOPs, activeSOPs, expiringSOPs, pendingChanges, totalAuditEntries: audits.length },
      recentAudits: await AuditLog.findAll({ order: [['timestamp', 'DESC']], limit: 20 }),
      auditSummary: Object.entries(auditByEntity).map(([entity, count]) => ({ entity, count })),
      sopsByDepartment: Object.entries(sopByDept).map(([department, count]) => ({ department, count })),
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
