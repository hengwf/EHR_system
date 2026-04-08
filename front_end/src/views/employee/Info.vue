<template>
  <div class="employee-info-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>员工信息管理</span>
          <el-button type="primary" @click="dialogVisible = true">添加员工</el-button>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="mb-4">
        <el-form-item label="员工姓名">
          <el-input v-model="searchForm.name" placeholder="请输入员工姓名"></el-input>
        </el-form-item>
        <el-form-item label="部门">
          <el-select v-model="searchForm.department" placeholder="请选择部门">
            <el-option
              v-for="item in departments"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态">
            <el-option label="试用期" value="试用期"></el-option>
            <el-option label="正式" value="正式"></el-option>
            <el-option label="调岗" value="调岗"></el-option>
            <el-option label="离职" value="离职"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="employees" style="width: 100%">
        <el-table-column prop="name" label="姓名" width="120"></el-table-column>
        <el-table-column prop="gender" label="性别" width="80"></el-table-column>
        <el-table-column prop="phone" label="电话" width="150"></el-table-column>
        <el-table-column prop="department.name" label="部门" width="180"></el-table-column>
        <el-table-column prop="position" label="职位" width="150"></el-table-column>
        <el-table-column prop="entryDate" label="入职日期" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.entryDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100"></el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editEmployee(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteEmployee(scope.row._id)">删除</el-button>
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
    
    <!-- 添加/编辑员工对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-tabs>
          <el-tab-pane label="基本信息">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name"></el-input>
            </el-form-item>
            <el-form-item label="性别" prop="gender">
              <el-select v-model="form.gender" placeholder="请选择性别">
                <el-option label="男" value="男"></el-option>
                <el-option label="女" value="女"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="出生日期">
              <el-date-picker v-model="form.birthday" type="date" placeholder="请选择出生日期"></el-date-picker>
            </el-form-item>
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard"></el-input>
            </el-form-item>
            <el-form-item label="电话" prop="phone">
              <el-input v-model="form.phone"></el-input>
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="form.email"></el-input>
            </el-form-item>
            <el-form-item label="地址">
              <el-input type="textarea" v-model="form.address"></el-input>
            </el-form-item>
          </el-tab-pane>
          <el-tab-pane label="工作信息">
            <el-form-item label="部门" prop="department">
              <el-select v-model="form.department" placeholder="请选择部门">
                <el-option
                  v-for="item in departments"
                  :key="item._id"
                  :label="item.name"
                  :value="item._id"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="职位" prop="position">
              <el-input v-model="form.position"></el-input>
            </el-form-item>
            <el-form-item label="入职日期" prop="entryDate">
              <el-date-picker v-model="form.entryDate" type="date" placeholder="请选择入职日期"></el-date-picker>
            </el-form-item>
            <el-form-item label="试用期结束日期">
              <el-date-picker v-model="form.probationEndDate" type="date" placeholder="请选择试用期结束日期"></el-date-picker>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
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
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const dialogVisible = ref(false)
const dialogTitle = ref('添加员工')
const formRef = ref()
const employees = ref<any[]>([])
const departments = ref<any[]>([])
const currentEmployee = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  name: '',
  department: '',
  status: ''
})

const form = reactive({
  name: '',
  gender: '',
  birthday: '',
  idCard: '',
  phone: '',
  email: '',
  address: '',
  department: '',
  position: '',
  entryDate: '',
  probationEndDate: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入电话', trigger: 'blur' }],
  department: [{ required: true, message: '请选择部门', trigger: 'blur' }],
  position: [{ required: true, message: '请输入职位', trigger: 'blur' }],
  entryDate: [{ required: true, message: '请选择入职日期', trigger: 'blur' }]
}

const fetchEmployees = async () => {
  try {
    const response = await axios.get('/api/employee/info')
    employees.value = response.data
    total.value = response.data.length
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
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const search = () => {
  // 这里可以实现搜索逻辑
  console.log('搜索条件:', searchForm)
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.department = ''
  searchForm.status = ''
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchEmployees()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchEmployees()
}

const editEmployee = (data: any) => {
  currentEmployee.value = data
  dialogTitle.value = '编辑员工'
  form.name = data.name
  form.gender = data.gender
  form.birthday = data.birthday
  form.idCard = data.idCard
  form.phone = data.phone
  form.email = data.email
  form.address = data.address
  form.department = data.department?._id || data.department
  form.position = data.position
  form.entryDate = data.entryDate
  form.probationEndDate = data.probationEndDate
  dialogVisible.value = true
}

const deleteEmployee = async (id: string) => {
  if (confirm('确定要删除这个员工吗？')) {
    try {
      await axios.delete(`/api/employee/info/${id}`)
      fetchEmployees()
    } catch (error) {
      console.error('删除员工失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentEmployee.value) {
          // 编辑员工
          await axios.put(`/api/employee/info/${currentEmployee.value._id}`, form)
        } else {
          // 添加员工
          await axios.post('/api/employee/info', form)
        }
        dialogVisible.value = false
        fetchEmployees()
        resetForm()
      } catch (error) {
        console.error('保存员工失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.name = ''
  form.gender = ''
  form.birthday = ''
  form.idCard = ''
  form.phone = ''
  form.email = ''
  form.address = ''
  form.department = ''
  form.position = ''
  form.entryDate = ''
  form.probationEndDate = ''
  currentEmployee.value = null
}

onMounted(() => {
  fetchEmployees()
  fetchDepartments()
})
</script>

<style scoped>
.employee-info-container {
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