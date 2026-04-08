<template>
  <div class="dashboard-container">
    <!-- 侧边栏 -->
    <el-aside width="200px" class="sidebar">
      <div class="logo">EHR系统</div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical-demo"
        router
      >
        <!-- 系统管理 -->
        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/organization">组织架构</el-menu-item>
          <el-menu-item index="/system/role">角色权限</el-menu-item>
          <el-menu-item index="/system/setting">系统设置</el-menu-item>
        </el-sub-menu>
        
        <!-- 员工管理 -->
        <el-sub-menu index="employee">
          <template #title>
            <el-icon><User /></el-icon>
            <span>员工管理</span>
          </template>
          <el-menu-item index="/employee/info">信息管理</el-menu-item>
          <el-menu-item index="/employee/transfer">入转调离</el-menu-item>
          <el-menu-item index="/employee/probation">试用期管理</el-menu-item>
        </el-sub-menu>
        
        <!-- 考勤管理 -->
        <el-sub-menu index="attendance">
          <template #title>
            <el-icon><Clock /></el-icon>
            <span>考勤管理</span>
          </template>
          <el-menu-item index="/attendance/rule">规则设置</el-menu-item>
          <el-menu-item index="/attendance/checkin">打卡管理</el-menu-item>
          <el-menu-item index="/attendance/leave">请假加班</el-menu-item>
          <el-menu-item index="/attendance/statistics">统计分析</el-menu-item>
        </el-sub-menu>
        
        <!-- 薪酬管理 -->
        <el-sub-menu index="salary">
          <template #title>
            <el-icon><Money /></el-icon>
            <span>薪酬管理</span>
          </template>
          <el-menu-item index="/salary/structure">体系设置</el-menu-item>
          <el-menu-item index="/salary/calculation">薪酬核算</el-menu-item>
          <el-menu-item index="/salary/payment">发放查询</el-menu-item>
        </el-sub-menu>
        
        <!-- 绩效管理 -->
        <el-sub-menu index="performance">
          <template #title>
            <el-icon><Star /></el-icon>
            <span>绩效管理</span>
          </template>
          <el-menu-item index="/performance/system">体系设置</el-menu-item>
          <el-menu-item index="/performance/evaluation">绩效评分</el-menu-item>
          <el-menu-item index="/performance/result">结果应用</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container>
      <el-header class="header">
        <div class="user-info">
          <span>欢迎，管理员</span>
          <el-button type="text" @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Setting, User, Clock, Money, Star } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const activeMenu = computed(() => {
  const path = route.path
  const parts = path.split('/')
  return parts[1] || ''
})

const handleLogout = () => {
  router.push('/')
}
</script>

<style scoped>
.dashboard-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background-color: #001529;
  color: white;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  background-color: #001529;
  color: white;
}

.el-menu-vertical-demo {
  border-right: none;
}

.header {
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.main {
  padding: 20px;
  overflow-y: auto;
}
</style>