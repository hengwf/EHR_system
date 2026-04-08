<template>
  <div class="attendance-rule-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>考勤规则设置</span>
        </div>
      </template>
      
      <el-tabs>
        <el-tab-pane label="考勤组管理">
          <el-button type="primary" @click="showGroupDialog()" class="mb-4">添加考勤组</el-button>
          <el-table :data="rules.attendanceGroups" style="width: 100%">
            <el-table-column prop="name" label="考勤组名称" width="180"></el-table-column>
            <el-table-column prop="workHours" label="工作时长(小时)" width="150"></el-table-column>
            <el-table-column prop="checkinTime" label="上班时间" width="120"></el-table-column>
            <el-table-column prop="checkoutTime" label="下班时间" width="120"></el-table-column>
            <el-table-column prop="lateThreshold" label="迟到阈值(分钟)" width="150"></el-table-column>
            <el-table-column prop="earlyLeaveThreshold" label="早退阈值(分钟)" width="150"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="showGroupDialog(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteGroup(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="节假日管理">
          <el-button type="primary" @click="showHolidayDialog()" class="mb-4">添加节假日</el-button>
          <el-table :data="rules.holidays" style="width: 100%">
            <el-table-column prop="date" label="日期" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.date) }}
              </template>
            </el-table-column>
            <el-table-column prop="name" label="节假日名称" width="180"></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="showHolidayDialog(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteHoliday(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="异常处理规则">
          <el-form :model="rules.exceptionRules" ref="exceptionFormRef">
            <el-form-item label="迟到处理">
              <el-select v-model="rules.exceptionRules.late" placeholder="请选择处理方式">
                <el-option label="扣工资" value="扣工资"></el-option>
                <el-option label="警告" value="警告"></el-option>
                <el-option label="记过" value="记过"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="早退处理">
              <el-select v-model="rules.exceptionRules.earlyLeave" placeholder="请选择处理方式">
                <el-option label="扣工资" value="扣工资"></el-option>
                <el-option label="警告" value="警告"></el-option>
                <el-option label="记过" value="记过"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="缺勤处理">
              <el-select v-model="rules.exceptionRules.absent" placeholder="请选择处理方式">
                <el-option label="扣工资" value="扣工资"></el-option>
                <el-option label="警告" value="警告"></el-option>
                <el-option label="记过" value="记过"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveExceptionRules">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 考勤组对话框 -->
    <el-dialog
      v-model="groupDialogVisible"
      :title="groupDialogTitle"
      width="600px"
    >
      <el-form :model="groupForm" :rules="groupRules" ref="groupFormRef">
        <el-form-item label="考勤组名称" prop="name">
          <el-input v-model="groupForm.name"></el-input>
        </el-form-item>
        <el-form-item label="工作时长(小时)" prop="workHours">
          <el-input type="number" v-model="groupForm.workHours"></el-input>
        </el-form-item>
        <el-form-item label="上班时间" prop="checkinTime">
          <el-time-picker v-model="groupForm.checkinTime" format="HH:mm" placeholder="请选择上班时间"></el-time-picker>
        </el-form-item>
        <el-form-item label="下班时间" prop="checkoutTime">
          <el-time-picker v-model="groupForm.checkoutTime" format="HH:mm" placeholder="请选择下班时间"></el-time-picker>
        </el-form-item>
        <el-form-item label="迟到阈值(分钟)" prop="lateThreshold">
          <el-input type="number" v-model="groupForm.lateThreshold"></el-input>
        </el-form-item>
        <el-form-item label="早退阈值(分钟)" prop="earlyLeaveThreshold">
          <el-input type="number" v-model="groupForm.earlyLeaveThreshold"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="groupDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveGroup">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 节假日对话框 -->
    <el-dialog
      v-model="holidayDialogVisible"
      :title="holidayDialogTitle"
      width="600px"
    >
      <el-form :model="holidayForm" :rules="holidayRules" ref="holidayFormRef">
        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="holidayForm.date" type="date" placeholder="请选择日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="节假日名称" prop="name">
          <el-input v-model="holidayForm.name"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="holidayDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveHoliday">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const groupDialogVisible = ref(false)
