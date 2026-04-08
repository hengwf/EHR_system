<template>
  <div class="salary-structure-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>薪酬体系设置</span>
        </div>
      </template>
      
      <el-tabs>
        <el-tab-pane label="薪酬结构">
          <el-button type="primary" @click="showStructureDialog()" class="mb-4">添加薪酬结构</el-button>
          <el-table :data="structure.structures" style="width: 100%">
            <el-table-column prop="name" label="结构名称" width="180"></el-table-column>
            <el-table-column label="组成部分" width="400">
              <template #default="scope">
                <div v-for="(component, index) in scope.row.components" :key="index">
                  {{ component.name }} ({{ component.type }}): {{ component.value }}元
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button type="primary" size="small" @click="showStructureDialog(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteStructure(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="个税规则">
          <el-form :model="structure.taxRules" ref="taxFormRef">
            <el-form-item label="个税起征点(元)">
              <el-input type="number" v-model="structure.taxRules.threshold"></el-input>
            </el-form-item>
            <el-form-item label="税率表">
              <el-button type="primary" @click="showTaxRateDialog()" class="mb-4">添加税率</el-button>
              <el-table :data="structure.taxRules.rates" style="width: 100%">
                <el-table-column prop="min" label="起征点(元)" width="120"></el-table-column>
                <el-table-column prop="max" label="截止点(元)" width="120"></el-table-column>
                <el-table-column prop="rate" label="税率(%)" width="100">
                  <template #default="scope">
                    {{ scope.row.rate * 100 }}%
                  </template>
                </el-table-column>
                <el-table-column prop="deduction" label="速算扣除数" width="120"></el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="scope">
                    <el-button type="danger" size="small" @click="deleteTaxRate(scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveTaxRules">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="社保公积金规则">
          <el-form :model="structure.socialSecurityRules" ref="socialSecurityFormRef">
            <el-form-item label="养老保险(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.pensionRate"></el-input>
            </el-form-item>
            <el-form-item label="医疗保险(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.medicalRate"></el-input>
            </el-form-item>
            <el-form-item label="失业保险(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.unemploymentRate"></el-input>
            </el-form-item>
            <el-form-item label="工伤保险(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.injuryRate"></el-input>
            </el-form-item>
            <el-form-item label="生育保险(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.maternityRate"></el-input>
            </el-form-item>
            <el-form-item label="住房公积金(%)">
              <el-input type="number" v-model="structure.socialSecurityRules.housingFundRate"></el-input>
            </el-form-item>
            <el-form-item label="缴费基数(元)">
              <el-input type="number" v-model="structure.socialSecurityRules.base"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSocialSecurityRules">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 薪酬结构对话框 -->
    <el-dialog
      v-model="structureDialogVisible"
      :title="structureDialogTitle"
      width="600px"
    >
      <el-form :model="structureForm" :rules="structureRules" ref="structureFormRef">
        <el-form-item label="结构名称" prop="name">
          <el-input v-model="structureForm.name"></el-input>
        </el-form-item>
        <el-form-item label="组成部分">
          <div v-for="(component, index) in structureForm.components" :key="index" class="component-item">
            <el-input v-model="component.name" placeholder="名称" style="width: 150px; margin-right: 10px"></el-input>
            <el-select v-model="component.type" placeholder="类型" style="width: 100px; margin-right: 10px">
              <el-option label="固定" value="固定"></el-option>
              <el-option label="浮动" value="浮动"></el-option>
              <el-option label="补贴" value="补贴"></el-option>
              <el-option label="扣款" value="扣款"></el-option>
            </el-select>
            <el-input type="number" v-model="component.value" placeholder="金额" style="width: 100px; margin-right: 10px"></el-input>
            <el-checkbox v-model="component.isTaxable">应税</el-checkbox>
            <el-button type="danger" size="small" @click="removeComponent(index)">删除</el-button>
          </div>
          <el-button type="primary" size="small" @click="addComponent">添加组成部分</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="structureDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveStructure">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 税率对话框 -->
    <el-dialog
      v-model="taxRateDialogVisible"
      title="添加税率"
      width="400px"
    >
      <el-form :model="taxRateForm" :rules="taxRateRules" ref="taxRateFormRef">
        <el-form-item label="起征点(元)" prop="min">
          <el-input type="number" v-model="taxRateForm.min"></el-input>
        </el-form-item>
        <el-form-item label="截止点(元)" prop="max">
          <el-input type="number" v-model="taxRateForm.max"></el-input>
        </el-form-item>
        <el-form-item label="税率(%)" prop="rate">
          <el-input type="number" v-model="taxRateForm.rate"></el-input>
        </el-form-item>
        <el-form-item label="速算扣除数" prop="deduction">
          <el-input type="number" v-model="taxRateForm.deduction"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="taxRateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTaxRate">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const structureDialogVisible = ref(false)
