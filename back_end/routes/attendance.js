const express = require('express');
const router = express.Router();
const AttendanceRule = require('../models/AttendanceRule');
const CheckinRecord = require('../models/CheckinRecord');
const LeaveOvertime = require('../models/LeaveOvertime');

// 考勤规则相关路由
router.get('/rule', async (req, res) => {
  try {
    const rule = await AttendanceRule.findOne();
    if (!rule) {
      const newRule = new AttendanceRule({
        groups: [],
        holidays: [],
        exceptionRules: []
      });
      await newRule.save();
      res.json(newRule);
    } else {
      res.json(rule);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/rule', async (req, res) => {
  try {
    let rule = await AttendanceRule.findOne();
    if (!rule) {
      rule = new AttendanceRule(req.body);
      await rule.save();
    } else {
      rule = await AttendanceRule.update(req.body, { where: {} });
      rule = await AttendanceRule.findOne();
    }
    res.json(rule);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 打卡记录相关路由
router.get('/checkin', async (req, res) => {
  try {
    const records = await CheckinRecord.findAll();
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/checkin', async (req, res) => {
  const record = new CheckinRecord(req.body);
  try {
    const newRecord = await record.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/checkin/:id', async (req, res) => {
  try {
    const record = await CheckinRecord.update(req.body, { where: { id: req.params.id } });
    if (!record) {
      return res.status(404).json({ message: '打卡记录不存在' });
    }
    const updatedRecord = await CheckinRecord.findByPk(req.params.id);
    res.json(updatedRecord);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/checkin/:id', async (req, res) => {
  try {
    const record = await CheckinRecord.destroy({ where: { id: req.params.id } });
    if (!record) {
      return res.status(404).json({ message: '打卡记录不存在' });
    }
    res.json({ message: '打卡记录删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 请假加班相关路由
router.get('/leave', async (req, res) => {
  try {
    const records = await LeaveOvertime.findAll();
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/leave', async (req, res) => {
  const record = new LeaveOvertime(req.body);
  try {
    const newRecord = await record.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/leave/:id', async (req, res) => {
  try {
    const record = await LeaveOvertime.update(req.body, { where: { id: req.params.id } });
    if (!record) {
      return res.status(404).json({ message: '请假加班记录不存在' });
    }
    const updatedRecord = await LeaveOvertime.findByPk(req.params.id);
    res.json(updatedRecord);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/leave/:id', async (req, res) => {
  try {
    const record = await LeaveOvertime.destroy({ where: { id: req.params.id } });
    if (!record) {
      return res.status(404).json({ message: '请假加班记录不存在' });
    }
    res.json({ message: '请假加班记录删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;