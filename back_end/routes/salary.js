const express = require('express');
const router = express.Router();
const SalaryStructure = require('../models/SalaryStructure');
const SalaryCalculation = require('../models/SalaryCalculation');

// 薪酬结构相关路由
router.get('/structure', async (req, res) => {
  try {
    const structure = await SalaryStructure.findOne();
    if (!structure) {
      const newStructure = new SalaryStructure({
        basicSalary: 0,
        allowances: [],
        deductions: []
      });
      await newStructure.save();
      res.json(newStructure);
    } else {
      res.json(structure);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/structure', async (req, res) => {
  try {
    let structure = await SalaryStructure.findOne();
    if (!structure) {
      structure = new SalaryStructure(req.body);
      await structure.save();
    } else {
      structure = await SalaryStructure.update(req.body, { where: {} });
      structure = await SalaryStructure.findOne();
    }
    res.json(structure);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 薪酬核算相关路由
router.get('/calculation', async (req, res) => {
  try {
    const calculations = await SalaryCalculation.findAll();
    res.json(calculations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/calculation', async (req, res) => {
  const calculation = new SalaryCalculation(req.body);
  try {
    const newCalculation = await calculation.save();
    res.status(201).json(newCalculation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/calculation/:id', async (req, res) => {
  try {
    const calculation = await SalaryCalculation.update(req.body, { where: { id: req.params.id } });
    if (!calculation) {
      return res.status(404).json({ message: '薪酬核算记录不存在' });
    }
    const updatedCalculation = await SalaryCalculation.findByPk(req.params.id);
    res.json(updatedCalculation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/calculation/:id', async (req, res) => {
  try {
    const calculation = await SalaryCalculation.destroy({ where: { id: req.params.id } });
    if (!calculation) {
      return res.status(404).json({ message: '薪酬核算记录不存在' });
    }
    res.json({ message: '薪酬核算记录删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 批量核算薪酬
router.post('/calculation/batch', async (req, res) => {
  try {
    const calculations = req.body.calculations;
    const createdCalculations = await SalaryCalculation.bulkCreate(calculations);
    res.json(createdCalculations);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 薪酬发放查询路由
router.get('/payment', async (req, res) => {
  try {
    const payments = await SalaryCalculation.findAll();
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/payment/:id', async (req, res) => {
  try {
    const payment = await SalaryCalculation.update({ status: '已发放', paymentDate: new Date() }, { where: { id: req.params.id } });
    if (!payment) {
      return res.status(404).json({ message: '薪酬发放记录不存在' });
    }
    const updatedPayment = await SalaryCalculation.findByPk(req.params.id);
    res.json(updatedPayment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;