const structureDialogTitle = ref('添加薪酬结构')
const structureFormRef = ref()
const taxRateDialogVisible = ref(false)
const taxRateFormRef = ref()
const taxFormRef = ref()
const socialSecurityFormRef = ref()

const structure = reactive({
  structures: [],
  taxRules: {
    threshold: 5000,
    rates: []
  },
  socialSecurityRules: {
    pensionRate: 0.08,
    medicalRate: 0.02,
    unemploymentRate: 0.005,
    injuryRate: 0.002,
    maternityRate: 0.008,
    housingFundRate: 0.12,
    base: 3000
  }
})

const structureForm = reactive({
  name: '',
  components: [
    {
      name: '',
      type: '固定',
      value: 0,
      isTaxable: true
    }
  ]
})

const structureRules = {
  name: [{ required: true, message: '请输入结构名称', trigger: 'blur' }]
}

const taxRateForm = reactive({
  min: 0,
  max: 0,
  rate: 0,
  deduction: 0
})

const taxRateRules = {
  min: [{ required: true, message: '请输入起征点', trigger: 'blur' }],
  max: [{ required: true, message: '请输入截止点', trigger: 'blur' }],
  rate: [{ required: true, message: '请输入税率', trigger: 'blur' }],
  deduction: [{ required: true, message: '请输入速算扣除数', trigger: 'blur' }]
}

const currentStructureIndex = ref(-1)

const fetchStructure = async () => {
  try {
    const response = await axios.get('/api/salary/structure')
    Object.assign(structure, response.data)
  } catch (error) {
    console.error('获取薪酬结构失败:', error)
  }
}

const showStructureDialog = (struct?: any) => {
  if (struct) {
    structureDialogTitle.value = '编辑薪酬结构'
    structureForm.name = struct.name
    structureForm.components = JSON.parse(JSON.stringify(struct.components))
    currentStructureIndex.value = structure.structures.indexOf(struct)
  } else {
    structureDialogTitle.value = '添加薪酬结构'
    structureForm.name = ''
    structureForm.components = [
      {
        name: '',
        type: '固定',
        value: 0,
        isTaxable: true
      }
    ]
    currentStructureIndex.value = -1
  }
  structureDialogVisible.value = true
}

const addComponent = () => {
  structureForm.components.push({
    name: '',
    type: '固定',
    value: 0,
    isTaxable: true
  })
}

const removeComponent = (index: number) => {
  structureForm.components.splice(index, 1)
}

const saveStructure = async () => {
  if (!structureFormRef.value) return
  
  structureFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (currentStructureIndex.value >= 0) {
          structure.structures[currentStructureIndex.value] = { ...structureForm }
        } else {
          structure.structures.push({ ...structureForm })
        }
        await axios.put('/api/salary/structure', structure)
        structureDialogVisible.value = false
        fetchStructure()
      } catch (error) {
        console.error('保存薪酬结构失败:', error)
      }
    }
  })
}

const deleteStructure = (index: number) => {
  if (confirm('确定要删除这个薪酬结构吗？')) {
    structure.structures.splice(index, 1)
    axios.put('/api/salary/structure', structure)
  }
}

const showTaxRateDialog = () => {
  taxRateForm.min = 0
  taxRateForm.max = 0
  taxRateForm.rate = 0
  taxRateForm.deduction = 0
  taxRateDialogVisible.value = true
}

const saveTaxRate = async () => {
  if (!taxRateFormRef.value) return
  
  taxRateFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        structure.taxRules.rates.push({ ...taxRateForm })
        await axios.put('/api/salary/structure', structure)
        taxRateDialogVisible.value = false
        fetchStructure()
      } catch (error) {
        console.error('保存税率失败:', error)
      }
    }
  })
}

const deleteTaxRate = (index: number) => {
  if (confirm('确定要删除这个税率吗？')) {
    structure.taxRules.rates.splice(index, 1)
    axios.put('/api/salary/structure', structure)
  }
}

const saveTaxRules = async () => {
  try {
    await axios.put('/api/salary/structure', structure)
    alert('个税规则保存成功')
  } catch (error) {
    console.error('保存个税规则失败:', error)
  }
}

const saveSocialSecurityRules = async () => {
  try {
    await axios.put('/api/salary/structure', structure)
    alert('社保公积金规则保存成功')
  } catch (error) {
    console.error('保存社保公积金规则失败:', error)
  }
}

onMounted(() => {
  fetchStructure()
})
</script>

<style scoped>
.salary-structure-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.component-item {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>