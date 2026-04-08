<template>
  <div class="employee-probation-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>试用期管理</span>
        </div>
      </template>
      
      <el-table :data="probationEmployees" style="width: 100%">
        <el-table-column prop="name" label="姓名" width="120"></el-table-column>
        <el-table-column prop="department.name" label="部门" width="180"></el-table-column>
        <el-table-column prop="position" label="职位" width="150"></el-table-column>
        <el-table-column prop="entryDate" label="入职日期" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.entryDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="probationEndDate" label="试用期结束日期" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.probationEndDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="probationEvaluation.result" label="考核结果" width="120">
          <template #default="scope">
            {{ scope.row.probationEvaluation?.result || '未考核' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="evaluateProbation(scope.row)">考核</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 试用期考核对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="试用期考核"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="员工姓名" disabled>
          <el-input v-model="form.employeeName"></el-input>
        </el-form-item>
        <el-form-item label="部门" disabled>
          <el-input v-model="form.department"></el-input>
        </el-form-item>
        <el-form-item label="职位" disabled>
          <el-input v-model="form.position"></el-input>
        </el-form-item>
        <el-form-item label="考核得分" prop="score">
          <el-input type="number" v-model="form.score" placeholder="请输入考核得分"></el-input>
        </el-form-item>
        <el-form-item label="考核结果" prop="result">
          <el-select v-model="form.result" placeholder="请选择考核结果">
            <el-option label="通过" value="通过"></el-option>
            <el-option label="不通过" value="不通过"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="考核人" prop="evaluator">
          <el-input v-model="form.evaluator" placeholder="请输入考核人"></el-input>
        </el-form-item>
        <el-form-item label="考核日期" prop="evaluationDate">
          <el-date-picker v-model="form.evaluationDate" type="date" placeholder="请选择考核日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="考核意见" prop="comments">
          <el-input type="textarea" v-model="form.comments" placeholder="请输入考核意见"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEvaluation">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const dialogVisible = ref(false)
const formRef = ref()
const probationEmployees = ref<any[]>([])
const currentEmployee = ref<any>(null)

const form = reactive({
  employeeName: '',
  department: '',
  position: '',
  score: '',
  result: '',
  evaluator: '',
  evaluationDate: '',
  comments: ''
})

const rules = {
  score: [{ required: true, message: '请输入考核得分', trigger: 'blur' }],
  result: [{ required: true, message: '请选择考核结果', trigger: 'blur' }],
  evaluator: [{ required: true, message: '请输入考核人', trigger: 'blur' }],
  evaluationDate: [{ required: true, message: '请选择考核日期', trigger: 'blur' }],
  comments: [{ required: true, message: '请输入考核意见', trigger: 'blur' }]
}

const fetchProbationEmployees = async () => {
  try {
    const response = await axios.get('/api/employee/probation')
    probationEmployees.value = response.data
  } catch (error) {
    console.error('获取试用期员工列表失败:', error)
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const evaluateProbation = (employee: any) => {
  currentEmployee.value = employee
  form.employeeName = employee.name
  form.department = employee.department?.name || ''
  form.position = employee.position
  form.score = employee.probationEvaluation?.score || ''
  form.result = employee.probationEvaluation?.result || ''
  form.evaluator = employee.probationEvaluation?.evaluator || ''
  form.evaluationDate = employee.probationEvaluation?.evaluationDate || ''
  form.comments = employee.probationEvaluation?.comments || ''
  dialogVisible.value = true
}

const submitEvaluation = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid && currentEmployee.value) {
      try {
        await axios.put(`/api/employee/probation/${currentEmployee.value._id}`, form)
        dialogVisible.value = false
        fetchProbationEmployees()
        resetForm()
      } catch (error) {
        console.error('保存试用期考核失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.employeeName = ''
  form.department = ''
  form.position = ''
  form.score = ''
  form.result = ''
  form.evaluator = ''
  form.evaluationDate = ''
  form.comments = ''
  currentEmployee.value = null
}

onMounted(() => {
  fetchProbationEmployees()
})
</script>

<style scoped>
.employee-probation-container {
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