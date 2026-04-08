const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SalaryStructure = sequelize.define('SalaryStructure', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  basicSalary: {
    type: DataTypes.NUMBER,
    allowNull: false
  },
  allowances: {
    type: DataTypes.JSON,
    allowNull: false
  },
  deductions: {
    type: DataTypes.JSON,
    allowNull: false
  },
  updateTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = SalaryStructure;