<template>
  <div class="performance-system-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>绩效体系设置</span>
          <el-button type="primary" @click="saveSystem">保存设置</el-button>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 绩效周期 -->
        <el-tab-pane label="绩效周期" name="cycle">
          <el-button type="success" @click="addCycle" class="mb-4">添加周期</el-button>
          <el-table :data="system.cycles" style="width: 100%">
            <el-table-column prop="name" label="周期名称" width="180"></el-table-column>
            <el-table-column prop="startDate" label="开始日期" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.startDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="endDate" label="结束日期" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.endDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="120"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editCycle(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteCycle(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <!-- 绩效指标 -->
        <el-tab-pane label="绩效指标" name="indicator">
          <el-button type="success" @click="addIndicator" class="mb-4">添加指标</el-button>
          <el-table :data="system.indicators" style="width: 100%">
            <el-table-column prop="name" label="指标名称" width="180"></el-table-column>
            <el-table-column prop="type" label="指标类型" width="120"></el-table-column>
            <el-table-column prop="weight" label="权重" width="100"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editIndicator(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteIndicator(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <!-- 评分流程 -->
        <el-tab-pane label="评分流程" name="process">
          <el-button type="success" @click="addProcessStep" class="mb-4">添加流程步骤</el-button>
          <el-table :data="system.evaluationProcess.steps" style="width: 100%">
            <el-table-column prop="name" label="步骤名称" width="180"></el-table-column>
            <el-table-column prop="role" label="评分角色" width="120"></el-table-column>
            <el-table-column prop="deadline" label="截止日期" width="180">
              <template #default="scope">
                {{ scope.row.deadline ? formatDate(scope.row.deadline) : '无' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editProcessStep(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteProcessStep(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 周期编辑对话框 -->
    <el-dialog
      v-model="cycleDialogVisible"
      :title="isEditCycle ? '编辑周期' : '添加周期'"
      width="500px"
    >
      <el-form :model="cycleForm" label-width="80px">
        <el-form-item label="周期名称" required>
          <el-input v-model="cycleForm.name"></el-input>
        </el-form-item>
        <el-form-item label="开始日期" required>
          <el-date-picker v-model="cycleForm.startDate" type="date" style="width: 100%"></el-date-picker>
        </el-form-item>
        <el-form-item label="结束日期" required>
          <el-date-picker v-model="cycleForm.endDate" type="date" style="width: 100%"></el-date-picker>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="cycleForm.status" style="width: 100%">
            <el-option label="未开始" value="未开始"></el-option>
            <el-option label="进行中" value="进行中"></el-option>
            <el-option label="已结束" value="已结束"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cycleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCycle">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 指标编辑对话框 -->
    <el-dialog
      v-model="indicatorDialogVisible"
      :title="isEditIndicator ? '编辑指标' : '添加指标'"
      width="500px"
    >
      <el-form :model="indicatorForm" label-width="80px">
        <el-form-item label="指标名称" required>
          <el-input v-model="indicatorForm.name"></el-input>
        </el-form-item>
        <el-form-item label="指标类型" required>
          <el-select v-model="indicatorForm.type" style="width: 100%">
            <el-option label="KPI" value="KPI"></el-option>
            <el-option label="OKR" value="OKR"></el-option>
            <el-option label="行为指标" value="行为指标"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="权重" required>
          <el-input-number v-model="indicatorForm.weight" :min="0" :max="100" style="width: 100%"></el-input-number>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="indicatorForm.description" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="indicatorDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveIndicator">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 流程步骤编辑对话框 -->
    <el-dialog
      v-model="processDialogVisible"
      :title="isEditProcess ? '编辑流程步骤' : '添加流程步骤'"
      width="500px"
    >
      <el-form :model="processForm" label-width="80px">
        <el-form-item label="步骤名称" required>
          <el-input v-model="processForm.name"></el-input>
        </el-form-item>
        <el-form-item label="评分角色" required>
          <el-select v-model="processForm.role" style="width: 100%">
            <el-option label="自评" value="自评"></el-option>
            <el-option label="部门评分" value="部门评分"></el-option>
            <el-option label="HR审核" value="HR审核"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker v-model="processForm.deadline" type="date" style="width: 100%"></el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="processDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProcessStep">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const activeTab = ref('cycle')
const system = reactive({
  cycles: [],
  indicators: [],
  evaluationProcess: {
    steps: []
  }
})

// 周期相关
const cycleDialogVisible = ref(false)
const isEditCycle = ref(false)
const currentCycleIndex = ref(-1)
const cycleForm = reactive({
  name: '',
  startDate: null,
  endDate: null,
  status: '未开始'
})

// 指标相关
const indicatorDialogVisible = ref(false)
const isEditIndicator = ref(false)
const currentIndicatorIndex = ref(-1)
const indicatorForm = reactive({
  name: '',
  type: 'KPI',
  weight: 0,
  description: ''
})

// 流程步骤相关
const processDialogVisible = ref(false)
const isEditProcess = ref(false)
const currentProcessIndex = ref(-1)
const processForm = reactive({
  name: '',
  role: '自评',
  deadline: null
})

const fetchSystem = async () => {
  try {
    const response = await axios.get('/api/performance/system')
    Object.assign(system, response.data)
  } catch (error) {
    console.error('获取绩效体系设置失败:', error)
  }
}

const saveSystem = async () => {
  try {
    await axios.put('/api/performance/system', system)
    ElMessage.success('保存成功')
  } catch (error) {
    console.error('保存绩效体系设置失败:', error)
    ElMessage.error('保存失败')
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

// 周期操作
const addCycle = () => {
  isEditCycle.value = false
  currentCycleIndex.value = -1
  cycleForm.name = ''
  cycleForm.startDate = null
  cycleForm.endDate = null
  cycleForm.status = '未开始'
  cycleDialogVisible.value = true
}

const editCycle = (cycle: any) => {
  isEditCycle.value = true
  currentCycleIndex.value = system.cycles.indexOf(cycle)
  Object.assign(cycleForm, cycle)
  cycleForm.startDate = new Date(cycleForm.startDate)
  cycleForm.endDate = new Date(cycleForm.endDate)
  cycleDialogVisible.value = true
}

const saveCycle = () => {
  if (isEditCycle.value && currentCycleIndex.value >= 0) {
    system.cycles[currentCycleIndex.value] = { ...cycleForm }
  } else {
    system.cycles.push({ ...cycleForm })
  }
  cycleDialogVisible.value = false
}

const deleteCycle = (index: number) => {
  system.cycles.splice(index, 1)
}

// 指标操作
const addIndicator = () => {
  isEditIndicator.value = false
  currentIndicatorIndex.value = -1
  indicatorForm.name = ''
  indicatorForm.type = 'KPI'
  indicatorForm.weight = 0
  indicatorForm.description = ''
  indicatorDialogVisible.value = true
}

const editIndicator = (indicator: any) => {
  isEditIndicator.value = true
  currentIndicatorIndex.value = system.indicators.indexOf(indicator)
  Object.assign(indicatorForm, indicator)
  indicatorDialogVisible.value = true
}

const saveIndicator = () => {
  if (isEditIndicator.value && currentIndicatorIndex.value >= 0) {
    system.indicators[currentIndicatorIndex.value] = { ...indicatorForm }
  } else {
    system.indicators.push({ ...indicatorForm })
  }
  indicatorDialogVisible.value = false
}

const deleteIndicator = (index: number) => {
  system.indicators.splice(index, 1)
}

// 流程步骤操作
const addProcessStep = () => {
  isEditProcess.value = false
  currentProcessIndex.value = -1
  processForm.name = ''
  processForm.role = '自评'
  processForm.deadline = null
  processDialogVisible.value = true
}

const editProcessStep = (step: any) => {
  isEditProcess.value = true
  currentProcessIndex.value = system.evaluationProcess.steps.indexOf(step)
  Object.assign(processForm, step)
  if (processForm.deadline) {
    processForm.deadline = new Date(processForm.deadline)
  }
  processDialogVisible.value = true
}

const saveProcessStep = () => {
  if (isEditProcess.value && currentProcessIndex.value >= 0) {
    system.evaluationProcess.steps[currentProcessIndex.value] = { ...processForm }
  } else {
    system.evaluationProcess.steps.push({ ...processForm })
  }
  processDialogVisible.value = false
}

const deleteProcessStep = (index: number) => {
  system.evaluationProcess.steps.splice(index, 1)
}

onMounted(() => {
  fetchSystem()
})
</script>

<style scoped>
.performance-system-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>