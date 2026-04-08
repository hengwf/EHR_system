<template>
  <div class="performance-result-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>绩效结果应用</span>
          <el-button type="success" @click="exportReport">导出报表</el-button>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="mb-4">
        <el-form-item label="绩效周期">
          <el-select v-model="searchForm.cycleId" placeholder="请选择绩效周期">
            <el-option
              v-for="cycle in cycles"
              :key="cycle._id"
              :label="cycle.name"
              :value="cycle._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="员工">
          <el-select v-model="searchForm.employeeId" placeholder="请选择员工">
            <el-option
              v-for="employee in employees"
              :key="employee._id"
              :label="employee.name"
              :value="employee._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 绩效报表 -->
      <el-card class="mb-4">
        <template #header>
          <span>绩效报表</span>
        </template>
        <div class="chart-container">
          <el-chart>
            <el-title text="员工绩效得分分布" left="center"></el-title>
            <el-tooltip></el-tooltip>
            <el-x-axis type="category" data="{{ performanceData.map(item => item.employeeName) }}"></el-x-axis>
            <el-y-axis type="value" name="得分"></el-y-axis>
            <el-bar series-name="最终得分" data="{{ performanceData.map(item => item.finalScore) }}"></el-bar>
            <el-bar series-name="自评分" data="{{ performanceData.map(item => item.selfScore) }}"></el-bar>
            <el-bar series-name="部门评分" data="{{ performanceData.map(item => item.departmentScore) }}"></el-bar>
          </el-chart>
        </div>
      </el-card>
      
      <!-- 绩效记录 -->
      <el-card>
        <template #header>
          <span>绩效历史记录</span>
        </template>
        <el-table :data="results" style="width: 100%">
          <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
          <el-table-column prop="cycleName" label="绩效周期" width="180"></el-table-column>
          <el-table-column prop="selfEvaluation.totalScore" label="自评分" width="100"></el-table-column>
          <el-table-column prop="departmentEvaluation.totalScore" label="部门评分" width="100"></el-table-column>
          <el-table-column prop="hrEvaluation.totalScore" label="HR评分" width="100"></el-table-column>
          <el-table-column prop="finalScore" label="最终得分" width="100"></el-table-column>
          <el-table-column prop="status" label="状态" width="120"></el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button type="primary" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
              <template v-if="scope.row.status === '已完成' && !scope.row.appeal.isAppealed">
                <el-button type="warning" size="small" @click="appeal(scope.row)">申诉</el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
        
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          class="mt-4"
        ></el-pagination>
      </el-card>
    </el-card>
    
    <!-- 绩效详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="绩效详情"
      width="800px"
    >
      <el-descriptions :column="2">
        <el-descriptions-item label="员工姓名">{{ currentResult?.employeeId?.name }}</el-descriptions-item>
        <el-descriptions-item label="绩效周期">{{ currentResult?.cycleName }}</el-descriptions-item>
        <el-descriptions-item label="自评分">{{ currentResult?.selfEvaluation?.totalScore }}</el-descriptions-item>
        <el-descriptions-item label="部门评分">{{ currentResult?.departmentEvaluation?.totalScore }}</el-descriptions-item>
        <el-descriptions-item label="HR评分">{{ currentResult?.hrEvaluation?.totalScore }}</el-descriptions-item>
        <el-descriptions-item label="最终得分">{{ currentResult?.finalScore }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ currentResult?.status }}</el-descriptions-item>
        <el-descriptions-item label="申诉状态">
          {{ currentResult?.appeal?.isAppealed ? currentResult.appeal.appealResult || '待处理' : '未申诉' }}
        </el-descriptions-item>
      </el-descriptions>
      
      <h4 class="mt-4">自评详情</h4>
      <el-table :data="currentResult?.selfEvaluation?.scores" style="width: 100%">
        <el-table-column prop="indicatorName" label="指标名称"></el-table-column>
        <el-table-column prop="score" label="评分"></el-table-column>
        <el-table-column prop="comments" label="评价"></el-table-column>
      </el-table>
      <div class="mt-2" v-if="currentResult?.selfEvaluation?.comments">
        <strong>总体评价:</strong> {{ currentResult.selfEvaluation.comments }}
      </div>
      
      <h4 class="mt-4">部门评分详情</h4>
      <el-table :data="currentResult?.departmentEvaluation?.scores" style="width: 100%">
        <el-table-column prop="indicatorName" label="指标名称"></el-table-column>
        <el-table-column prop="score" label="评分"></el-table-column>
        <el-table-column prop="comments" label="评价"></el-table-column>
      </el-table>
      <div class="mt-2" v-if="currentResult?.departmentEvaluation?.comments">
        <strong>总体评价:</strong> {{ currentResult.departmentEvaluation.comments }}
      </div>
      
      <h4 class="mt-4">HR审核详情</h4>
      <el-table :data="currentResult?.hrEvaluation?.scores" style="width: 100%">
        <el-table-column prop="indicatorName" label="指标名称"></el-table-column>
        <el-table-column prop="score" label="评分"></el-table-column>
        <el-table-column prop="comments" label="评价"></el-table-column>
      </el-table>
      <div class="mt-2" v-if="currentResult?.hrEvaluation?.comments">
        <strong>总体评价:</strong> {{ currentResult.hrEvaluation.comments }}
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 申诉对话框 -->
    <el-dialog
      v-model="appealDialogVisible"
      title="绩效申诉"
      width="500px"
    >
      <el-form :model="appealForm" label-width="80px">
        <el-form-item label="员工姓名">
          <el-input v-model="appealForm.employeeName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效周期">
          <el-input v-model="appealForm.cycleName" disabled></el-input>
        </el-form-item>
        <el-form-item label="申诉原因" required>
          <el-input v-model="appealForm.reason" type="textarea" placeholder="请输入申诉原因"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="appealDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAppeal">提交申诉</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import axios from 'axios'

