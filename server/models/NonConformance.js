const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NonConformance = sequelize.define('NonConformance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ncNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  batchId: { type: DataTypes.INTEGER },
  qcTestId: { type: DataTypes.INTEGER },
  type: { type: DataTypes.ENUM('deviation', 'oos', 'complaint', 'capa'), allowNull: false },
  severity: { type: DataTypes.ENUM('minor', 'major', 'critical'), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  rootCause: { type: DataTypes.TEXT },
  correctiveAction: { type: DataTypes.TEXT },
  preventiveAction: { type: DataTypes.TEXT },
  status: {
    type: DataTypes.ENUM('open', 'investigating', 'resolved', 'closed'),
    defaultValue: 'open',
  },
  assignedTo: { type: DataTypes.STRING },
  dueDate: { type: DataTypes.DATE },
  closedDate: { type: DataTypes.DATE },
}, { tableName: 'non_conformances' });

module.exports = NonConformance;
