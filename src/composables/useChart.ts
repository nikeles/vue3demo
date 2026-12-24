import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { markRaw, onBeforeUnmount, onMounted, shallowRef } from 'vue'

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
])

type ChartInstance = ReturnType<typeof echarts.init>
export type ChartOption = Parameters<ChartInstance['setOption']>[0]

interface ElementRefLike {
  readonly value: HTMLElement | null | undefined
}

/**
 * 图表实例唯一入口：
 * 1. 实例用 shallowRef + markRaw，避免被 Vue 深度代理
 * 2. 尺寸变化交给 ResizeObserver
 * 3. 卸载时 disconnect + dispose，避免内存泄漏
 */
export function useChart(el: ElementRefLike, getOption?: () => ChartOption | undefined) {
  const chart = shallowRef<ChartInstance>()
  let observer: ResizeObserver | undefined

  function setOption(option?: ChartOption): void {
    if (!option) return
    chart.value?.setOption(option, { notMerge: true })
  }

  onMounted(() => {
    const dom = el.value
    if (!dom) return
    chart.value = markRaw(echarts.init(dom))
    observer = new ResizeObserver(() => {
      chart.value?.resize()
    })
    observer.observe(dom)
    setOption(getOption?.())
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = undefined
    chart.value?.dispose()
    chart.value = undefined
  })

  return {
    chart,
    setOption,
    resize: () => chart.value?.resize(),
  }
}
