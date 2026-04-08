<template>
  <div class="salary-payment-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>薪酬发放查询</span>
          <el-button type="success" @click="exportReport">导出报表</el-button>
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
      
      <el-table :data="payments" style="width: 100%">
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
        <el-table-column prop="paymentDate" label="发放日期" width="180">
          <template #default="scope">
            {{ scope.row.paymentDate ? formatDate(scope.row.paymentDate) : '未发放' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewSalarySlip(scope.row)">薪酬条</el-button>
            <template v-if="scope.row.status === '已核算'">
              <el-button type="success" size="small" @click="markAsPaid(scope.row._id)">标记发放</el-button>
            </template>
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
    
    <!-- 薪酬条对话框 -->
    <el-dialog
      v-model="slipDialogVisible"
      title="薪酬条"
      width="600px"
    >
      <div class="salary-slip">
        <h3 style="text-align: center; margin-bottom: 20px;">薪酬条</h3>
        <el-descriptions :column="2">
          <el-descriptions-item label="员工姓名">{{ currentPayment?.employeeId?.name }}</el-descriptions-item>
          <el-descriptions-item label="月份">{{ currentPayment?.month }}</el-descriptions-item>
          <el-descriptions-item label="基本工资">{{ currentPayment?.basicSalary }}元</el-descriptions-item>
          <el-descriptions-item label="津贴">{{ currentPayment?.allowances }}元</el-descriptions-item>
          <el-descriptions-item label="加班费">{{ currentPayment?.overtimePay }}元</el-descriptions-item>
          <el-descriptions-item label="扣款">{{ currentPayment?.deductions }}元</el-descriptions-item>
          <el-descriptions-item label="个税">{{ currentPayment?.tax }}元</el-descriptions-item>
          <el-descriptions-item label="社保">{{ currentPayment?.socialSecurity }}元</el-descriptions-item>
          <el-descriptions-item label="公积金">{{ currentPayment?.housingFund }}元</el-descriptions-item>
          <el-descriptions-item label="实发工资">{{ currentPayment?.netSalary }}元</el-descriptions-item>
          <el-descriptions-item label="状态">{{ currentPayment?.status }}</el-descriptions-item>
          <el-descriptions-item label="发放日期">{{ currentPayment?.paymentDate ? formatDate(currentPayment.paymentDate) : '未发放' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="slipDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="printSalarySlip">打印</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const slipDialogVisible = ref(false)
const payments = ref<any[]>([])
const employees = ref<any[]>([])
const currentPayment = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  month: '',
  employeeId: '',
  status: ''
})

const fetchPayments = async () => {
  try {
    const response = await axios.get('/api/salary/payment')
    payments.value = response.data
    total.value = response.data.length
  } catch (error) {
    console.error('获取薪酬发放记录失败:', error)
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
  fetchPayments()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  fetchPayments()
}

const viewSalarySlip = (payment: any) => {
  currentPayment.value = payment
  slipDialogVisible.value = true
}

const printSalarySlip = () => {
  // 这里可以实现打印功能
  console.log('打印薪酬条')
}

const markAsPaid = async (id: string) => {
  try {
    await axios.put(`/api/salary/payment/${id}`)
    fetchPayments()
  } catch (error) {
    console.error('标记发放失败:', error)
  }
}

const exportReport = () => {
  // 这里可以实现导出报表功能
  console.log('导出报表')
}

onMounted(() => {
  fetchPayments()
  fetchEmployees()
})
</script>

<style scoped>
.salary-payment-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.salary-slip {
  padding: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>