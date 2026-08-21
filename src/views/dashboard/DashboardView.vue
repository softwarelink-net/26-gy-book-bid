<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'
import { useAuthStore } from '@/stores/auth'

const dash = useDashboardStore()
const auth = useAuthStore()

const clcRef = ref<HTMLDivElement | null>(null)
const majorRef = ref<HTMLDivElement | null>(null)
const hourRef = ref<HTMLDivElement | null>(null)
const radarRef = ref<HTMLDivElement | null>(null)

let charts: echarts.ECharts[] = []

function dispose() {
  charts.forEach((c) => c.dispose())
  charts = []
}

function render() {
  dispose()
  const s = dash.stats
  if (!s) return

  if (clcRef.value) {
    const c = echarts.init(clcRef.value)
    c.setOption({
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['42%', '68%'],
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { formatter: '{b}\n{d}%' },
          data: s.clcDistribution,
          color: ['#1e3a8a', '#0369a1', '#0891b2', '#0ea5e9', '#f59e0b'],
        },
      ],
    })
    charts.push(c)
  }

  if (majorRef.value) {
    const c = echarts.init(majorRef.value)
    c.setOption({
      grid: { left: 48, right: 16, top: 24, bottom: 32 },
      xAxis: { type: 'category', data: s.majorBorrowHeat.map((i) => i.name), axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', name: '活跃度' },
      series: [
        {
          type: 'bar',
          data: s.majorBorrowHeat.map((i) => i.value),
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#38bdf8' },
              { offset: 1, color: '#1e3a8a' },
            ]),
          },
          barWidth: 28,
        },
      ],
      tooltip: { trigger: 'axis' },
    })
    charts.push(c)
  }

  if (hourRef.value) {
    const c = echarts.init(hourRef.value)
    c.setOption({
      grid: { left: 40, right: 16, top: 32, bottom: 28 },
      legend: { data: ['借出', '归还'], top: 0 },
      xAxis: { type: 'category', data: s.hourlyThroughput.map((i) => i.hour), axisLabel: { interval: 3, fontSize: 10 } },
      yAxis: { type: 'value' },
      series: [
        { name: '借出', type: 'line', smooth: true, data: s.hourlyThroughput.map((i) => i.borrow), areaStyle: { opacity: 0.12 }, color: '#0369a1' },
        { name: '归还', type: 'line', smooth: true, data: s.hourlyThroughput.map((i) => i.return), areaStyle: { opacity: 0.08 }, color: '#f59e0b' },
      ],
      tooltip: { trigger: 'axis' },
    })
    charts.push(c)
  }

  if (radarRef.value) {
    const c = echarts.init(radarRef.value)
    c.setOption({
      radar: {
        indicator: s.creditRadar.map((i) => ({ name: i.name, max: 100 })),
        radius: '65%',
      },
      series: [
        {
          type: 'radar',
          data: [{ value: s.creditRadar.map((i) => i.value), name: '信用画像', areaStyle: { opacity: 0.25 } }],
          color: '#0ea5e9',
        },
      ],
      tooltip: {},
    })
    charts.push(c)
  }
}

async function toggleFlag(key: string, current: string) {
  if (auth.user?.role !== 'ROLE_SUPER_ADMIN') return
  const next = current === 'true' ? 'false' : 'true'
  await dash.updateConfig(key, next)
}

function onResize() {
  charts.forEach((c) => c.resize())
}

onMounted(async () => {
  await dash.fetchStats()
  await dash.fetchConfigs().catch(() => undefined)
  render()
  window.addEventListener('resize', onResize)
})

watch(
  () => dash.stats,
  () => render(),
  { deep: true },
)

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  dispose()
})
</script>

