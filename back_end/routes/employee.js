const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

// 员工信息相关路由
router.get('/info', async (req, res) => {
  try {
    const employees = await Employee.findAll();
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/info', async (req, res) => {
  const employee = new Employee(req.body);
  try {
    const newEmployee = await employee.save();
    res.status(201).json(newEmployee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/info/:id', async (req, res) => {
  try {
    const employee = await Employee.update(req.body, { where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ message: '员工不存在' });
    }
    const updatedEmployee = await Employee.findByPk(req.params.id);
    res.json(updatedEmployee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/info/:id', async (req, res) => {
  try {
    const employee = await Employee.destroy({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ message: '员工不存在' });
    }
    res.json({ message: '员工删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 批量创建员工
router.post('/info/batch', async (req, res) => {
  try {
    const employees = req.body.employees;
    const createdEmployees = await Employee.bulkCreate(employees);
    res.json(createdEmployees);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 员工状态变更路由
router.put('/transfer/:id', async (req, res) => {
  try {
    const employee = await Employee.update(req.body, { where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ message: '员工不存在' });
    }
    const updatedEmployee = await Employee.findByPk(req.params.id);
    res.json(updatedEmployee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 试用期管理路由
router.get('/probation', async (req, res) => {
  try {
    const employees = await Employee.findAll({ where: { status: '试用期' } });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;