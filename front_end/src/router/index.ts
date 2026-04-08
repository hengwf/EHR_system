import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    children: [
      // 系统管理
      {
        path: '/system/organization',
        name: 'Organization',
        component: () => import('../views/system/Organization.vue')
      },
      {
        path: '/system/role',
        name: 'Role',
        component: () => import('../views/system/Role.vue')
      },
      {
        path: '/system/setting',
        name: 'Setting',
        component: () => import('../views/system/Setting.vue')
      },
      // 员工管理
      {
        path: '/employee/info',
        name: 'EmployeeInfo',
        component: () => import('../views/employee/Info.vue')
      },
      {
        path: '/employee/transfer',
        name: 'EmployeeTransfer',
        component: () => import('../views/employee/Transfer.vue')
      },
      {
        path: '/employee/probation',
        name: 'EmployeeProbation',
        component: () => import('../views/employee/Probation.vue')
      },
      // 考勤管理
      {
        path: '/attendance/rule',
        name: 'AttendanceRule',
        component: () => import('../views/attendance/Rule.vue')
      },
      {
        path: '/attendance/checkin',
        name: 'AttendanceCheckin',
        component: () => import('../views/attendance/Checkin.vue')
      },
      {
        path: '/attendance/leave',
        name: 'AttendanceLeave',
        component: () => import('../views/attendance/Leave.vue')
      },
      {
        path: '/attendance/statistics',
        name: 'AttendanceStatistics',
        component: () => import('../views/attendance/Statistics.vue')
      },
      // 薪酬管理
      {
        path: '/salary/structure',
        name: 'SalaryStructure',
        component: () => import('../views/salary/Structure.vue')
      },
      {
        path: '/salary/calculation',
        name: 'SalaryCalculation',
        component: () => import('../views/salary/Calculation.vue')
      },
      {
        path: '/salary/payment',
        name: 'SalaryPayment',
        component: () => import('../views/salary/Payment.vue')
      },
      // 绩效管理
      {
        path: '/performance/system',
        name: 'PerformanceSystem',
        component: () => import('../views/performance/System.vue')
      },
      {
        path: '/performance/evaluation',
        name: 'PerformanceEvaluation',
        component: () => import('../views/performance/Evaluation.vue')
      },
      {
        path: '/performance/result',
        name: 'PerformanceResult',
        component: () => import('../views/performance/Result.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router