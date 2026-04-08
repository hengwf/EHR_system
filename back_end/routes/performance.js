const express = require('express');
const router = express.Router();
const PerformanceSystem = require('../models/PerformanceSystem');
const PerformanceEvaluation = require('../models/PerformanceEvaluation');

// 绩效体系设置相关路由
router.get('/system', async (req, res) => {
  try {
    let system = await PerformanceSystem.findOne();
    if (!system) {
      system = new PerformanceSystem({
        cycles: [],
        indicators: [],
        evaluationProcess: {
          steps: []
        }
      });
      await system.save();
    }
    res.json(system);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/system', async (req, res) => {
  try {
    let system = await PerformanceSystem.findOne();
    if (!system) {
      system = new PerformanceSystem(req.body);
      await system.save();
    } else {
      system = await PerformanceSystem.update(req.body, { where: {} });
      system = await PerformanceSystem.findOne();
    }
    res.json(system);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 绩效评分相关路由
router.get('/evaluation', async (req, res) => {
  try {
    const evaluations = await PerformanceEvaluation.findAll();
    res.json(evaluations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/evaluation', async (req, res) => {
  const evaluation = new PerformanceEvaluation(req.body);
  try {
    const newEvaluation = await evaluation.save();
    res.status(201).json(newEvaluation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/evaluation/:id', async (req, res) => {
  try {
    const evaluation = await PerformanceEvaluation.update(req.body, { where: { id: req.params.id } });
    if (!evaluation) {
      return res.status(404).json({ message: '绩效评分记录不存在' });
    }
    const updatedEvaluation = await PerformanceEvaluation.findByPk(req.params.id);
    res.json(updatedEvaluation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/evaluation/:id', async (req, res) => {
  try {
    const evaluation = await PerformanceEvaluation.destroy({ where: { id: req.params.id } });
    if (!evaluation) {
      return res.status(404).json({ message: '绩效评分记录不存在' });
    }
    res.json({ message: '绩效评分记录删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 绩效结果应用相关路由
router.get('/result', async (req, res) => {
  try {
    const { cycleId, employeeId } = req.query;
    const query = {};
    if (cycleId) query.cycleId = cycleId;
    if (employeeId) query.employeeId = employeeId;
    
    const results = await PerformanceEvaluation.findAll({ where: query });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 批量创建绩效评分记录
router.post('/evaluation/batch', async (req, res) => {
  try {
    const { cycleId, cycleName, employeeIds } = req.body;
    const evaluations = [];
    
    for (const employeeId of employeeIds) {
      const evaluation = new PerformanceEvaluation({
        employeeId,
        cycleId,
        cycleName,
        status: '待自评'
      });
      await evaluation.save();
      evaluations.push(evaluation);
    }
    
    res.json(evaluations);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;