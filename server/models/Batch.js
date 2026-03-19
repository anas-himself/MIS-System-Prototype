const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Batch = sequelize.define('Batch', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  batchNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  productName: { type: DataTypes.STRING, allowNull: false },
  productCode: { type: DataTypes.STRING, allowNull: false },
  productionLineId: { type: DataTypes.INTEGER, allowNull: false },
  status: {
    type: DataTypes.ENUM('planned', 'in-progress', 'completed', 'on-hold', 'rejected'),
    defaultValue: 'planned',
  },
  plannedQuantity: { type: DataTypes.FLOAT, allowNull: false },
  actualQuantity: { type: DataTypes.FLOAT, defaultValue: 0 },
  unit: { type: DataTypes.STRING, defaultValue: 'units' },
  startDate: { type: DataTypes.DATE },
  endDate: { type: DataTypes.DATE },
  plannedStartDate: { type: DataTypes.DATE, allowNull: false },
  plannedEndDate: { type: DataTypes.DATE, allowNull: false },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), defaultValue: 'medium' },
  notes: { type: DataTypes.TEXT },
  yield: { type: DataTypes.FLOAT, comment: 'percentage yield' },
}, { tableName: 'batches' });

module.exports = Batch;
