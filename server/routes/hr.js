const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Employee, Attendance, LeaveRequest } = require('../models');
const { authenticate, authorizeModule } = require('../middleware/auth');

router.use(authenticate);

// GET /api/hr/employees
router.get('/employees', async (req, res) => {
  try {
    const { department, search } = req.query;
    const where = {};
    if (department) where.department = department;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { employeeId: { [Op.like]: `%${search}%` } },
      ];
    }
    const employees = await Employee.findAll({ where, order: [['firstName', 'ASC']] });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/hr/attendance
router.get('/attendance', async (req, res) => {
  try {
    const { date, employeeId, page = 1, limit = 50 } = req.query;
    const where = {};
    if (date) where.date = date;
    if (employeeId) where.employeeId = employeeId;
    const offset = (page - 1) * limit;
    const { count, rows } = await Attendance.findAndCountAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['firstName', 'lastName', 'employeeId', 'department'] }],
      order: [['date', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ records: rows, total: count, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/hr/leave-requests
router.get('/leave-requests', async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;
    const requests = await LeaveRequest.findAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['firstName', 'lastName', 'employeeId', 'department'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/hr/leave-requests
router.post('/leave-requests', async (req, res) => {
  try {
    const request = await LeaveRequest.create(req.body);
    res.status(201).json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/hr/leave-requests/:id
router.put('/leave-requests/:id', async (req, res) => {
  try {
    const request = await LeaveRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ error: 'Leave request not found' });
    await request.update(req.body);
    res.json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/hr/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const totalEmployees = await Employee.count({ where: { status: 'active' } });
    const pendingLeaves = await LeaveRequest.count({ where: { status: 'pending' } });

    // Department distribution
    const employees = await Employee.findAll({ where: { status: 'active' } });
    const deptDist = {};
    employees.forEach(e => {
      if (!deptDist[e.department]) deptDist[e.department] = 0;
      deptDist[e.department] += 1;
    });
    const departmentDistribution = Object.entries(deptDist).map(([dept, count]) => ({ department: dept, count }));

    // Monthly absenteeism
    const attendance = await Attendance.findAll({
      where: { date: { [Op.gte]: sixMonthsAgo.toISOString().slice(0, 10) } },
    });
    const monthlyAtt = {};
    attendance.forEach(a => {
      const month = a.date.slice(0, 7);
      if (!monthlyAtt[month]) monthlyAtt[month] = { total: 0, absent: 0, present: 0 };
      monthlyAtt[month].total += 1;
      if (a.status === 'absent') monthlyAtt[month].absent += 1;
      if (a.status === 'present') monthlyAtt[month].present += 1;
    });
    const absenteeismTrend = Object.entries(monthlyAtt)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        absenteeismRate: data.total ? ((data.absent / data.total) * 100).toFixed(1) : 0,
        present: data.present,
        absent: data.absent,
      }));

    // Leave summary
    const leaves = await LeaveRequest.findAll({
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
    });
    const leaveByType = {};
    leaves.forEach(l => {
      if (!leaveByType[l.leaveType]) leaveByType[l.leaveType] = 0;
      leaveByType[l.leaveType] += l.days;
    });
    const leaveSummary = Object.entries(leaveByType).map(([type, days]) => ({ type, days }));

    res.json({
      kpis: {
        totalEmployees,
        pendingLeaves,
        avgAttendance: attendance.length ? (((attendance.filter(a => a.status === 'present').length) / attendance.length) * 100).toFixed(1) : 0,
        newHires: employees.filter(e => new Date(e.joinDate) >= sixMonthsAgo).length,
      },
      departmentDistribution,
      absenteeismTrend,
      leaveSummary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
