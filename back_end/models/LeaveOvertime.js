const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LeaveOvertime = sequelize.define('LeaveOvertime', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false
  },
  leaveType: {
    type: DataTypes.STRING
  },
  overtimeType: {
    type: DataTypes.STRING
  },
  startDate: {
    type: DataTypes.DATEONLY
  },
  endDate: {
    type: DataTypes.DATEONLY
  },
  date: {
    type: DataTypes.DATEONLY
  },
  days: {
    type: DataTypes.NUMBER
  },
  hours: {
    type: DataTypes.NUMBER
  },
  reason: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: '待审批'
  },
  createTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = LeaveOvertime;