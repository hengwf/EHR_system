<template>
  <div class="performance-index-container">
    <el-menu
      :default-active="activePath"
      class="el-menu-vertical-demo"
      @select="handleSelect"
    >
      <el-menu-item index="/performance/system">
        <el-icon><Setting /></el-icon>
        <span>绩效体系设置</span>
      </el-menu-item>
      <el-menu-item index="/performance/evaluation">
        <el-icon><Star /></el-icon>
        <span>绩效评分</span>
      </el-menu-item>
      <el-menu-item index="/performance/result">
        <el-icon><DataAnalysis /></el-icon>
        <span>绩效结果应用</span>
      </el-menu-item>
    </el-menu>
    <div class="content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Setting, Star, DataAnalysis } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const activePath = ref('/performance/system')

const handleSelect = (key: string) => {
  router.push(key)
}

onMounted(() => {
  if (route.path.includes('/performance')) {
    activePath.value = route.path
  }
})
</script>

<style scoped>
.performance-index-container {
  display: flex;
  height: 100%;
}

.el-menu-vertical-demo {
  width: 200px;
  border-right: none;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>