<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, ref, useTemplateRef } from 'vue'
import type { UserItem, UserRole, UserStatus } from '@/api/types'
import { createUser, deleteUser, getUserList, updateUser } from '@/api/user'
import PageHeader from '@/components/base/PageHeader.vue'
import ProTable from '@/components/base/ProTable.vue'
import SchemaForm, { type SchemaField } from '@/components/base/SchemaForm.vue'
import { usePermission } from '@/composables/usePermission'
import { useToggle } from '@/composables/useToggle'

const { has } = usePermission()

const tableRef = useTemplateRef<{ refresh: () => unknown }>('table')
const formRef = useTemplateRef<{ validate: () => Promise<boolean> }>('form')
const { state: dialogVisible, open: openDialog, close: closeDialog } = useToggle()
const editingId = ref<number | null>(null)
const formModel = ref<Record<string, unknown>>({})
const submitting = ref(false)

const dialogTitle = computed(() => (editingId.value === null ? '新建账号' : '编辑账号'))

const columns = [
  { prop: 'id', label: 'ID', width: 80 },
  { prop: 'name', label: '账号', minWidth: 140 },
  { prop: 'email', label: '邮箱', minWidth: 190 },
  { prop: 'role', label: '角色', width: 100 },
  { prop: 'status', label: '状态', width: 110 },
  { prop: 'createdAt', label: '创建时间', width: 130 },
  { prop: 'actions', label: '操作', width: 150, align: 'right' as const },
]

const schema: SchemaField[] = [
  { key: 'name', label: '用户名', type: 'input', required: true, placeholder: '请输入账号名' },
  { key: 'email', label: '邮箱', type: 'input', required: true, placeholder: 'name@ops.dev' },
  {
    key: 'role',
    label: '角色',
    type: 'select',
    required: true,
    options: [
      { label: '管理员', value: 'admin' },
      { label: '编辑', value: 'editor' },
      { label: '访客', value: 'viewer' },
    ],
  },
  { key: 'status', label: '启用', type: 'switch' },
]

// key 限定为 UserRole：少写或写错角色名，typecheck 会直接报错
const roleText: Record<UserRole, string> = {
  admin: '管理员',
  editor: '编辑',
  viewer: '访客',
}

const statusMeta: Record<UserStatus, { label: string; type: 'success' | 'info' }> = {
  active: { label: '启用', type: 'success' },
  disabled: { label: '停用', type: 'info' },
}

function openCreate(): void {
  editingId.value = null
  formModel.value = { name: '', email: '', role: 'viewer', status: true }
  openDialog()
}

function openEdit(row: UserItem): void {
  editingId.value = row.id
  formModel.value = {
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status === 'active',
  }
  openDialog()
}

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate()
  if (!valid) return

  const payload = {
    name: String(formModel.value.name ?? ''),
    email: String(formModel.value.email ?? ''),
    role: (formModel.value.role ?? 'viewer') as UserItem['role'],
    status: (formModel.value.status ? 'active' : 'disabled') as UserItem['status'],
  }
  submitting.value = true
  try {
    if (editingId.value !== null) {
      await updateUser(editingId.value, payload)
    } else {
      await createUser(payload)
    }
    ElMessage.success('已保存')
    closeDialog()
    await tableRef.value?.refresh()
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '保存失败')
  } finally {
    submitting.value = false
  }
}

async function remove(row: UserItem): Promise<void> {
  try {
    await ElMessageBox.confirm(`确认删除「${row.name}」？`, '删除确认', { type: 'warning' })
  } catch {
    return
  }
  try {
    await deleteUser(row.id)
    ElMessage.success('已删除')
    await tableRef.value?.refresh()
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '删除失败')
  }
}
</script>

<template>
  <div class="users">
    <PageHeader title="用户管理" description="表格与分页由 ProTable 接管，增删改后自动失效缓存">
      <template #extra>
        <el-button v-if="has('user:create')" type="primary" @click="openCreate">新建账号</el-button>
      </template>
    </PageHeader>

    <ProTable
      ref="table"
      :columns="columns"
      :fetcher="getUserList"
      :query-key="['user', 'list']"
      :page-size="10"
    >
      <template #cell-role="{ row }">
        {{ roleText[(row as UserItem).role] }}
      </template>
      <template #cell-status="{ row }">
        <el-tag :type="statusMeta[(row as UserItem).status].type" size="small">
          {{ statusMeta[(row as UserItem).status].label }}
        </el-tag>
      </template>
      <template #cell-actions="{ row }">
        <el-button text type="primary" @click="openEdit(row as UserItem)">编辑</el-button>
        <el-button v-permission="'user:delete'" text type="danger" @click="remove(row as UserItem)">
          删除
        </el-button>
      </template>
      <template #empty>
        <span class="users__empty">暂无符合条件的账号，试试调整关键字</span>
      </template>
    </ProTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="440px">
      <SchemaForm ref="form" v-model="formModel" :schema="schema" />
      <template #footer>
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.users {
  display: grid;
  gap: 16px;
}

.users__empty {
  color: var(--color-ink-muted);
  font-size: 13px;
}
</style>
