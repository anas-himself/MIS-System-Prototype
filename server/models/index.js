const sequelize = require('../config/database');
const User = require('./User');
const ProductionLine = require('./ProductionLine');
const Batch = require('./Batch');
const BatchStage = require('./BatchStage');
const DowntimeEvent = require('./DowntimeEvent');
const QCTest = require('./QCTest');
const NonConformance = require('./NonConformance');
const { RawMaterial, FinishedGood, StockMovement } = require('./Inventory');
const { Customer, Order, OrderItem, Invoice } = require('./Sales');
const { Employee, Attendance, LeaveRequest } = require('./HR');
const { Expense } = require('./Finance');
const { SOP, ChangeControl, AuditLog } = require('./Compliance');

// ─── Associations ──────────────────────────────────────────

// Production
Batch.belongsTo(ProductionLine, { foreignKey: 'productionLineId', as: 'productionLine' });
ProductionLine.hasMany(Batch, { foreignKey: 'productionLineId', as: 'batches' });

BatchStage.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });
Batch.hasMany(BatchStage, { foreignKey: 'batchId', as: 'stages' });

DowntimeEvent.belongsTo(ProductionLine, { foreignKey: 'productionLineId', as: 'productionLine' });
ProductionLine.hasMany(DowntimeEvent, { foreignKey: 'productionLineId', as: 'downtimeEvents' });
DowntimeEvent.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

// Quality
QCTest.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });
Batch.hasMany(QCTest, { foreignKey: 'batchId', as: 'qcTests' });

NonConformance.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });
NonConformance.belongsTo(QCTest, { foreignKey: 'qcTestId', as: 'qcTest' });
Batch.hasMany(NonConformance, { foreignKey: 'batchId', as: 'nonConformances' });

// Sales
Order.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Customer.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });

OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });

OrderItem.belongsTo(FinishedGood, { foreignKey: 'finishedGoodId', as: 'product' });

Invoice.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Invoice.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Order.hasOne(Invoice, { foreignKey: 'orderId', as: 'invoice' });

// HR
Attendance.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });
Employee.hasMany(Attendance, { foreignKey: 'employeeId', as: 'attendanceRecords' });

LeaveRequest.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });
Employee.hasMany(LeaveRequest, { foreignKey: 'employeeId', as: 'leaveRequests' });

// Compliance
ChangeControl.belongsTo(SOP, { foreignKey: 'relatedSopId', as: 'relatedSop' });

module.exports = {
  sequelize,
  User,
  ProductionLine,
  Batch,
  BatchStage,
  DowntimeEvent,
  QCTest,
  NonConformance,
  RawMaterial,
  FinishedGood,
  StockMovement,
  Customer,
  Order,
  OrderItem,
  Invoice,
  Employee,
  Attendance,
  LeaveRequest,
  Expense,
  SOP,
  ChangeControl,
  AuditLog,
};
