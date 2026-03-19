const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductionLine = sequelize.define('ProductionLine', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  type: { type: DataTypes.ENUM('tablet', 'capsule', 'liquid', 'injectable', 'packaging'), allowNull: false },
  capacity: { type: DataTypes.FLOAT, comment: 'units per hour' },
  status: { type: DataTypes.ENUM('active', 'maintenance', 'inactive'), defaultValue: 'active' },
  location: { type: DataTypes.STRING },
}, { tableName: 'production_lines' });

module.exports = ProductionLine;
