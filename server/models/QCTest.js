const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const QCTest = sequelize.define('QCTest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  testNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  batchId: { type: DataTypes.INTEGER },
  testType: {
    type: DataTypes.ENUM('raw_material', 'in_process', 'finished_product', 'stability', 'environmental'),
    allowNull: false,
  },
  testName: { type: DataTypes.STRING, allowNull: false },
  parameter: { type: DataTypes.STRING },
  specification: { type: DataTypes.STRING },
  result: { type: DataTypes.STRING },
  numericalResult: { type: DataTypes.FLOAT },
  unit: { type: DataTypes.STRING },
  status: {
    type: DataTypes.ENUM('pending', 'in-progress', 'passed', 'failed', 'retest'),
    defaultValue: 'pending',
  },
  testedBy: { type: DataTypes.STRING },
  testedDate: { type: DataTypes.DATE },
  reviewedBy: { type: DataTypes.STRING },
  reviewedDate: { type: DataTypes.DATE },
  notes: { type: DataTypes.TEXT },
  dueDate: { type: DataTypes.DATE },
}, { tableName: 'qc_tests' });

module.exports = QCTest;