<template>
  <div class="space-y-5">
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="panel p-4">
        <div class="text-xs text-slate-500">馆藏总册数</div>
        <div class="mt-1 text-2xl font-bold text-library-900">{{ dash.stats?.totalCopies ?? '—' }}</div>
      </div>
      <div class="panel p-4">
        <div class="text-xs text-slate-500">当前在借</div>
        <div class="mt-1 text-2xl font-bold text-sky-700">{{ dash.stats?.borrowedActive ?? '—' }}</div>
      </div>
      <div class="panel p-4">
        <div class="text-xs text-slate-500">平均信用分</div>
        <div class="mt-1 text-2xl font-bold text-amber-600">{{ dash.stats?.avgCreditScore ?? '—' }}</div>
      </div>
      <div class="panel p-4">
        <div class="text-xs text-slate-500">生均图书达标指数</div>
        <div class="mt-1 text-2xl font-bold text-emerald-700">{{ dash.stats?.booksPerStudent ?? '—' }}</div>
      </div>
    </div>

    <div class="grid gap-5 xl:grid-cols-2">
      <section class="panel p-4">
        <h3 class="text-sm font-bold text-ink-900">全校藏书中图法分类占比</h3>
        <div ref="clcRef" class="mt-2 h-64 w-full" />
      </section>
      <section class="panel p-4">
        <h3 class="text-sm font-bold text-ink-900">各专业群借阅活跃度</h3>
        <div ref="majorRef" class="mt-2 h-64 w-full" />
      </section>
      <section class="panel p-4">
        <h3 class="text-sm font-bold text-ink-900">24 小时借还吞吐量</h3>
        <div ref="hourRef" class="mt-2 h-64 w-full" />
      </section>
      <section class="panel p-4">
        <h3 class="text-sm font-bold text-ink-900">学生借阅信用分雷达</h3>
        <div ref="radarRef" class="mt-2 h-64 w-full" />
      </section>
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <section class="panel p-4 lg:col-span-1">
        <h3 class="text-sm font-bold text-ink-900">热门借阅 Top10</h3>
        <ol class="mt-3 space-y-2">
          <li
            v-for="(item, idx) in dash.stats?.topBorrowed || []"
            :key="item.title"
            class="flex items-center justify-between gap-2 text-sm"
          >
            <span class="truncate">
              <span class="mr-2 inline-block w-5 text-center text-xs font-bold text-library-600">{{ idx + 1 }}</span>
              {{ item.title }}
            </span>
            <span class="shrink-0 text-xs text-slate-500">{{ item.count }}</span>
          </li>
        </ol>
      </section>

      <section class="panel p-4 lg:col-span-1">
        <h3 class="text-sm font-bold text-ink-900">实时流通动态</h3>
        <ul class="mt-3 space-y-2 max-h-72 overflow-auto">
          <li
            v-for="(f, i) in dash.stats?.liveFeed || []"
            :key="i"
            class="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-sm"
          >
            <div class="text-ink-800">{{ f.text }}</div>
            <div class="mt-0.5 text-[11px] text-slate-400">{{ f.time }}</div>
          </li>
        </ul>
      </section>

      <section class="panel p-4 lg:col-span-1">
        <h3 class="text-sm font-bold text-ink-900">Feature Flags 动态开关</h3>
        <p class="mt-1 text-xs text-slate-500">
          SM4 样例脱敏手机号：{{ dash.stats?.samplePhone || '—' }}
        </p>
        <div class="mt-4 space-y-3">
          <div
            v-for="cfg in dash.configs.filter((c) => c.category === 'FEATURE_FLAG' || c.category === 'SECURITY')"
            :key="cfg.config_key"
            class="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5"
          >
            <div class="min-w-0">
              <div class="text-sm font-medium text-ink-800 truncate">{{ cfg.config_key }}</div>
              <div class="text-[11px] text-slate-500 line-clamp-2">{{ cfg.description }}</div>
            </div>
            <button
              class="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
              :class="cfg.config_value === 'true' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'"
              :disabled="auth.user?.role !== 'ROLE_SUPER_ADMIN'"
              @click="toggleFlag(cfg.config_key, cfg.config_value)"
            >
              {{ cfg.config_value === 'true' ? 'ON' : 'OFF' }}
            </button>
          </div>
          <p v-if="auth.user?.role !== 'ROLE_SUPER_ADMIN'" class="text-xs text-slate-400">仅超管可切换开关</p>
        </div>
      </section>
    </div>
  </div>
</template>
