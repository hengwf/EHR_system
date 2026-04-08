<template>
  <div class="organization-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>组织架构管理</span>
          <el-button type="primary" @click="dialogVisible = true">添加部门</el-button>
        </div>
      </template>
      
      <el-tree
        :data="organizationTree"
        :props="defaultProps"
        node-key="_id"
        default-expand-all
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <span class="custom-tree-node">
            <span>{{ node.label }}</span>
            <span class="tree-node-actions">
              <el-button type="text" size="small" @click.stop="editDepartment(data)">编辑</el-button>
              <el-button type="text" size="small" @click.stop="deleteDepartment(data._id)">删除</el-button>
            </span>
          </span>
        </template>
      </el-tree>
    </el-card>
    
    <!-- 添加/编辑部门对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="form.name"></el-input>
        </el-form-item>
        <el-form-item label="上级部门" prop="parentId">
          <el-select v-model="form.parentId" placeholder="请选择上级部门">
            <el-option
              v-for="item in organizationList"
              :key="item._id"
              :label="item.name"
              :value="item._id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="部门描述">
          <el-input type="textarea" v-model="form.description"></el-input>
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
import { ref, reactive, computed, onMounted } from 'vue'
import axios from 'axios'

const dialogVisible = ref(false)
const dialogTitle = ref('添加部门')
const formRef = ref()
const organizationList = ref<any[]>([])
const currentDepartment = ref<any>(null)

const form = reactive({
  name: '',
  parentId: null,
  level: 1,
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }]
}

const defaultProps = {
  children: 'children',
  label: 'name'
}

const organizationTree = computed(() => {
  const buildTree = (data: any[], parentId: any = null) => {
    return data
      .filter(item => item.parentId === parentId)
      .map(item => ({
        ...item,
        children: buildTree(data, item._id)
      }))
  }
  return buildTree(organizationList.value)
})

const fetchOrganizations = async () => {
  try {
    const response = await axios.get('/api/system/organization')
    organizationList.value = response.data
  } catch (error) {
    console.error('获取组织架构失败:', error)
  }
}

const handleNodeClick = (data: any) => {
  console.log('点击节点:', data)
}

const editDepartment = (data: any) => {
  currentDepartment.value = data
  dialogTitle.value = '编辑部门'
  form.name = data.name
  form.parentId = data.parentId
  form.level = data.level
  form.description = data.description
  dialogVisible.value = true
}

const deleteDepartment = async (id: string) => {
  if (confirm('确定要删除这个部门吗？')) {
    try {
      await axios.delete(`/api/system/organization/${id}`)
      fetchOrganizations()
    } catch (error) {
      console.error('删除部门失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentDepartment.value) {
          // 编辑部门
          await axios.put(`/api/system/organization/${currentDepartment.value._id}`, form)
        } else {
          // 添加部门
          await axios.post('/api/system/organization', form)
        }
        dialogVisible.value = false
        fetchOrganizations()
        resetForm()
      } catch (error) {
        console.error('保存部门失败:', error)
      }
    }
  })
}

const resetForm = () => {
  form.name = ''
  form.parentId = null
  form.level = 1
  form.description = ''
  currentDepartment.value = null
}

onMounted(() => {
  fetchOrganizations()
})
</script>

<style scoped>
.organization-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.custom-tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.tree-node-actions {
  display: flex;
  gap: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>