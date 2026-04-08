<template>
  <div class="employee-transfer-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>入转调离管理</span>
        </div>
      </template>
      
      <el-tabs>
        <el-tab-pane label="转正管理">
          <el-button type="primary" @click="showTransferDialog('转正')" class="mb-4">办理转正</el-button>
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
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="primary" size="small" @click="showTransferDialog('转正', scope.row)">转正</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="调岗管理">
          <el-button type="primary" @click="showTransferDialog('调岗')" class="mb-4">办理调岗</el-button>
          <el-table :data="employees" style="width: 100%">
            <el-table-column prop="name" label="姓名" width="120"></el-table-column>
            <el-table-column prop="department.name" label="部门" width="180"></el-table-column>
            <el-table-column prop="position" label="职位" width="150"></el-table-column>
            <el-table-column prop="status" label="状态" width="100"></el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="primary" size="small" @click="showTransferDialog('调岗', scope.row)">调岗</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="离职管理">
          <el-button type="primary" @click="showTransferDialog('离职')" class="mb-4">办理离职</el-button>
          <el-table :data="employees" style="width: 100%">
            <el-table-column prop="name" label="姓名" width="120"></el-table-column>
            <el-table-column prop="department.name" label="部门" width="180"></el-table-column>
            <el-table-column prop="position" label="职位" width="150"></el-table-column>
            <el-table-column prop="status" label="状态" width="100"></el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="danger" size="small" @click="showTransferDialog('离职', scope.row)">离职</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="历史记录">
          <el-table :data="transferRecords" style="width: 100%">
            <el-table-column prop="employeeName" label="员工姓名" width="120"></el-table-column>
            <el-table-column prop="type" label="类型" width="100"></el-table-column>
            <el-table-column prop="date" label="日期" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.date) }}
              </template>
            </el-table-column>
            <el-table-column prop="fromDepartment" label="原部门" width="180"></el-table-column>
            <el-table-column prop="toDepartment" label="新部门" width="180"></el-table-column>
            <el-table-column prop="fromPosition" label="原职位" width="150"></el-table-column>
            <el-table-column prop="toPosition" label="新职位" width="150"></el-table-column>
            <el-table-column prop="reason" label="原因"></el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 办理入转调离对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="员工" prop="employeeId">
          <el-select v-model="form.employeeId" placeholder="请选择员工">
            <el-option
              v-for="item in employees"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择类型" disabled>
            <el-option label="转正" value="转正"></el-option>
            <el-option label="调岗" value="调岗"></el-option>
            <el-option label="离职" value="离职"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.type === '调岗'" label="原部门" prop="fromDepartment">
          <el-select v-model="form.fromDepartment" placeholder="请选择原部门">
            <el-option
              v-for="item in departments"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.type === '调岗'" label="新部门" prop="toDepartment">
          <el-select v-model="form.toDepartment" placeholder="请选择新部门">
            <el-option
              v-for="item in departments"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.type === '调岗'" label="原职位" prop="fromPosition">
          <el-input v-model="form.fromPosition"></el-input>
        </el-form-item>
        <el-form-item v-if="form.type === '调岗'" label="新职位" prop="toPosition">
          <el-input v-model="form.toPosition"></el-input>
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input type="textarea" v-model="form.reason"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import axios from 'axios'

const dialogVisible = ref(false)
const dialogTitle = ref('办理入转调离')
const formRef = ref()
const employees = ref<any[]>([])
const departments = ref<any[]>([])
const currentEmployee = ref<any>(null)

const form = reactive({
  employeeId: '',
  type: '',
  fromDepartment: '',
  toDepartment: '',
  fromPosition: '',
  toPosition: '',
  reason: ''
})

const rules = {
  employeeId: [{ required: true, message: '请选择员工', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入原因', trigger: 'blur' }]
}

const probationEmployees = computed(() => {
  return employees.value.filter(emp => emp.status === '试用期')
})

const transferRecords = computed(() => {
  const records: any[] = []
  employees.value.forEach(emp => {
    emp.transferRecords?.forEach((record: any) => {
      records.push({
        employeeName: emp.name,
        ...record
      })
    })
  })
  return records
})

const fetchEmployees = async () => {
  try {
    const response = await axios.get('/api/employee/info')
    employees.value = response.data
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const fetchDepartments = async () => {
  try {
    const response = await axios.get('/api/system/organization')
    departments.value = response.data
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const showTransferDialog = (type: string, employee?: any) => {
  form.type = type
  dialogTitle.value = `办理${type}`
  if (employee) {
    form.employeeId = employee._id
    if (type === '调岗') {
      form.fromDepartment = employee.department?._id || employee.department
      form.fromPosition = employee.position
    }
  } else {
    form.employeeId = ''
    form.fromDepartment = ''
    form.toDepartment = ''
    form.fromPosition = ''
    form.toPosition = ''
    form.reason = ''
  }
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.post('/api/employee/transfer', form)
        dialogVisible.value = false
        fetchEmployees()
        resetForm()
      } catch (error) {
        console.error('保存入转调离记录失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.employeeId = ''
  form.type = ''
  form.fromDepartment = ''
  form.toDepartment = ''
  form.fromPosition = ''
  form.toPosition = ''
  form.reason = ''
  currentEmployee.value = null
}

onMounted(() => {
  fetchEmployees()
  fetchDepartments()
})
</script>

<style scoped>
.employee-transfer-container {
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