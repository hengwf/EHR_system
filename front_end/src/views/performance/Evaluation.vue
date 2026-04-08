<template>
  <div class="performance-evaluation-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>绩效评分</span>
          <el-button type="success" @click="createEvaluation">创建评分任务</el-button>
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
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态">
            <el-option label="待自评" value="待自评"></el-option>
            <el-option label="待部门评分" value="待部门评分"></el-option>
            <el-option label="待HR审核" value="待HR审核"></el-option>
            <el-option label="已完成" value="已完成"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="evaluations" style="width: 100%">
        <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
        <el-table-column prop="cycleName" label="绩效周期" width="180"></el-table-column>
        <el-table-column prop="selfEvaluation.totalScore" label="自评分" width="100"></el-table-column>
        <el-table-column prop="departmentEvaluation.totalScore" label="部门评分" width="100"></el-table-column>
        <el-table-column prop="hrEvaluation.totalScore" label="HR评分" width="100"></el-table-column>
        <el-table-column prop="finalScore" label="最终得分" width="100"></el-table-column>
        <el-table-column prop="status" label="状态" width="120"></el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewEvaluation(scope.row)">查看</el-button>
            <template v-if="scope.row.status === '待自评'">
              <el-button type="success" size="small" @click="editSelfEvaluation(scope.row)">自评</el-button>
            </template>
            <template v-else-if="scope.row.status === '待部门评分'">
              <el-button type="success" size="small" @click="editDepartmentEvaluation(scope.row)">部门评分</el-button>
            </template>
            <template v-else-if="scope.row.status === '待HR审核'">
              <el-button type="success" size="small" @click="editHREvaluation(scope.row)">HR审核</el-button>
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
    
    <!-- 创建评分任务对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建评分任务"
      width="600px"
    >
      <el-form :model="createForm" label-width="80px">
        <el-form-item label="绩效周期" required>
          <el-select v-model="createForm.cycleId" style="width: 100%">
            <el-option
              v-for="cycle in cycles"
              :key="cycle._id"
              :label="cycle.name"
              :value="cycle._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="选择员工" required>
          <el-select v-model="createForm.employeeIds" multiple style="width: 100%">
            <el-option
              v-for="employee in employees"
              :key="employee._id"
              :label="employee.name"
              :value="employee._id"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCreateForm">创建</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 自评对话框 -->
    <el-dialog
      v-model="selfEvaluationDialogVisible"
      title="绩效自评"
      width="800px"
    >
      <el-form :model="selfEvaluationForm" label-width="80px">
        <el-form-item label="员工姓名">
          <el-input v-model="selfEvaluationForm.employeeName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效周期">
          <el-input v-model="selfEvaluationForm.cycleName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效指标">
          <div v-for="(indicator, index) in indicators" :key="indicator._id" class="mb-4">
            <div class="indicator-header">
              <span>{{ indicator.name }} ({{ indicator.weight }}%)</span>
            </div>
            <el-form-item :prop="`scores.${index}.score`" :rules="[{ required: true, message: '请输入评分', trigger: 'blur' }]">
              <el-slider v-model="selfEvaluationForm.scores[index].score" :min="0" :max="100" :step="1"></el-slider>
            </el-form-item>
            <el-form-item :prop="`scores.${index}.comments`">
              <el-input v-model="selfEvaluationForm.scores[index].comments" type="textarea" placeholder="请输入评价"></el-input>
            </el-form-item>
          </div>
        </el-form-item>
        <el-form-item label="总体评价">
          <el-input v-model="selfEvaluationForm.comments" type="textarea" placeholder="请输入总体评价"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="selfEvaluationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSelfEvaluation">提交自评</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 部门评分对话框 -->
    <el-dialog
      v-model="departmentEvaluationDialogVisible"
      title="部门评分"
      width="800px"
    >
      <el-form :model="departmentEvaluationForm" label-width="80px">
        <el-form-item label="员工姓名">
          <el-input v-model="departmentEvaluationForm.employeeName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效周期">
          <el-input v-model="departmentEvaluationForm.cycleName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效指标">
          <div v-for="(indicator, index) in indicators" :key="indicator._id" class="mb-4">
            <div class="indicator-header">
              <span>{{ indicator.name }} ({{ indicator.weight }}%)</span>
            </div>
            <el-form-item :prop="`scores.${index}.score`" :rules="[{ required: true, message: '请输入评分', trigger: 'blur' }]">
              <el-slider v-model="departmentEvaluationForm.scores[index].score" :min="0" :max="100" :step="1"></el-slider>
            </el-form-item>
            <el-form-item :prop="`scores.${index}.comments`">
              <el-input v-model="departmentEvaluationForm.scores[index].comments" type="textarea" placeholder="请输入评价"></el-input>
            </el-form-item>
          </div>
        </el-form-item>
        <el-form-item label="总体评价">
          <el-input v-model="departmentEvaluationForm.comments" type="textarea" placeholder="请输入总体评价"></el-input>
        </el-form-item>
        <el-form-item label="评价人">
          <el-input v-model="departmentEvaluationForm.evaluator" placeholder="请输入评价人"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="departmentEvaluationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveDepartmentEvaluation">提交评分</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- HR审核对话框 -->
    <el-dialog
      v-model="hrEvaluationDialogVisible"
      title="HR审核"
      width="800px"
    >
      <el-form :model="hrEvaluationForm" label-width="80px">
        <el-form-item label="员工姓名">
          <el-input v-model="hrEvaluationForm.employeeName" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效周期">
          <el-input v-model="hrEvaluationForm.cycleName" disabled></el-input>
        </el-form-item>
        <el-form-item label="自评分">
          <el-input v-model="hrEvaluationForm.selfScore" disabled></el-input>
        </el-form-item>
        <el-form-item label="部门评分">
          <el-input v-model="hrEvaluationForm.departmentScore" disabled></el-input>
        </el-form-item>
        <el-form-item label="绩效指标">
          <div v-for="(indicator, index) in indicators" :key="indicator._id" class="mb-4">
            <div class="indicator-header">
              <span>{{ indicator.name }} ({{ indicator.weight }}%)</span>
            </div>
            <el-form-item :prop="`scores.${index}.score`" :rules="[{ required: true, message: '请输入评分', trigger: 'blur' }]">
              <el-slider v-model="hrEvaluationForm.scores[index].score" :min="0" :max="100" :step="1"></el-slider>
            </el-form-item>
            <el-form-item :prop="`scores.${index}.comments`">
              <el-input v-model="hrEvaluationForm.scores[index].comments" type="textarea" placeholder="请输入评价"></el-input>
            </el-form-item>
          </div>
        </el-form-item>
        <el-form-item label="总体评价">
          <el-input v-model="hrEvaluationForm.comments" type="textarea" placeholder="请输入总体评价"></el-input>
        </el-form-item>
        <el-form-item label="评价人">
          <el-input v-model="hrEvaluationForm.evaluator" placeholder="请输入评价人"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="hrEvaluationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveHREvaluation">提交审核</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const evaluations = ref<any[]>([])
