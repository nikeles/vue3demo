<script setup lang="ts">
import { useRouter } from 'vue-router'
import PageHeader from '@/components/base/PageHeader.vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

function goDashboard(): void {
  void router.push({ name: 'dashboard' })
}
</script>

<template>
  <div class="profile">
    <PageHeader title="个人中心" description="当前登录账号信息与权限">
      <template #extra>
        <el-button @click="goDashboard">返回数据看板</el-button>
      </template>
    </PageHeader>

    <section class="profile__card">
      <div class="profile__row">
        <span class="profile__label">账号</span>
        <span>{{ userStore.profile?.name ?? '-' }}</span>
      </div>
      <div class="profile__row">
        <span class="profile__label">角色</span>
        <span>{{ userStore.profile?.roles.join('、') || '-' }}</span>
      </div>
      <div class="profile__row">
        <span class="profile__label">权限</span>
        <div class="profile__tags">
          <el-tag v-for="item in userStore.permissions" :key="item" size="small">
            {{ item }}
          </el-tag>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.profile {
  display: grid;
  gap: 16px;
}

.profile__card {
  display: grid;
  gap: 14px;
  padding: 16px;
  background: var(--color-panel);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-card);
}

.profile__row {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
}

.profile__label {
  width: 48px;
  color: var(--color-ink-muted);
  font-size: 13px;
}

.profile__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
