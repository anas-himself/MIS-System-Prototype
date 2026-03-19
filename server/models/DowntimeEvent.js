const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DowntimeEvent = sequelize.define('DowntimeEvent', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productionLineId: { type: DataTypes.INTEGER, allowNull: false },
  batchId: { type: DataTypes.INTEGER },
  reason: {
    type: DataTypes.ENUM('maintenance', 'breakdown', 'changeover', 'material_shortage', 'quality_issue', 'planned', 'other'),
    allowNull: false,
  },
  description: { type: DataTypes.TEXT },
  startTime: { type: DataTypes.DATE, allowNull: false },
  endTime: { type: DataTypes.DATE },
  durationMinutes: { type: DataTypes.FLOAT },
  resolved: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'downtime_events' });

module.exports = DowntimeEvent;