const cycles = ref<any[]>([])
const employees = ref<any[]>([])
const indicators = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 搜索表单
const searchForm = reactive({
  cycleId: '',
  employeeId: '',
  status: ''
})

// 创建评分任务
const createDialogVisible = ref(false)
const createForm = reactive({
  cycleId: '',
  employeeIds: []
})

// 自评表单
const selfEvaluationDialogVisible = ref(false)
const selfEvaluationForm = reactive({
  id: '',
  employeeName: '',
  cycleName: '',
  scores: [],
  comments: ''
})

// 部门评分表单
const departmentEvaluationDialogVisible = ref(false)
const departmentEvaluationForm = reactive({
  id: '',
  employeeName: '',
  cycleName: '',
  scores: [],
  comments: '',
  evaluator: ''
})

// HR审核表单
const hrEvaluationDialogVisible = ref(false)
const hrEvaluationForm = reactive({
  id: '',
  employeeName: '',
  cycleName: '',
  selfScore: '',
  departmentScore: '',
  scores: [],
  comments: '',
  evaluator: ''
})

const fetchEvaluations = async () => {
  try {
    const response = await axios.get('/api/performance/evaluation')
    evaluations.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('获取绩效评分记录失败:', error)
  }
}

const fetchCycles = async () => {
  try {
    const response = await axios.get('/api/performance/system')
    cycles.value = response.data.cycles
    indicators.value = response.data.indicators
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

const search = () => {
  // 这里可以实现搜索逻辑
  console.log('搜索条件:', searchForm)
}

const resetSearch = () => {
  searchForm.cycleId = ''
  searchForm.employeeId = ''
  searchForm.status = ''
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchEvaluations()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchEvaluations()
}

const createEvaluation = () => {
  createForm.cycleId = ''
  createForm.employeeIds = []
  createDialogVisible.value = true
}

const saveCreateForm = async () => {
  try {
    const cycle = cycles.value.find(c => c._id === createForm.cycleId)
    await axios.post('/api/performance/evaluation/batch', {
      cycleId: createForm.cycleId,
      cycleName: cycle?.name,
      employeeIds: createForm.employeeIds
    })
    fetchEvaluations()
    createDialogVisible.value = false
  } catch (error) {
    console.error('创建评分任务失败:', error)
  }
}

const viewEvaluation = (evaluation: any) => {
  // 这里可以实现查看详情功能
  console.log('查看评分详情:', evaluation)
}

const editSelfEvaluation = (evaluation: any) => {
  selfEvaluationForm.id = evaluation._id
  selfEvaluationForm.employeeName = evaluation.employeeId?.name
  selfEvaluationForm.cycleName = evaluation.cycleName
  selfEvaluationForm.scores = indicators.value.map(indicator => {
    const existingScore = evaluation.selfEvaluation?.scores?.find((s: any) => s.indicatorId === indicator._id)
    return {
      indicatorId: indicator._id,
      indicatorName: indicator.name,
      score: existingScore?.score || 0,
      comments: existingScore?.comments || ''
    }
  })
  selfEvaluationForm.comments = evaluation.selfEvaluation?.comments || ''
  selfEvaluationDialogVisible.value = true
}

const saveSelfEvaluation = async () => {
  try {
    const totalScore = selfEvaluationForm.scores.reduce((sum: number, score: any) => sum + score.score, 0) / selfEvaluationForm.scores.length
    await axios.put(`/api/performance/evaluation/${selfEvaluationForm.id}`, {
      selfEvaluation: {
        scores: selfEvaluationForm.scores,
        totalScore,
        comments: selfEvaluationForm.comments,
        submitTime: new Date()
      },
      status: '待部门评分'
    })
    fetchEvaluations()
    selfEvaluationDialogVisible.value = false
  } catch (error) {
    console.error('提交自评失败:', error)
  }
}

const editDepartmentEvaluation = (evaluation: any) => {
  departmentEvaluationForm.id = evaluation._id
  departmentEvaluationForm.employeeName = evaluation.employeeId?.name
  departmentEvaluationForm.cycleName = evaluation.cycleName
  departmentEvaluationForm.scores = indicators.value.map(indicator => {
    const existingScore = evaluation.departmentEvaluation?.scores?.find((s: any) => s.indicatorId === indicator._id)
    return {
      indicatorId: indicator._id,
      indicatorName: indicator.name,
      score: existingScore?.score || 0,
      comments: existingScore?.comments || ''
    }
  })
  departmentEvaluationForm.comments = evaluation.departmentEvaluation?.comments || ''
  departmentEvaluationForm.evaluator = evaluation.departmentEvaluation?.evaluator || ''
  departmentEvaluationDialogVisible.value = true
}

const saveDepartmentEvaluation = async () => {
  try {
    const totalScore = departmentEvaluationForm.scores.reduce((sum: number, score: any) => sum + score.score, 0) / departmentEvaluationForm.scores.length
    await axios.put(`/api/performance/evaluation/${departmentEvaluationForm.id}`, {
      departmentEvaluation: {
        scores: departmentEvaluationForm.scores,
        totalScore,
        comments: departmentEvaluationForm.comments,
        evaluator: departmentEvaluationForm.evaluator,
        submitTime: new Date()
      },
      status: '待HR审核'
    })
    fetchEvaluations()
    departmentEvaluationDialogVisible.value = false
  } catch (error) {
    console.error('提交部门评分失败:', error)
  }
}

const editHREvaluation = (evaluation: any) => {
  hrEvaluationForm.id = evaluation._id
  hrEvaluationForm.employeeName = evaluation.employeeId?.name
  hrEvaluationForm.cycleName = evaluation.cycleName
  hrEvaluationForm.selfScore = evaluation.selfEvaluation?.totalScore || 0
  hrEvaluationForm.departmentScore = evaluation.departmentEvaluation?.totalScore || 0
  hrEvaluationForm.scores = indicators.value.map(indicator => {
    const existingScore = evaluation.hrEvaluation?.scores?.find((s: any) => s.indicatorId === indicator._id)
    return {
      indicatorId: indicator._id,
      indicatorName: indicator.name,
      score: existingScore?.score || 0,
      comments: existingScore?.comments || ''
    }
  })
  hrEvaluationForm.comments = evaluation.hrEvaluation?.comments || ''
  hrEvaluationForm.evaluator = evaluation.hrEvaluation?.evaluator || ''
  hrEvaluationDialogVisible.value = true
}

const saveHREvaluation = async () => {
  try {
    const totalScore = hrEvaluationForm.scores.reduce((sum: number, score: any) => sum + score.score, 0) / hrEvaluationForm.scores.length
    await axios.put(`/api/performance/evaluation/${hrEvaluationForm.id}`, {
      hrEvaluation: {
        scores: hrEvaluationForm.scores,
        totalScore,
        comments: hrEvaluationForm.comments,
        evaluator: hrEvaluationForm.evaluator,
        submitTime: new Date()
      },
      finalScore: totalScore,
      status: '已完成'
    })
    fetchEvaluations()
    hrEvaluationDialogVisible.value = false
  } catch (error) {
    console.error('提交HR审核失败:', error)
  }
}

onMounted(() => {
  fetchEvaluations()
  fetchCycles()
  fetchEmployees()
})
</script>

<style scoped>
.performance-evaluation-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.indicator-header {
  font-weight: bold;
  margin-bottom: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>