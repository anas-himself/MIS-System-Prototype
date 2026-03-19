const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SOP = sequelize.define('SOP', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  documentNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  title: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, allowNull: false },
  version: { type: DataTypes.STRING, defaultValue: '1.0' },
  status: { type: DataTypes.ENUM('draft', 'active', 'under_review', 'superseded', 'retired'), defaultValue: 'draft' },
  effectiveDate: { type: DataTypes.DATE },
  reviewDate: { type: DataTypes.DATE },
  expiryDate: { type: DataTypes.DATE },
  author: { type: DataTypes.STRING },
  approvedBy: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
}, { tableName: 'sops' });

const ChangeControl = sequelize.define('ChangeControl', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  changeNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  title: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('minor', 'major', 'critical'), allowNull: false },
  department: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT, allowNull: false },
  justification: { type: DataTypes.TEXT },
  impactAssessment: { type: DataTypes.TEXT },
  status: {
    type: DataTypes.ENUM('initiated', 'under_review', 'approved', 'implemented', 'closed', 'rejected'),
    defaultValue: 'initiated',
  },
  requestedBy: { type: DataTypes.STRING },
  requestedDate: { type: DataTypes.DATE },
  approvedBy: { type: DataTypes.STRING },
  approvedDate: { type: DataTypes.DATE },
  implementedDate: { type: DataTypes.DATE },
  relatedSopId: { type: DataTypes.INTEGER },
}, { tableName: 'change_controls' });

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER },
  action: { type: DataTypes.STRING, allowNull: false },
  entity: { type: DataTypes.STRING, allowNull: false },
  entityId: { type: DataTypes.INTEGER },
  oldValues: { type: DataTypes.TEXT },
  newValues: { type: DataTypes.TEXT },
  ipAddress: { type: DataTypes.STRING },
  timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'audit_logs' });

module.exports = { SOP, ChangeControl, AuditLog };
