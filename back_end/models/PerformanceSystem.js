const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PerformanceSystem = sequelize.define('PerformanceSystem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  cycles: {
    type: DataTypes.JSON,
    allowNull: false
  },
  indicators: {
    type: DataTypes.JSON,
    allowNull: false
  },
  evaluationProcess: {
    type: DataTypes.JSON,
    allowNull: false
  },
  updateTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = PerformanceSystem;