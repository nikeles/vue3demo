<script setup lang="ts" generic="T extends object">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import type { PageQuery, PageResult } from '@/api/types'

export interface ProColumn {
  prop: string
  label: string
  width?: number
  minWidth?: number
  align?: 'left' | 'center' | 'right'
}

const props = withDefaults(
  defineProps<{
    columns: ProColumn[]
    fetcher: (query: PageQuery) => Promise<PageResult<T>>
    queryKey: string[]
    pageSize?: number
    searchable?: boolean
  }>(),
  { pageSize: 10, searchable: true },
)

const page = ref(1)
const size = ref(props.pageSize)
const keyword = ref('')

const queryKey = computed(() => [
  ...props.queryKey,
  { page: page.value, size: size.value, keyword: keyword.value },
])

const { data, isFetching, refetch } = useQuery({
  queryKey,
  queryFn: () => props.fetcher({ page: page.value, size: size.value, keyword: keyword.value }),
})

const rows = computed<T[]>(() => data.value?.list ?? [])
const total = computed(() => data.value?.total ?? 0)

function cellValue(row: T, prop: string): string {
  const value = (row as Record<string, unknown>)[prop]
  return value === null || value === undefined || value === '' ? '-' : String(value)
}

function search(): void {
  page.value = 1
  void refetch()
}

function changePage(next: number): void {
  page.value = next
}

defineExpose({ refresh: refetch })
</script>

<template>
  <section class="pro-table">
    <div class="pro-table__toolbar">
      <el-input
        v-if="searchable"
        v-model="keyword"
        class="pro-table__search"
        placeholder="输入关键字后回车"
        clearable
        @keyup.enter="search"
        @clear="search"
      />
      <el-button v-if="searchable" @click="search">查询</el-button>
      <span v-if="isFetching" class="pro-table__hint">加载中…</span>
      <div class="pro-table__actions">
        <slot name="actions" />
      </div>
    </div>

    <el-table :data="rows" border stripe>
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :width="column.width"
        :min-width="column.minWidth"
        :align="column.align ?? 'left'"
      >
        <template #default="{ row }">
          <slot :name="`cell-${column.prop}`" :row="row as T">
            {{ cellValue(row as T, column.prop) }}
          </slot>
        </template>
      </el-table-column>

      <template #empty>
        <slot name="empty">
          <span class="pro-table__empty">暂无数据</span>
        </slot>
      </template>
    </el-table>

    <div class="pro-table__footer">
      <el-pagination
        :current-page="page"
        :page-size="size"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="changePage"
      />
    </div>
  </section>
</template>

<style scoped>
.pro-table {
  display: grid;
  gap: 12px;
}

.pro-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.pro-table__search {
  width: 220px;
}

.pro-table__hint {
  color: var(--color-ink-muted);
  font-size: 12px;
}

.pro-table__actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

.pro-table__footer {
  display: flex;
  justify-content: flex-end;
}

.pro-table__empty {
  color: var(--color-ink-muted);
  font-size: 13px;
}
</style>
