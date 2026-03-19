const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Customer = sequelize.define('Customer', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  type: { type: DataTypes.ENUM('hospital', 'distributor', 'pharmacy', 'government', 'export'), allowNull: false },
  region: { type: DataTypes.STRING, allowNull: false },
  city: { type: DataTypes.STRING },
  contactPerson: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  creditLimit: { type: DataTypes.FLOAT, defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'customers' });

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  orderNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  customerId: { type: DataTypes.INTEGER, allowNull: false },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'),
    defaultValue: 'pending',
  },
  orderDate: { type: DataTypes.DATE, allowNull: false },
  expectedDelivery: { type: DataTypes.DATE },
  actualDelivery: { type: DataTypes.DATE },
  totalAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
  discount: { type: DataTypes.FLOAT, defaultValue: 0 },
  tax: { type: DataTypes.FLOAT, defaultValue: 0 },
  netAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
  paymentStatus: { type: DataTypes.ENUM('unpaid', 'partial', 'paid'), defaultValue: 'unpaid' },
  shippingAddress: { type: DataTypes.TEXT },
  notes: { type: DataTypes.TEXT },
}, { tableName: 'orders' });

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes.INTEGER, allowNull: false },
  finishedGoodId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.FLOAT, allowNull: false },
  unitPrice: { type: DataTypes.FLOAT, allowNull: false },
  totalPrice: { type: DataTypes.FLOAT, allowNull: false },
}, { tableName: 'order_items' });

const Invoice = sequelize.define('Invoice', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  orderId: { type: DataTypes.INTEGER, allowNull: false },
  customerId: { type: DataTypes.INTEGER, allowNull: false },
  invoiceDate: { type: DataTypes.DATE, allowNull: false },
  dueDate: { type: DataTypes.DATE },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  tax: { type: DataTypes.FLOAT, defaultValue: 0 },
  totalAmount: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled'), defaultValue: 'draft' },
  paidDate: { type: DataTypes.DATE },
  paidAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { tableName: 'invoices' });

module.exports = { Customer, Order, OrderItem, Invoice };
