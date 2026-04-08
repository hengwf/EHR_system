const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SalaryCalculation = sequelize.define('SalaryCalculation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  month: {
    type: DataTypes.STRING,
    allowNull: false
  },
  basicSalary: {
    type: DataTypes.NUMBER,
    allowNull: false
  },
  allowances: {
    type: DataTypes.NUMBER,
    allowNull: false
  },
  overtimePay: {
    type: DataTypes.NUMBER,
    defaultValue: 0
  },
  deductions: {
    type: DataTypes.NUMBER,
    defaultValue: 0
  },
  tax: {
    type: DataTypes.NUMBER,
    defaultValue: 0
  },
  socialSecurity: {
    type: DataTypes.NUMBER,
    defaultValue: 0
  },
  housingFund: {
    type: DataTypes.NUMBER,
    defaultValue: 0
  },
  netSalary: {
    type: DataTypes.NUMBER,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: '待核算'
  },
  createTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = SalaryCalculation;