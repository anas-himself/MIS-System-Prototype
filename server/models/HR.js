const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.STRING, allowNull: false, unique: true },
  firstName: { type: DataTypes.STRING, allowNull: false },
  lastName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  department: {
    type: DataTypes.ENUM('production', 'quality', 'inventory', 'sales', 'hr', 'finance', 'it', 'admin', 'regulatory'),
    allowNull: false,
  },
  designation: { type: DataTypes.STRING },
  joinDate: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.ENUM('active', 'on_leave', 'resigned', 'terminated'), defaultValue: 'active' },
  salary: { type: DataTypes.FLOAT },
  managerId: { type: DataTypes.INTEGER },
}, { tableName: 'employees' });

const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.ENUM('present', 'absent', 'half_day', 'on_leave', 'holiday', 'weekend'), allowNull: false },
  checkIn: { type: DataTypes.TIME },
  checkOut: { type: DataTypes.TIME },
  hoursWorked: { type: DataTypes.FLOAT },
  overtime: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { tableName: 'attendance' });

const LeaveRequest = sequelize.define('LeaveRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  leaveType: { type: DataTypes.ENUM('sick', 'casual', 'earned', 'maternity', 'paternity', 'unpaid'), allowNull: false },
  startDate: { type: DataTypes.DATEONLY, allowNull: false },
  endDate: { type: DataTypes.DATEONLY, allowNull: false },
  days: { type: DataTypes.FLOAT, allowNull: false },
  reason: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
  approvedBy: { type: DataTypes.STRING },
  approvedDate: { type: DataTypes.DATE },
}, { tableName: 'leave_requests' });

module.exports = { Employee, Attendance, LeaveRequest };
