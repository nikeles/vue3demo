<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { getDashboardSummary } from '@/api/dashboard'
import BaseChart from '@/components/base/BaseChart.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import type { ChartOption } from '@/composables/useChart'
import { formatNumber, formatPercent } from '@/utils/format'

const { data, isFetching } = useQuery({
  queryKey: ['dashboard', 'summary'],
  queryFn: getDashboardSummary,
})

const kpis = computed(() => data.value?.kpis ?? [])

const trendOption = computed<ChartOption>(() => {
  const trend = data.value?.trend ?? []
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 48, right: 16, top: 24, bottom: 24 },
    xAxis: { type: 'category', boundaryGap: false, data: trend.map((item) => item.date) },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
    series: [
      {
        name: '访问量',
        type: 'line',
        smooth: true,
        showSymbol: false,
        areaStyle: { opacity: 0.12 },
        data: trend.map((item) => item.value),
      },
    ],
  }
})

const shareOption = computed<ChartOption>(() => {
  const share = data.value?.share ?? []
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, icon: 'circle' },
    series: [
      {
        name: '来源占比',
        type: 'pie',
        radius: ['46%', '66%'],
        center: ['50%', '42%'],
        itemStyle: { borderRadius: 6, borderWidth: 2 },
        label: { show: false },
        data: share.map((item) => ({ name: item.name, value: item.value })),
      },
    ],
  }
})

const rankOption = computed<ChartOption>(() => {
  const rank = data.value?.rank ?? []
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 56, right: 24, top: 12, bottom: 12 },
    xAxis: { type: 'value', show: false },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rank.map((item) => item.name),
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        name: '订单量',
        type: 'bar',
        barWidth: 12,
        itemStyle: { borderRadius: 6 },
        data: rank.map((item) => item.value),
      },
    ],
  }
})

function kpiText(item: { value: number; unit: string }): string {
  return item.unit === '%' ? formatPercent(item.value) : `${formatNumber(item.value)} ${item.unit}`
}
</script>

<template>
  <div class="dashboard">
    <PageHeader title="数据看板" description="全部数据来自 vue-query 缓存，切换页面不会重复请求">
      <template #extra>
        <span class="dashboard__status">{{ isFetching ? '同步中…' : '已同步' }}</span>
      </template>
    </PageHeader>

    <div class="dashboard__kpis">
      <div v-for="item in kpis" :key="item.label" class="kpi">
        <span class="kpi__label">{{ item.label }}</span>
        <span class="kpi__value">{{ kpiText(item) }}</span>
      </div>
    </div>

    <div class="dashboard__grid">
      <section class="panel panel--wide">
        <h2 class="panel__title">近 14 天访问趋势</h2>
        <BaseChart :option="trendOption" height="260px" />
      </section>

      <section class="panel">
        <h2 class="panel__title">流量来源占比</h2>
        <BaseChart :option="shareOption" height="260px" />
      </section>

      <section class="panel">
        <h2 class="panel__title">区域订单排行</h2>
        <BaseChart :option="rankOption" height="260px" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  display: grid;
  gap: 16px;
}

.dashboard__status {
  color: var(--color-ink-muted);
  font-size: 12px;
}

.dashboard__kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.kpi {
  display: grid;
  gap: 4px;
  padding: 14px 16px;
  background: var(--color-panel);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-card);
}

.kpi__label {
  color: var(--color-ink-muted);
  font-size: 12px;
}

.kpi__value {
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.dashboard__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.panel {
  padding: 16px;
  background: var(--color-panel);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-card);
}

.panel--wide {
  grid-column: span 2;
}

.panel__title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 500;
}

@media (max-width: 900px) {
  .dashboard__kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .panel--wide {
    grid-column: span 1;
  }
}
</style>
