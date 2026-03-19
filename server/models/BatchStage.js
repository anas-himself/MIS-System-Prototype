const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BatchStage = sequelize.define('BatchStage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  batchId: { type: DataTypes.INTEGER, allowNull: false },
  stageName: { type: DataTypes.STRING, allowNull: false },
  stageOrder: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'in-progress', 'completed', 'failed'), defaultValue: 'pending' },
  startTime: { type: DataTypes.DATE },
  endTime: { type: DataTypes.DATE },
  operatorName: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT },
}, { tableName: 'batch_stages' });

module.exports = BatchStage;
