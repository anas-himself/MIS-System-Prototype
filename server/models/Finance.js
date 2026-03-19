const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Expense = sequelize.define('Expense', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  category: {
    type: DataTypes.ENUM('raw_materials', 'labor', 'utilities', 'maintenance', 'logistics', 'marketing', 'admin', 'other'),
    allowNull: false,
  },
  description: { type: DataTypes.STRING, allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  department: { type: DataTypes.STRING },
  approvedBy: { type: DataTypes.STRING },
  referenceNumber: { type: DataTypes.STRING },
  vendor: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('pending', 'approved', 'paid', 'rejected'), defaultValue: 'pending' },
}, { tableName: 'expenses' });

module.exports = { Expense };