const groupDialogTitle = ref('添加考勤组')
const groupFormRef = ref()
const holidayDialogVisible = ref(false)
const holidayDialogTitle = ref('添加节假日')
const holidayFormRef = ref()
const exceptionFormRef = ref()

const rules = reactive({
  attendanceGroups: [],
  holidays: [],
  exceptionRules: {
    late: '扣工资',
    earlyLeave: '扣工资',
    absent: '扣工资'
  }
})

const groupForm = reactive({
  name: '',
  workHours: 8,
  checkinTime: '',
  checkoutTime: '',
  lateThreshold: 15,
  earlyLeaveThreshold: 15
})

const groupRules = {
  name: [{ required: true, message: '请输入考勤组名称', trigger: 'blur' }],
  workHours: [{ required: true, message: '请输入工作时长', trigger: 'blur' }],
  checkinTime: [{ required: true, message: '请选择上班时间', trigger: 'blur' }],
  checkoutTime: [{ required: true, message: '请选择下班时间', trigger: 'blur' }]
}

const holidayForm = reactive({
  date: '',
  name: ''
})

const holidayRules = {
  date: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  name: [{ required: true, message: '请输入节假日名称', trigger: 'blur' }]
}

const currentGroupIndex = ref(-1)
const currentHolidayIndex = ref(-1)

const fetchRules = async () => {
  try {
    const response = await axios.get('/api/attendance/rule')
    Object.assign(rules, response.data)
  } catch (error) {
    console.error('获取考勤规则失败:', error)
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const showGroupDialog = (group?: any) => {
  if (group) {
    groupDialogTitle.value = '编辑考勤组'
    Object.assign(groupForm, group)
    currentGroupIndex.value = rules.attendanceGroups.indexOf(group)
  } else {
    groupDialogTitle.value = '添加考勤组'
    Object.assign(groupForm, {
      name: '',
      workHours: 8,
      checkinTime: '',
      checkoutTime: '',
      lateThreshold: 15,
      earlyLeaveThreshold: 15
    })
    currentGroupIndex.value = -1
  }
  groupDialogVisible.value = true
}

const saveGroup = async () => {
  if (!groupFormRef.value) return
  
  groupFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentGroupIndex.value >= 0) {
          rules.attendanceGroups[currentGroupIndex.value] = { ...groupForm }
        } else {
          rules.attendanceGroups.push({ ...groupForm })
        }
        await axios.put('/api/attendance/rule', rules)
        groupDialogVisible.value = false
        fetchRules()
      } catch (error) {
        console.error('保存考勤组失败:', error)
      }
    }
  })
}

const deleteGroup = (index: number) => {
  if (confirm('确定要删除这个考勤组吗？')) {
    rules.attendanceGroups.splice(index, 1)
    axios.put('/api/attendance/rule', rules)
  }
}

const showHolidayDialog = (holiday?: any) => {
  if (holiday) {
    holidayDialogTitle.value = '编辑节假日'
    holidayForm.date = holiday.date
    holidayForm.name = holiday.name
    currentHolidayIndex.value = rules.holidays.indexOf(holiday)
  } else {
    holidayDialogTitle.value = '添加节假日'
    holidayForm.date = ''
    holidayForm.name = ''
    currentHolidayIndex.value = -1
  }
  holidayDialogVisible.value = true
}

const saveHoliday = async () => {
  if (!holidayFormRef.value) return
  
  holidayFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentHolidayIndex.value >= 0) {
          rules.holidays[currentHolidayIndex.value] = { ...holidayForm }
        } else {
          rules.holidays.push({ ...holidayForm })
        }
        await axios.put('/api/attendance/rule', rules)
        holidayDialogVisible.value = false
        fetchRules()
      } catch (error) {
        console.error('保存节假日失败:', error)
      }
    }
  })
}

const deleteHoliday = (index: number) => {
  if (confirm('确定要删除这个节假日吗？')) {
    rules.holidays.splice(index, 1)
    axios.put('/api/attendance/rule', rules)
  }
}

const saveExceptionRules = async () => {
  try {
    await axios.put('/api/attendance/rule', rules)
    alert('异常处理规则保存成功')
  } catch (error) {
    console.error('保存异常处理规则失败:', error)
  }
}

onMounted(() => {
  fetchRules()
})
</script>

<style scoped>
.attendance-rule-container {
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