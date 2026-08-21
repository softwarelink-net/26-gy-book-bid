import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/api/client'
import type { DashboardStats, SystemConfig } from '@/types'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats | null>(null)
  const configs = ref<SystemConfig[]>([])
  const loading = ref(false)

  async function fetchStats() {
    loading.value = true
    try {
      const res = await api<{ data: DashboardStats }>('/api/dashboard/stats')
      stats.value = res.data
    } finally {
      loading.value = false
    }
  }

  async function fetchConfigs() {
    const res = await api<{ data: SystemConfig[] }>('/api/system/configs')
    configs.value = res.data
  }

  async function updateConfig(key: string, value: string) {
    await api('/api/system/configs', {
      method: 'POST',
      body: JSON.stringify({ key, value }),
    })
    await fetchConfigs()
    await fetchStats()
  }

  return { stats, configs, loading, fetchStats, fetchConfigs, updateConfig }
})
