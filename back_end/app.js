const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sequelize = require('./config/database');

// 导入所有模型
const Organization = require('./models/Organization');
const Role = require('./models/Role');
const Employee = require('./models/Employee');
const AttendanceRule = require('./models/AttendanceRule');
const CheckinRecord = require('./models/CheckinRecord');
const LeaveOvertime = require('./models/LeaveOvertime');
const SalaryStructure = require('./models/SalaryStructure');
const SalaryCalculation = require('./models/SalaryCalculation');
const PerformanceSystem = require('./models/PerformanceSystem');
const PerformanceEvaluation = require('./models/PerformanceEvaluation');

// 同步数据库
async function syncDatabase() {
  try {
    await sequelize.sync({ alter: true });
    console.log('数据库同步成功');
  } catch (error) {
    console.error('数据库同步失败:', error);
  }
}

syncDatabase();

const app = express();

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 路由
app.get('/', (req, res) => {
  res.send('EHR系统后端服务');
});

// 系统管理路由
const systemRoutes = require('./routes/system');
app.use('/system', systemRoutes);

// 员工管理路由
const employeeRoutes = require('./routes/employee');
app.use('/employee', employeeRoutes);

// 考勤管理路由
const attendanceRoutes = require('./routes/attendance');
app.use('/attendance', attendanceRoutes);

// 薪酬管理路由
const salaryRoutes = require('./routes/salary');
app.use('/salary', salaryRoutes);

// 绩效管理路由
const performanceRoutes = require('./routes/performance');
app.use('/performance', performanceRoutes);

// 启动服务
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`服务运行在端口 ${PORT}`);
});