<template>
  <div class="attendance-statistics-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>考勤统计分析</span>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="mb-4">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="exportReport">导出报表</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 统计概览 -->
      <div class="statistics-overview">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalRecords }}</div>
            <div class="stat-label">总记录数</div>
          </div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.normalCount }}</div>
            <div class="stat-label">正常</div>
          </div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.lateCount }}</div>
            <div class="stat-label">迟到</div>
          </div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.earlyLeaveCount }}</div>
            <div class="stat-label">早退</div>
          </div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.absentCount }}</div>
            <div class="stat-label">缺勤</div>
          </div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.leaveCount }}</div>
            <div class="stat-label">请假</div>
          </div>
        </el-card>
      </div>
      
      <!-- 考勤记录表格 -->
      <el-table :data="records" style="width: 100%" class="mt-4">
        <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
        <el-table-column prop="date" label="日期" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.date) }}
          </template>
        </el-table-column>
        <el-table-column prop="checkinTime" label="上班时间" width="120"></el-table-column>
        <el-table-column prop="checkoutTime" label="下班时间" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="100"></el-table-column>
        <el-table-column prop="remark" label="备注"></el-table-column>
      </el-table>
      
      <!-- 数据可视化 -->
      <div class="chart-container mt-4">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>考勤状态分布</span>
            </div>
          </template>
          <div class="chart">
            <!-- 这里可以使用ECharts等图表库 -->
            <div class="chart-placeholder">
              <p>考勤状态分布图</p>
              <p>正常: {{ statistics.normalCount }}</p>
              <p>迟到: {{ statistics.lateCount }}</p>
              <p>早退: {{ statistics.earlyLeaveCount }}</p>
              <p>缺勤: {{ statistics.absentCount }}</p>
              <p>请假: {{ statistics.leaveCount }}</p>
            </div>
          </div>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const records = ref<any[]>([])
const searchForm = reactive({
  dateRange: []
})

const statistics = reactive({
  totalRecords: 0,
  normalCount: 0,
  lateCount: 0,
  earlyLeaveCount: 0,
  absentCount: 0,
  leaveCount: 0
})

const fetchStatistics = async (startDate?: string, endDate?: string) => {
  try {
    const response = await axios.get('/api/attendance/statistics', {
      params: {
        startDate: startDate || new Date().toISOString().split('T')[0],
        endDate: endDate || new Date().toISOString().split('T')[0]
      }
    })
    records.value = response.data.records
    Object.assign(statistics, response.data.statistics)
  } catch (error) {
    console.error('获取考勤统计失败:', error)
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const search = () => {
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const startDate = searchForm.dateRange[0].toISOString().split('T')[0]
    const endDate = searchForm.dateRange[1].toISOString().split('T')[0]
    fetchStatistics(startDate, endDate)
  } else {
    fetchStatistics()
  }
}

const resetSearch = () => {
  searchForm.dateRange = []
  fetchStatistics()
}

const exportReport = () => {
  // 这里可以实现导出报表功能
  console.log('导出报表')
}

onMounted(() => {
  fetchStatistics()
})
</script>

<style scoped>
.attendance-statistics-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.statistics-overview {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-card {
  width: 150px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}

.chart-container {
  margin-top: 40px;
}

.chart {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  font-size: 16px;
  color: #606266;
}

.chart-placeholder p {
  margin: 10px 0;
}
</style>