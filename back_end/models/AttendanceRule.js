const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceRule = sequelize.define('AttendanceRule', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  groups: {
    type: DataTypes.JSON,
    allowNull: false
  },
  holidays: {
    type: DataTypes.JSON,
    allowNull: false
  },
  exceptionRules: {
    type: DataTypes.JSON,
    allowNull: false
  },
  updateTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = AttendanceRule;