const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  gender: {
    type: DataTypes.ENUM('男', '女')
  },
  birthDate: {
    type: DataTypes.DATE
  },
  department: {
    type: DataTypes.STRING
  },
  position: {
    type: DataTypes.STRING
  },
  entryDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('在职', '离职', '试用期'),
    defaultValue: '试用期'
  },
  probationEndDate: {
    type: DataTypes.DATE
  },
  createTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = Employee;