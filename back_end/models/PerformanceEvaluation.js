const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PerformanceEvaluation = sequelize.define('PerformanceEvaluation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  cycleId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  cycleName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  selfEvaluation: {
    type: DataTypes.JSON
  },
  departmentEvaluation: {
    type: DataTypes.JSON
  },
  hrEvaluation: {
    type: DataTypes.JSON
  },
  finalScore: {
    type: DataTypes.NUMBER
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: '待自评'
  },
  appeal: {
    type: DataTypes.JSON
  },
  createTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

module.exports = PerformanceEvaluation;