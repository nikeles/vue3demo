<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="not-found">
    <p class="not-found__code">404</p>
    <p class="not-found__desc">页面不存在，或者你没有访问权限</p>
    <el-button type="primary" @click="router.replace('/')">回到首页</el-button>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
}

.not-found__code {
  margin: 0;
  font-size: 40px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.not-found__desc {
  margin: 0 0 8px;
  color: var(--color-ink-muted);
  font-size: 13px;
}
</style>
