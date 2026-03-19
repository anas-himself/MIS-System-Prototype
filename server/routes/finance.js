const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Expense, Invoice, Order, FinishedGood } = require('../models');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// GET /api/finance/expenses
router.get('/expenses', async (req, res) => {
  try {
    const { category, page = 1, limit = 50 } = req.query;
    const where = {};
    if (category) where.category = category;
    const offset = (page - 1) * limit;
    const { count, rows } = await Expense.findAndCountAll({
      where,
      order: [['date', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({ expenses: rows, total: count, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/finance/expenses
router.post('/expenses', async (req, res) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/finance/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Revenue from invoices
    const invoices = await Invoice.findAll({
      where: { invoiceDate: { [Op.gte]: sixMonthsAgo } },
    });
    const totalRevenue = invoices.reduce((s, i) => s + (i.totalAmount || 0), 0);
    const paidRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.totalAmount || 0), 0);

    // Expenses
    const expenses = await Expense.findAll({
      where: { date: { [Op.gte]: sixMonthsAgo.toISOString().slice(0, 10) } },
    });
    const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);

    // Monthly revenue vs expenses
    const monthlyFinance = {};
    invoices.forEach(i => {
      const month = new Date(i.invoiceDate).toISOString().slice(0, 7);
      if (!monthlyFinance[month]) monthlyFinance[month] = { revenue: 0, expenses: 0 };
      monthlyFinance[month].revenue += i.totalAmount || 0;
    });
    expenses.forEach(e => {
      const month = e.date.slice(0, 7);
      if (!monthlyFinance[month]) monthlyFinance[month] = { revenue: 0, expenses: 0 };
      monthlyFinance[month].expenses += e.amount || 0;
    });
    const financeTrend = Object.entries(monthlyFinance)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        revenue: Math.round(data.revenue),
        expenses: Math.round(data.expenses),
        profit: Math.round(data.revenue - data.expenses),
      }));

    // Expenses by category
    const expByCategory = {};
    expenses.forEach(e => {
      if (!expByCategory[e.category]) expByCategory[e.category] = 0;
      expByCategory[e.category] += e.amount || 0;
    });
    const expensesByCategory = Object.entries(expByCategory)
      .map(([category, amount]) => ({ category, amount: Math.round(amount) }));

    // Profit margin
    const profitMargin = totalRevenue > 0 ? (((totalRevenue - totalExpenses) / totalRevenue) * 100).toFixed(1) : 0;

    res.json({
      kpis: {
        totalRevenue: Math.round(totalRevenue),
        totalExpenses: Math.round(totalExpenses),
        netProfit: Math.round(totalRevenue - totalExpenses),
        profitMargin: parseFloat(profitMargin),
        paidRevenue: Math.round(paidRevenue),
        outstandingRevenue: Math.round(totalRevenue - paidRevenue),
      },
      financeTrend,
      expensesByCategory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
