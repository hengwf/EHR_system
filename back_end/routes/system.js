const express = require('express');
const router = express.Router();
const Organization = require('../models/Organization');
const Role = require('../models/Role');

// 组织架构相关路由
router.get('/organization', async (req, res) => {
  try {
    const organization = await Organization.findOne();
    if (!organization) {
      const newOrg = new Organization({
        name: '默认公司',
        structure: []
      });
      await newOrg.save();
      res.json(newOrg);
    } else {
      res.json(organization);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/organization', async (req, res) => {
  try {
    let organization = await Organization.findOne();
    if (!organization) {
      organization = new Organization(req.body);
      await organization.save();
    } else {
      organization = await Organization.update(req.body, { where: {} });
      organization = await Organization.findOne();
    }
    res.json(organization);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 角色权限相关路由
router.get('/role', async (req, res) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/role', async (req, res) => {
  const role = new Role(req.body);
  try {
    const newRole = await role.save();
    res.status(201).json(newRole);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/role/:id', async (req, res) => {
  try {
    const role = await Role.update(req.body, { where: { id: req.params.id } });
    if (!role) {
      return res.status(404).json({ message: '角色不存在' });
    }
    const updatedRole = await Role.findByPk(req.params.id);
    res.json(updatedRole);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/role/:id', async (req, res) => {
  try {
    const role = await Role.destroy({ where: { id: req.params.id } });
    if (!role) {
      return res.status(404).json({ message: '角色不存在' });
    }
    res.json({ message: '角色删除成功' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;