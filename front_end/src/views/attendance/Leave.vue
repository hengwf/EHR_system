<template>
  <div class="attendance-leave-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>请假加班管理</span>
          <el-button type="primary" @click="showLeaveDialog('请假')">申请请假</el-button>
          <el-button type="success" @click="showLeaveDialog('加班')">申请加班</el-button>
        </div>
      </template>
      
      <el-tabs>
        <el-tab-pane label="请假管理">
          <el-table :data="leaveApplications" style="width: 100%">
            <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
            <el-table-column prop="leaveType" label="请假类型" width="120"></el-table-column>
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
            <el-table-column prop="duration" label="时长(天)" width="100"></el-table-column>
            <el-table-column prop="reason" label="原因"></el-table-column>
            <el-table-column prop="status" label="状态" width="100"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editApplication(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteApplication(scope.row._id)">删除</el-button>
                <template v-if="scope.row.status === '待审批'">
                  <el-button type="success" size="small" @click="approveApplication(scope.row._id, '已批准')">批准</el-button>
                  <el-button type="warning" size="small" @click="approveApplication(scope.row._id, '已拒绝')">拒绝</el-button>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="加班管理">
          <el-table :data="overtimeApplications" style="width: 100%">
            <el-table-column prop="employeeId.name" label="员工姓名" width="120"></el-table-column>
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
            <el-table-column prop="duration" label="时长(小时)" width="100"></el-table-column>
            <el-table-column prop="reason" label="原因"></el-table-column>
            <el-table-column prop="status" label="状态" width="100"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editApplication(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteApplication(scope.row._id)">删除</el-button>
                <template v-if="scope.row.status === '待审批'">
                  <el-button type="success" size="small" @click="approveApplication(scope.row._id, '已批准')">批准</el-button>
                  <el-button type="warning" size="small" @click="approveApplication(scope.row._id, '已拒绝')">拒绝</el-button>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 申请对话框 -->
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
            <el-option label="请假" value="请假"></el-option>
            <el-option label="加班" value="加班"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.type === '请假'" label="请假类型" prop="leaveType">
          <el-select v-model="form.leaveType" placeholder="请选择请假类型">
            <el-option label="事假" value="事假"></el-option>
            <el-option label="病假" value="病假"></el-option>
            <el-option label="年假" value="年假"></el-option>
            <el-option label="婚假" value="婚假"></el-option>
            <el-option label="产假" value="产假"></el-option>
            <el-option label="其他" value="其他"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker v-model="form.startDate" type="date" placeholder="请选择开始日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker v-model="form.endDate" type="date" placeholder="请选择结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="时长" prop="duration">
          <el-input type="number" v-model="form.duration" :placeholder="form.type === '请假' ? '请输入天数' : '请输入小时数'"></el-input>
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
const dialogTitle = ref('申请请假')
const formRef = ref()
const applications = ref<any[]>([])
const employees = ref<any[]>([])
const currentApplication = ref<any>(null)

const form = reactive({
  employeeId: '',
  type: '请假',
  leaveType: '',
  startDate: '',
  endDate: '',
  duration: '',
  reason: ''
})

const rules = {
  employeeId: [{ required: true, message: '请选择员工', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'blur' }],
  leaveType: [{ required: true, message: '请选择请假类型', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'blur' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'blur' }],
  duration: [{ required: true, message: '请输入时长', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入原因', trigger: 'blur' }]
}

const leaveApplications = computed(() => {
  return applications.value.filter(app => app.type === '请假')
})

const overtimeApplications = computed(() => {
  return applications.value.filter(app => app.type === '加班')
})

const fetchApplications = async () => {
  try {
    const response = await axios.get('/api/attendance/leave')
    applications.value = response.data
  } catch (error) {
    console.error('获取申请列表失败:', error)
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

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const showLeaveDialog = (type: string) => {
  dialogTitle.value = `申请${type}`
  form.type = type
  form.employeeId = employees.value[0]?._id || '' // 假设当前用户是第一个员工
  form.leaveType = ''
  form.startDate = ''
  form.endDate = ''
  form.duration = ''
  form.reason = ''
  currentApplication.value = null
  dialogVisible.value = true
}

const editApplication = (application: any) => {
  currentApplication.value = application
  dialogTitle.value = `编辑${application.type}申请`
  form.employeeId = application.employeeId?._id || application.employeeId
  form.type = application.type
  form.leaveType = application.leaveType
  form.startDate = application.startDate
  form.endDate = application.endDate
  form.duration = application.duration
  form.reason = application.reason
  dialogVisible.value = true
}

const deleteApplication = async (id: string) => {
  if (confirm('确定要删除这个申请吗？')) {
    try {
      await axios.delete(`/api/attendance/leave/${id}`)
      fetchApplications()
    } catch (error) {
      console.error('删除申请失败:', error)
    }
  }
}

const approveApplication = async (id: string, status: string) => {
  try {
    await axios.put(`/api/attendance/leave/${id}`, {
      status,
      approver: '管理员', // 假设当前用户是管理员
      approvalTime: new Date()
    })
    fetchApplications()
  } catch (error) {
    console.error('审批申请失败:', error)
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentApplication.value) {
          // 编辑申请
          await axios.put(`/api/attendance/leave/${currentApplication.value._id}`, form)
        } else {
          // 添加申请
          await axios.post('/api/attendance/leave', form)
        }
        dialogVisible.value = false
        fetchApplications()
        resetForm()
      } catch (error) {
        console.error('保存申请失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.employeeId = ''
  form.type = '请假'
  form.leaveType = ''
  form.startDate = ''
  form.endDate = ''
  form.duration = ''
  form.reason = ''
  currentApplication.value = null
}

onMounted(() => {
  fetchApplications()
  fetchEmployees()
})
</script>

<style scoped>
.attendance-leave-container {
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