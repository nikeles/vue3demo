<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { type ChartOption, useChart } from '@/composables/useChart'

const props = withDefaults(
  defineProps<{
    option: ChartOption
    height?: string
  }>(),
  { height: '280px' },
)

const root = useTemplateRef<HTMLDivElement>('root')
const { setOption } = useChart(root, () => props.option)

watch(
  () => props.option,
  (option) => setOption(option),
  { deep: true },
)
</script>

<template>
  <div ref="root" class="base-chart" :style="{ height }" />
</template>

<style scoped>
.base-chart {
  width: 100%;
}
</style>
