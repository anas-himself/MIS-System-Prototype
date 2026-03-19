const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RawMaterial = sequelize.define('RawMaterial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  category: { type: DataTypes.ENUM('api', 'excipient', 'packaging', 'solvent', 'other'), allowNull: false },
  unit: { type: DataTypes.STRING, defaultValue: 'kg' },
  currentStock: { type: DataTypes.FLOAT, defaultValue: 0 },
  reorderLevel: { type: DataTypes.FLOAT, defaultValue: 100 },
  unitPrice: { type: DataTypes.FLOAT },
  supplier: { type: DataTypes.STRING },
  warehouse: { type: DataTypes.STRING, defaultValue: 'Main Warehouse' },
  expiryDate: { type: DataTypes.DATE },
  lastRestocked: { type: DataTypes.DATE },
}, { tableName: 'raw_materials' });

const FinishedGood = sequelize.define('FinishedGood', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  category: { type: DataTypes.ENUM('tablet', 'capsule', 'liquid', 'injectable', 'cream', 'other'), allowNull: false },
  unit: { type: DataTypes.STRING, defaultValue: 'units' },
  currentStock: { type: DataTypes.FLOAT, defaultValue: 0 },
  reorderLevel: { type: DataTypes.FLOAT, defaultValue: 500 },
  unitPrice: { type: DataTypes.FLOAT },
  sellingPrice: { type: DataTypes.FLOAT },
  warehouse: { type: DataTypes.STRING, defaultValue: 'Finished Goods Warehouse' },
  expiryDate: { type: DataTypes.DATE },
  shelfLife: { type: DataTypes.INTEGER, comment: 'months' },
}, { tableName: 'finished_goods' });

const StockMovement = sequelize.define('StockMovement', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  itemType: { type: DataTypes.ENUM('raw_material', 'finished_good'), allowNull: false },
  itemId: { type: DataTypes.INTEGER, allowNull: false },
  movementType: { type: DataTypes.ENUM('inward', 'outward', 'adjustment', 'return'), allowNull: false },
  quantity: { type: DataTypes.FLOAT, allowNull: false },
  unit: { type: DataTypes.STRING },
  referenceNumber: { type: DataTypes.STRING },
  reason: { type: DataTypes.STRING },
  performedBy: { type: DataTypes.STRING },
  movementDate: { type: DataTypes.DATE, allowNull: false },
  warehouse: { type: DataTypes.STRING },
}, { tableName: 'stock_movements' });

module.exports = { RawMaterial, FinishedGood, StockMovement };