const results = ref<any[]>([])
const cycles = ref<any[]>([])
const employees = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailDialogVisible = ref(false)
const appealDialogVisible = ref(false)
const currentResult = ref<any>(null)

// 搜索表单
const searchForm = reactive({
  cycleId: '',
  employeeId: ''
})

// 申诉表单
const appealForm = reactive({
  id: '',
  employeeName: '',
  cycleName: '',
  reason: ''
})

// 绩效数据（用于图表）
const performanceData = computed(() => {
  return results.value.map(item => ({
    employeeName: item.employeeId?.name,
    finalScore: item.finalScore || 0,
    selfScore: item.selfEvaluation?.totalScore || 0,
    departmentScore: item.departmentEvaluation?.totalScore || 0
  }))
})

const fetchResults = async () => {
  try {
    const response = await axios.get('/api/performance/result')
    results.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('获取绩效结果失败:', error)
  }
}

const fetchCycles = async () => {
  try {
    const response = await axios.get('/api/performance/system')
    cycles.value = response.data.cycles
  } catch (error) {
    console.error('获取绩效体系设置失败:', error)
  }
}

const fetchEmployees = async () => {
  try {
    const response = await axios.get('/api/employee/info')
    employees.value = response.data
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const search = async () => {
  try {
    const { cycleId, employeeId } = searchForm
    const response = await axios.get('/api/performance/result', {
      params: { cycleId, employeeId }
    })
    results.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('搜索绩效结果失败:', error)
  }
}

const resetSearch = () => {
  searchForm.cycleId = ''
  searchForm.employeeId = ''
  fetchResults()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchResults()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchResults()
}

const viewDetail = (result: any) => {
  currentResult.value = result
  detailDialogVisible.value = true
}

const appeal = (result: any) => {
  appealForm.id = result._id
  appealForm.employeeName = result.employeeId?.name
  appealForm.cycleName = result.cycleName
  appealForm.reason = ''
  appealDialogVisible.value = true
}

const submitAppeal = async () => {
  try {
    await axios.put(`/api/performance/evaluation/${appealForm.id}`, {
      appeal: {
        isAppealed: true,
        reason: appealForm.reason,
        appealTime: new Date(),
        appealResult: '已受理'
      }
    })
    fetchResults()
    appealDialogVisible.value = false
  } catch (error) {
    console.error('提交申诉失败:', error)
  }
}

const exportReport = () => {
  // 这里可以实现导出报表功能
  console.log('导出报表')
}

onMounted(() => {
  fetchResults()
  fetchCycles()
  fetchEmployees()
})
</script>

<style scoped>
.performance-result-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 400px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>