<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const activePath = computed(() => route.path)

function handleLogout(): void {
  userStore.logout()
  void router.replace({ name: 'login' })
}
</script>

<template>
  <div class="layout" :class="{ 'layout--collapsed': appStore.sidebarCollapsed }">
    <aside class="layout__aside">
      <div class="layout__brand">{{ appStore.sidebarCollapsed ? 'OC' : '运营控制台' }}</div>
      <el-menu :default-active="activePath" router :collapse="appStore.sidebarCollapsed">
        <el-menu-item v-for="item in userStore.menus" :key="item.path" :index="item.path">
          {{ item.title }}
        </el-menu-item>
      </el-menu>
    </aside>

    <div class="layout__body">
      <header class="layout__header">
        <el-button text @click="appStore.toggleSidebar()">
          {{ appStore.sidebarCollapsed ? '展开' : '收起' }}
        </el-button>
        <el-button text @click="appStore.toggleTheme()">
          {{ appStore.isDark ? '切换浅色' : '切换深色' }}
        </el-button>
        <span class="layout__spacer" />
        <span class="layout__user">{{ userStore.profile?.name ?? '未登录' }}</span>
        <el-button text @click="handleLogout">退出</el-button>
      </header>

      <main class="layout__main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: var(--layout-aside) minmax(0, 1fr);
  height: 100%;
  transition: grid-template-columns 140ms ease;
}

.layout--collapsed {
  grid-template-columns: 64px minmax(0, 1fr);
}

.layout__aside {
  min-width: 0;
  overflow: hidden;
  background: var(--color-panel);
  border-right: 1px solid var(--color-line);
}

.layout__brand {
  display: flex;
  align-items: center;
  height: var(--layout-header);
  padding: 0 16px;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid var(--color-line);
}

.layout__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.layout__header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--layout-header);
  padding: 0 16px;
  background: var(--color-panel);
  border-bottom: 1px solid var(--color-line);
}

.layout__spacer {
  flex: 1;
}

.layout__user {
  color: var(--color-ink-muted);
  font-size: 13px;
}

.layout__main {
  flex: 1;
  min-height: 0;
  padding: 20px;
  overflow: auto;
}
</style>
