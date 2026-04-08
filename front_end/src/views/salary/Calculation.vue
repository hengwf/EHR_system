<template>
  <div class="salary-calculation-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>薪酬核算</span>
          <el-button type="primary" @click="showBatchCalculationDialog">批量核算</el-button>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="mb-4">
        <el-form-item label="月份">
          <el-input v-model="searchForm.month" placeholder="请输入月份，如：2024-01"></el-input>
        </el-form-item>
        <el-form-item label="员工">
          <el-select v-model="searchForm.employeeId" placeholder="请选择员工">
            <el-option
              v-for="item in employees"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态">
            <el-option label="待核算" value="待核算"></el-option>
            <el-option label="已核算" value="已核算"></el-option>
            <el-option label="已发放" value="已发放"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="calculations" style="width: 100%">
        <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
        <el-table-column prop="month" label="月份" width="120"></el-table-column>
        <el-table-column prop="basicSalary" label="基本工资" width="100"></el-table-column>
        <el-table-column prop="allowances" label="津贴" width="100"></el-table-column>
        <el-table-column prop="overtimePay" label="加班费" width="100"></el-table-column>
        <el-table-column prop="deductions" label="扣款" width="100"></el-table-column>
        <el-table-column prop="tax" label="个税" width="100"></el-table-column>
        <el-table-column prop="socialSecurity" label="社保" width="100"></el-table-column>
        <el-table-column prop="housingFund" label="公积金" width="100"></el-table-column>
        <el-table-column prop="netSalary" label="实发工资" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="100"></el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editCalculation(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteCalculation(scope.row._id)">删除</el-button>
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
    
    <!-- 批量核算对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批量核算"
      width="600px"
    >
      <el-form :model="batchForm" :rules="batchRules" ref="batchFormRef">
        <el-form-item label="月份" prop="month">
          <el-input v-model="batchForm.month" placeholder="请输入月份，如：2024-01"></el-input>
        </el-form-item>
        <el-form-item label="员工" prop="employeeIds">
          <el-select v-model="batchForm.employeeIds" multiple placeholder="请选择员工">
            <el-option
              v-for="item in employees"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="batchCalculate">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 编辑薪酬核算对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑薪酬核算"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="员工" disabled>
          <el-input v-model="form.employeeName"></el-input>
        </el-form-item>
        <el-form-item label="月份" prop="month">
          <el-input v-model="form.month" placeholder="请输入月份，如：2024-01"></el-input>
        </el-form-item>
        <el-form-item label="基本工资" prop="basicSalary">
          <el-input type="number" v-model="form.basicSalary"></el-input>
        </el-form-item>
        <el-form-item label="津贴" prop="allowances">
          <el-input type="number" v-model="form.allowances"></el-input>
        </el-form-item>
        <el-form-item label="加班费" prop="overtimePay">
          <el-input type="number" v-model="form.overtimePay"></el-input>
        </el-form-item>
        <el-form-item label="扣款" prop="deductions">
          <el-input type="number" v-model="form.deductions"></el-input>
        </el-form-item>
        <el-form-item label="个税" prop="tax">
          <el-input type="number" v-model="form.tax"></el-input>
        </el-form-item>
        <el-form-item label="社保" prop="socialSecurity">
          <el-input type="number" v-model="form.socialSecurity"></el-input>
        </el-form-item>
        <el-form-item label="公积金" prop="housingFund">
          <el-input type="number" v-model="form.housingFund"></el-input>
        </el-form-item>
        <el-form-item label="实发工资" prop="netSalary">
          <el-input type="number" v-model="form.netSalary"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status">
            <el-option label="待核算" value="待核算"></el-option>
            <el-option label="已核算" value="已核算"></el-option>
            <el-option label="已发放" value="已发放"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const batchDialogVisible = ref(false)
const batchFormRef = ref()
const editDialogVisible = ref(false)
const formRef = ref()
const calculations = ref<any[]>([])
const employees = ref<any[]>([])
const currentCalculation = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  month: '',
  employeeId: '',
  status: ''
})

const batchForm = reactive({
  month: '',
  employeeIds: []
})

const batchRules = {
  month: [{ required: true, message: '请输入月份', trigger: 'blur' }],
  employeeIds: [{ required: true, message: '请选择员工', trigger: 'blur' }]
}

const form = reactive({
  employeeName: '',
  month: '',
  basicSalary: 0,
  allowances: 0,
  overtimePay: 0,
  deductions: 0,
  tax: 0,
  socialSecurity: 0,
  housingFund: 0,
  netSalary: 0,
  status: '待核算'
})

const rules = {
  month: [{ required: true, message: '请输入月份', trigger: 'blur' }],
  basicSalary: [{ required: true, message: '请输入基本工资', trigger: 'blur' }],
  netSalary: [{ required: true, message: '请输入实发工资', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'blur' }]
}

const fetchCalculations = async () => {
  try {
    const response = await axios.get('/api/salary/calculation')
    calculations.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('获取薪酬核算记录失败:', error)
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
  searchForm.month = ''
  searchForm.employeeId = ''
  searchForm.status = ''
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchCalculations()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchCalculations()
}

const showBatchCalculationDialog = () => {
  batchForm.month = ''
  batchForm.employeeIds = []
  batchDialogVisible.value = true
}

const batchCalculate = async () => {
  if (!batchFormRef.value) return
  
  batchFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.post('/api/salary/calculation/batch', batchForm)
        batchDialogVisible.value = false
        fetchCalculations()
      } catch (error) {
        console.error('批量核算失败:', error)
      }
    }
  })
}

const editCalculation = (calculation: any) => {
  currentCalculation.value = calculation
  form.employeeName = calculation.employeeId?.name || ''
  form.month = calculation.month
  form.basicSalary = calculation.basicSalary
  form.allowances = calculation.allowances
  form.overtimePay = calculation.overtimePay
  form.deductions = calculation.deductions
  form.tax = calculation.tax
  form.socialSecurity = calculation.socialSecurity
  form.housingFund = calculation.housingFund
  form.netSalary = calculation.netSalary
  form.status = calculation.status
  editDialogVisible.value = true
}

const deleteCalculation = async (id: string) => {
  if (confirm('确定要删除这个薪酬核算记录吗？')) {
    try {
      await axios.delete(`/api/salary/calculation/${id}`)
      fetchCalculations()
    } catch (error) {
      console.error('删除薪酬核算记录失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value || !currentCalculation.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.put(`/api/salary/calculation/${currentCalculation.value._id}`, form)
        editDialogVisible.value = false
        fetchCalculations()
        resetForm()
      } catch (error) {
        console.error('保存薪酬核算记录失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.employeeName = ''
  form.month = ''
  form.basicSalary = 0
  form.allowances = 0
  form.overtimePay = 0
  form.deductions = 0
  form.tax = 0
  form.socialSecurity = 0
  form.housingFund = 0
  form.netSalary = 0
  form.status = '待核算'
  currentCalculation.value = null
}

onMounted(() => {
  fetchCalculations()
  fetchEmployees()
})
</script>

<style scoped>
.salary-calculation-container {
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