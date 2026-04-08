<template>
  <div class="role-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色权限管理</span>
          <el-button type="primary" @click="dialogVisible = true">添加角色</el-button>
        </div>
      </template>
      
      <el-table :data="roles" style="width: 100%">
        <el-table-column prop="name" label="角色名称" width="180"></el-table-column>
        <el-table-column prop="description" label="角色描述"></el-table-column>
        <el-table-column prop="permissions" label="权限数量" width="120">
          <template #default="scope">
            {{ scope.row.permissions.length }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="200">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editRole(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteRole(scope.row._id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑角色对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name"></el-input>
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input type="textarea" v-model="form.description"></el-input>
        </el-form-item>
        <el-form-item label="权限设置">
          <el-checkbox-group v-model="form.permissions">
            <el-checkbox v-for="permission in permissionList" :key="permission.value" :label="permission.value">
              {{ permission.label }}
            </el-checkbox>
          </el-checkbox-group>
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
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const dialogVisible = ref(false)
const dialogTitle = ref('添加角色')
const formRef = ref()
const roles = ref<any[]>([])
const currentRole = ref<any>(null)

const form = reactive({
  name: '',
  description: '',
  permissions: []
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

// 权限列表
const permissionList = [
  { label: '系统管理', value: 'system' },
  { label: '组织架构管理', value: 'organization' },
  { label: '角色权限管理', value: 'role' },
  { label: '系统设置', value: 'setting' },
  { label: '员工管理', value: 'employee' },
  { label: '员工信息管理', value: 'employee-info' },
  { label: '入转调离管理', value: 'employee-transfer' },
  { label: '试用期管理', value: 'employee-probation' },
  { label: '考勤管理', value: 'attendance' },
  { label: '考勤规则设置', value: 'attendance-rule' },
  { label: '打卡管理', value: 'attendance-checkin' },
  { label: '请假加班管理', value: 'attendance-leave' },
  { label: '考勤统计分析', value: 'attendance-statistics' },
  { label: '薪酬管理', value: 'salary' },
  { label: '薪酬体系设置', value: 'salary-structure' },
  { label: '薪酬核算', value: 'salary-calculation' },
  { label: '薪酬发放查询', value: 'salary-payment' },
  { label: '绩效管理', value: 'performance' },
  { label: '绩效体系设置', value: 'performance-system' },
  { label: '绩效评分', value: 'performance-evaluation' },
  { label: '绩效结果应用', value: 'performance-result' }
]

const fetchRoles = async () => {
  try {
    const response = await axios.get('/api/system/role')
    roles.value = response.data
  } catch (error) {
    console.error('获取角色列表失败:', error)
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString()
}

const editRole = (data: any) => {
  currentRole.value = data
  dialogTitle.value = '编辑角色'
  form.name = data.name
  form.description = data.description
  form.permissions = data.permissions || []
  dialogVisible.value = true
}

const deleteRole = async (id: string) => {
  if (confirm('确定要删除这个角色吗？')) {
    try {
      await axios.delete(`/api/system/role/${id}`)
      fetchRoles()
    } catch (error) {
      console.error('删除角色失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentRole.value) {
          // 编辑角色
          await axios.put(`/api/system/role/${currentRole.value._id}`, form)
        } else {
          // 添加角色
          await axios.post('/api/system/role', form)
        }
        dialogVisible.value = false
        fetchRoles()
        resetForm()
      } catch (error) {
        console.error('保存角色失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.name = ''
  form.description = ''
  form.permissions = []
  currentRole.value = null
}

onMounted(() => {
  fetchRoles()
})
</script>

<style scoped>
.role-container {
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