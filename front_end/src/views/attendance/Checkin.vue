<template>
  <div class="attendance-checkin-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>打卡管理</span>
        </div>
      </template>
      
      <div class="checkin-section">
        <h3>今日打卡</h3>
        <div class="checkin-buttons">
          <el-button 
            type="primary" 
            size="large" 
            @click="handleCheckin('checkin')"
            :disabled="hasCheckin"
          >
            {{ hasCheckin ? '已上班打卡' : '上班打卡' }}
          </el-button>
          <el-button 
            type="success" 
            size="large" 
            @click="handleCheckin('checkout')"
            :disabled="!hasCheckin || hasCheckout"
          >
            {{ hasCheckout ? '已下班打卡' : '下班打卡' }}
          </el-button>
        </div>
        <div class="checkin-info">
          <p>上班时间: {{ todayRecord?.checkinTime || '未打卡' }}</p>
          <p>下班时间: {{ todayRecord?.checkoutTime || '未打卡' }}</p>
          <p>状态: {{ todayRecord?.status || '未打卡' }}</p>
        </div>
      </div>
      
      <div class="record-section">
        <h3>打卡记录</h3>
        <el-form :inline="true" :model="searchForm" class="mb-4">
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
          </el-form-item>
        </el-form>
        
        <el-table :data="records" style="width: 100%">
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
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button type="primary" size="small" @click="editRecord(scope.row)">编辑</el-button>
              <el-button type="danger" size="small" @click="deleteRecord(scope.row._id)">删除</el-button>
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
      </div>
    </el-card>
    
    <!-- 编辑打卡记录对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑打卡记录"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="员工" disabled>
          <el-input v-model="form.employeeName"></el-input>
        </el-form-item>
        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="form.date" type="date" placeholder="请选择日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="上班时间" prop="checkinTime">
          <el-time-picker v-model="form.checkinTime" format="HH:mm" placeholder="请选择上班时间"></el-time-picker>
        </el-form-item>
        <el-form-item label="下班时间" prop="checkoutTime">
          <el-time-picker v-model="form.checkoutTime" format="HH:mm" placeholder="请选择下班时间"></el-time-picker>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option label="正常" value="正常"></el-option>
            <el-option label="迟到" value="迟到"></el-option>
            <el-option label="早退" value="早退"></el-option>
            <el-option label="缺勤" value="缺勤"></el-option>
            <el-option label="请假" value="请假"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="form.remark"></el-input>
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
const formRef = ref()
const records = ref<any[]>([])
const employees = ref<any[]>([])
const currentRecord = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  employeeId: '',
  dateRange: []
})

const form = reactive({
  employeeName: '',
  date: '',
  checkinTime: '',
  checkoutTime: '',
  status: '正常',
  remark: ''
})

const rules = {
  date: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  checkinTime: [{ required: true, message: '请选择上班时间', trigger: 'blur' }],
  checkoutTime: [{ required: true, message: '请选择下班时间', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'blur' }]
}

const today = new Date().toISOString().split('T')[0]

const todayRecord = computed(() => {
  return records.value.find(record => {
    const recordDate = new Date(record.date).toISOString().split('T')[0]
    return recordDate === today
  })
})

const hasCheckin = computed(() => {
  return !!todayRecord.value?.checkinTime
})

const hasCheckout = computed(() => {
  return !!todayRecord.value?.checkoutTime
})

const fetchRecords = async () => {
  try {
    const response = await axios.get('/api/attendance/checkin')
    records.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('获取打卡记录失败:', error)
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

const handleCheckin = async (type: string) => {
  const now = new Date()
  const time = now.toTimeString().substring(0, 5)
  
  if (type === 'checkin') {
    // 上班打卡
    const record = {
      employeeId: employees.value[0]?._id, // 假设当前用户是第一个员工
      date: new Date(),
      checkinTime: time,
      status: '正常'
    }
    try {
      await axios.post('/api/attendance/checkin', record)
      fetchRecords()
    } catch (error) {
      console.error('打卡失败:', error)
    }
  } else {
    // 下班打卡
    if (todayRecord.value) {
      try {
        await axios.put(`/api/attendance/checkin/${todayRecord.value._id}`, {
          checkoutTime: time,
          status: '正常'
        })
        fetchRecords()
      } catch (error) {
        console.error('打卡失败:', error)
      }
    }
  }
}

const search = () => {
  // 这里可以实现搜索逻辑
  console.log('搜索条件:', searchForm)
}

const resetSearch = () => {
  searchForm.employeeId = ''
  searchForm.dateRange = []
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchRecords()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchRecords()
}

const editRecord = (record: any) => {
  currentRecord.value = record
  form.employeeName = record.employeeId?.name || ''
  form.date = record.date
  form.checkinTime = record.checkinTime
  form.checkoutTime = record.checkoutTime
  form.status = record.status
  form.remark = record.remark
  dialogVisible.value = true
}

const deleteRecord = async (id: string) => {
  if (confirm('确定要删除这个打卡记录吗？')) {
    try {
      await axios.delete(`/api/attendance/checkin/${id}`)
      fetchRecords()
    } catch (error) {
      console.error('删除打卡记录失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value || !currentRecord.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.put(`/api/attendance/checkin/${currentRecord.value._id}`, {
          date: form.date,
          checkinTime: form.checkinTime,
          checkoutTime: form.checkoutTime,
          status: form.status,
          remark: form.remark
        })
        dialogVisible.value = false
        fetchRecords()
        resetForm()
      } catch (error) {
        console.error('保存打卡记录失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.employeeName = ''
  form.date = ''
  form.checkinTime = ''
  form.checkoutTime = ''
  form.status = '正常'
  form.remark = ''
  currentRecord.value = null
}

onMounted(() => {
  fetchRecords()
  fetchEmployees()
})
</script>

<style scoped>
.attendance-checkin-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.checkin-section {
  margin-bottom: 40px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.checkin-buttons {
  display: flex;
  gap: 20px;
  margin: 20px 0;
}

.checkin-info {
  margin-top: 20px;
  font-size: 16px;
}

.record-section {
  margin-top: 40px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>