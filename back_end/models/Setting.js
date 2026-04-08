const mongoose = require('mongoose');

const SettingSchema = new mongoose.Schema({
  companyInfo: {
    name: { type: String, required: true },
    address: { type: String },
    phone: { type: String },
    email: { type: String }
  },
  securityRules: {
    passwordExpireDays: { type: Number, default: 90 },
    loginAttempts: { type: Number, default: 5 },
    lockoutDuration: { type: Number, default: 30 } // 分钟
  },
  updateTime: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Setting', SettingSchema);