<template>
  <div class="setting-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>系统设置</span>
        </div>
      </template>
      
      <el-tabs>
        <el-tab-pane label="企业信息">
          <el-form :model="form.companyInfo" :rules="companyRules" ref="companyFormRef">
            <el-form-item label="企业名称" prop="name">
              <el-input v-model="form.companyInfo.name"></el-input>
            </el-form-item>
            <el-form-item label="企业地址" prop="address">
              <el-input v-model="form.companyInfo.address"></el-input>
            </el-form-item>
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.companyInfo.phone"></el-input>
            </el-form-item>
            <el-form-item label="电子邮箱" prop="email">
              <el-input v-model="form.companyInfo.email"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveCompanyInfo">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="安全规则">
          <el-form :model="form.securityRules" :rules="securityRules" ref="securityFormRef">
            <el-form-item label="密码有效期（天）" prop="passwordExpireDays">
              <el-input type="number" v-model="form.securityRules.passwordExpireDays"></el-input>
            </el-form-item>
            <el-form-item label="登录失败次数限制" prop="loginAttempts">
              <el-input type="number" v-model="form.securityRules.loginAttempts"></el-input>
            </el-form-item>
            <el-form-item label="账户锁定时长（分钟）" prop="lockoutDuration">
              <el-input type="number" v-model="form.securityRules.lockoutDuration"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSecurityRules">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const companyFormRef = ref()
const securityFormRef = ref()

const form = reactive({
  companyInfo: {
    name: '',
    address: '',
    phone: '',
    email: ''
  },
  securityRules: {
    passwordExpireDays: 90,
    loginAttempts: 5,
    lockoutDuration: 30
  }
})

const companyRules = {
  name: [{ required: true, message: '请输入企业名称', trigger: 'blur' }]
}

const securityRules = {
  passwordExpireDays: [{ required: true, message: '请输入密码有效期', trigger: 'blur' }],
  loginAttempts: [{ required: true, message: '请输入登录失败次数限制', trigger: 'blur' }],
  lockoutDuration: [{ required: true, message: '请输入账户锁定时长', trigger: 'blur' }]
}

const fetchSettings = async () => {
  try {
    const response = await axios.get('/api/system/setting')
    if (response.data) {
      form.companyInfo = response.data.companyInfo
      form.securityRules = response.data.securityRules
    }
  } catch (error) {
    console.error('获取系统设置失败:', error)
  }
}

const saveCompanyInfo = async () => {
  if (!companyFormRef.value) return
  
  companyFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.put('/api/system/setting', form)
        alert('企业信息保存成功')
      } catch (error) {
        console.error('保存企业信息失败:', error)
      }
    }
  })
}

const saveSecurityRules = async () => {
  if (!securityFormRef.value) return
  
  securityFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await axios.put('/api/system/setting', form)
        alert('安全规则保存成功')
      } catch (error) {
        console.error('保存安全规则失败:', error)
      }
    }
  })
}

onMounted(() => {
  fetchSettings()
})
</script>

<style scoped>
.setting-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>