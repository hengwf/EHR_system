const sequelize = require('./config/database');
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

// 生成测试数据
async function generateTestData() {
  try {
    // 同步数据库
    await sequelize.sync({ force: true });
    console.log('数据库同步成功');

    // 1. 生成组织架构数据
    const organization = await Organization.create({
      name: '测试公司',
      structure: [
        {
          id: '1',
          name: '技术部',
          parentId: '0',
          children: [
            {
              id: '1-1',
              name: '前端开发组',
              parentId: '1',
              children: []
            },
            {
              id: '1-2',
              name: '后端开发组',
              parentId: '1',
              children: []
            }
          ]
        },
        {
          id: '2',
          name: '人力资源部',
          parentId: '0',
          children: []
        },
        {
          id: '3',
          name: '财务部',
          parentId: '0',
          children: []
        }
      ]
    });
    console.log('组织架构数据生成成功');

    // 2. 生成角色权限数据
    const roles = [
      {
        name: '管理员',
        permissions: ['system', 'employee', 'attendance', 'salary', 'performance']
      },
      {
        name: 'HR',
        permissions: ['employee', 'attendance', 'salary', 'performance']
      },
      {
        name: '员工',
        permissions: ['attendance']
      }
    ];
    for (const role of roles) {
      await Role.create(role);
    }
    console.log('角色权限数据生成成功');

    // 3. 生成员工数据
    const employees = [
      {
        name: '张三',
        gender: '男',
        birthDate: '1990-01-01',
        department: '技术部',
        position: '前端开发工程师',
        entryDate: '2020-01-01',
        status: '在职',
        probationEndDate: '2020-04-01'
      },
      {
        name: '李四',
        gender: '女',
        birthDate: '1992-02-02',
        department: '技术部',
        position: '后端开发工程师',
        entryDate: '2020-02-01',
        status: '在职',
        probationEndDate: '2020-05-01'
      },
      {
        name: '王五',
        gender: '男',
        birthDate: '1991-03-03',
        department: '人力资源部',
        position: 'HR专员',
        entryDate: '2019-12-01',
        status: '在职',
        probationEndDate: '2020-03-01'
      },
      {
        name: '赵六',
        gender: '女',
        birthDate: '1993-04-04',
        department: '财务部',
        position: '会计',
        entryDate: '2020-03-01',
        status: '在职',
        probationEndDate: '2020-06-01'
      }
    ];
    for (const employee of employees) {
      await Employee.create(employee);
    }
    console.log('员工数据生成成功');

    // 4. 生成考勤规则数据
    const attendanceRule = await AttendanceRule.create({
      groups: [
        {
          name: '标准工时',
          workHours: 8,
          checkinTime: '09:00',
          checkoutTime: '18:00',
          restStartTime: '12:00',
          restEndTime: '13:00'
        }
      ],
      holidays: [
        '2024-01-01', // 元旦
        '2024-02-10', // 春节
        '2024-04-04', // 清明节
        '2024-05-01', // 劳动节
        '2024-06-10', // 端午节
        '2024-09-17', // 中秋节
        '2024-10-01'  // 国庆节
      ],
      exceptionRules: [
        {
          type: '迟到',
          maxMinutes: 30,
          penalty: '扣减工资'
        },
        {
          type: '早退',
          maxMinutes: 30,
          penalty: '扣减工资'
        },
        {
          type: '旷工',
          penalty: '扣减工资'
        }
      ]
    });
    console.log('考勤规则数据生成成功');

    // 5. 生成打卡记录数据
    const employeesList = await Employee.findAll();
    const checkinRecords = [];
    for (const employee of employeesList) {
      // 生成最近7天的打卡记录
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        checkinRecords.push({
          employeeId: employee.id,
          date: dateStr,
          checkinTime: '09:0' + (i % 5), // 模拟不同的打卡时间
          checkoutTime: '18:0' + (i % 5),
          status: '正常'
        });
      }
    }
    for (const record of checkinRecords) {
      await CheckinRecord.create(record);
    }
    console.log('打卡记录数据生成成功');

    // 6. 生成请假加班数据
    const leaveOvertimeRecords = [
      {
        employeeId: employeesList[0].id,
        type: '请假',
        leaveType: '事假',
        startDate: '2024-01-15',
        endDate: '2024-01-16',
        days: 2,
        reason: '家中有事',
        status: '已批准'
      },
      {
        employeeId: employeesList[1].id,
        type: '加班',
        overtimeType: '工作日加班',
        date: '2024-01-20',
        hours: 2,
        reason: '项目赶工',
        status: '已批准'
      }
    ];
    for (const record of leaveOvertimeRecords) {
      await LeaveOvertime.create(record);
    }
    console.log('请假加班数据生成成功');

    // 7. 生成薪酬结构数据
    const salaryStructure = await SalaryStructure.create({
      basicSalary: 5000,
      allowances: [
        { name: '交通补贴', amount: 500 },
        { name: '餐补', amount: 300 },
        { name: '住房补贴', amount: 800 }
      ],
      deductions: [
        { name: '个税', rate: 0.03 },
        { name: '社保', rate: 0.08 },
        { name: '公积金', rate: 0.05 }
      ]
    });
    console.log('薪酬结构数据生成成功');

    // 8. 生成薪酬核算数据
    const salaryCalculations = [];
    for (const employee of employeesList) {
      salaryCalculations.push({
        employeeId: employee.id,
        month: '2024-01',
        basicSalary: 5000,
        allowances: 1600,
        overtimePay: 0,
        deductions: 1000,
        tax: 150,
        socialSecurity: 400,
        housingFund: 250,
        netSalary: 5800,
        status: '已核算'
      });
    }
    for (const calculation of salaryCalculations) {
      await SalaryCalculation.create(calculation);
    }
    console.log('薪酬核算数据生成成功');

    // 9. 生成绩效体系数据
    const performanceSystem = await PerformanceSystem.create({
      cycles: [
        {
          id: 1,
          name: '2023年Q4',
          startDate: '2023-10-01',
          endDate: '2023-12-31',
          status: '已结束'
        },
        {
          id: 2,
          name: '2024年Q1',
          startDate: '2024-01-01',
          endDate: '2024-03-31',
          status: '进行中'
        }
      ],
      indicators: [
        { id: 1, name: '工作完成度', type: 'KPI', weight: 40, description: '按时完成工作任务的程度' },
        { id: 2, name: '工作质量', type: 'KPI', weight: 30, description: '工作成果的质量' },
        { id: 3, name: '团队协作', type: '行为指标', weight: 20, description: '与团队成员的协作能力' },
        { id: 4, name: '创新能力', type: 'OKR', weight: 10, description: '提出创新想法的能力' }
      ],
      evaluationProcess: {
        steps: [
          { name: '员工自评', role: '自评', deadline: '2024-03-15' },
          { name: '部门评分', role: '部门评分', deadline: '2024-03-22' },
          { name: 'HR审核', role: 'HR审核', deadline: '2024-03-31' }
        ]
      }
    });
    console.log('绩效体系数据生成成功');

    // 10. 生成绩效评分数据
    const performanceEvaluations = [];
    for (const employee of employeesList) {
      performanceEvaluations.push({
        employeeId: employee.id,
        cycleId: 2,
        cycleName: '2024年Q1',
        selfEvaluation: {
          scores: [
            { indicatorId: 1, indicatorName: '工作完成度', score: 85, comments: '工作完成情况良好' },
            { indicatorId: 2, indicatorName: '工作质量', score: 90, comments: '工作质量较高' },
            { indicatorId: 3, indicatorName: '团队协作', score: 80, comments: '团队协作良好' },
            { indicatorId: 4, indicatorName: '创新能力', score: 75, comments: '创新能力有待提高' }
          ],
          totalScore: 82.5,
          comments: '本季度工作表现良好',
          submitTime: new Date()
        },
        departmentEvaluation: {
          scores: [
            { indicatorId: 1, indicatorName: '工作完成度', score: 80, comments: '工作完成情况较好' },
            { indicatorId: 2, indicatorName: '工作质量', score: 85, comments: '工作质量良好' },
            { indicatorId: 3, indicatorName: '团队协作', score: 85, comments: '团队协作能力强' },
            { indicatorId: 4, indicatorName: '创新能力', score: 70, comments: '创新能力需要加强' }
          ],
          totalScore: 80,
          comments: '表现稳定，有一定的提升空间',
          evaluator: '部门经理',
          submitTime: new Date()
        },
        hrEvaluation: {
          scores: [
            { indicatorId: 1, indicatorName: '工作完成度', score: 82, comments: '工作完成情况良好' },
            { indicatorId: 2, indicatorName: '工作质量', score: 88, comments: '工作质量较高' },
            { indicatorId: 3, indicatorName: '团队协作', score: 83, comments: '团队协作良好' },
            { indicatorId: 4, indicatorName: '创新能力', score: 72, comments: '创新能力有待提高' }
          ],
          totalScore: 81.25,
          comments: '整体表现良好，建议在创新能力方面加强',
          evaluator: 'HR经理',
          submitTime: new Date()
        },
        finalScore: 81.25,
        status: '已完成'
      });
    }
    for (const evaluation of performanceEvaluations) {
      await PerformanceEvaluation.create(evaluation);
    }
    console.log('绩效评分数据生成成功');

    console.log('所有测试数据生成完成');
    sequelize.close();
  } catch (error) {
    console.error('生成测试数据失败:', error);
    sequelize.close();
  }
}

generateTestData();
