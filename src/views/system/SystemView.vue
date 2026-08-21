<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/api/client'
import { useDashboardStore } from '@/stores/dashboard'
import type { SystemConfig } from '@/types'

interface AuditLog {
  id: string
  username?: string
  action_name: string
  target_isbn?: string
  ip_address?: string
  request_uri?: string
  status_code?: number
  created_at?: string
}

const dash = useDashboardStore()
const logs = ref<AuditLog[]>([])
const message = ref('')

async function load() {
  await dash.fetchConfigs()
  try {
    const res = await api<{ data: AuditLog[] }>('/api/system/audit-logs')
    logs.value = res.data
  } catch {
    logs.value = []
  }
}

async function savePolicy(cfg: SystemConfig, value: string) {
  await dash.updateConfig(cfg.config_key, value)
  message.value = `已更新 ${cfg.config_key}`
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <section class="panel p-5">
      <h2 class="text-base font-bold text-ink-900">系统参数与 Feature Flags</h2>
      <p class="mt-1 text-xs text-slate-500">国密密钥策略演示 · 借阅规则 · 动态开关（仅超管）</p>
      <p v-if="message" class="mt-2 text-sm text-emerald-700">{{ message }}</p>
      <div class="mt-4 overflow-x-auto">
        <table class="min-w-full text-sm text-left">
          <thead class="border-b text-xs text-slate-500">
            <tr>
              <th class="py-2 pr-3">配置键</th>
              <th class="py-2 pr-3">分类</th>
              <th class="py-2 pr-3">说明</th>
              <th class="py-2">当前值</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in dash.configs" :key="c.config_key" class="border-b border-slate-100">
              <td class="py-2.5 pr-3 font-mono text-xs">{{ c.config_key }}</td>
              <td class="py-2.5 pr-3">{{ c.category }}</td>
              <td class="py-2.5 pr-3 text-slate-600">{{ c.description }}</td>
              <td class="py-2.5">
                <input
                  class="input !w-28"
                  :value="c.config_value"
                  @change="savePolicy(c, ($event.target as HTMLInputElement).value)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel p-5">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold text-ink-900">防篡改操作审计日志</h2>
          <p class="mt-1 text-xs text-slate-500">登录、编目、借还、Feature Flag 变更全量留痕</p>
        </div>
        <button class="btn-ghost" @click="load">刷新</button>
      </div>
      <div class="mt-4 overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b text-xs text-slate-500">
            <tr>
              <th class="py-2 pr-3">时间</th>
              <th class="py-2 pr-3">用户</th>
              <th class="py-2 pr-3">动作</th>
              <th class="py-2 pr-3">ISBN</th>
              <th class="py-2 pr-3">IP</th>
              <th class="py-2">状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!logs.length">
              <td colspan="6" class="py-8 text-center text-slate-400">暂无审计记录（D1 未迁移时为空）</td>
            </tr>
            <tr v-for="l in logs" :key="l.id" class="border-b border-slate-100">
              <td class="py-2 pr-3 text-xs text-slate-500">{{ l.created_at }}</td>
              <td class="py-2 pr-3">{{ l.username || '—' }}</td>
              <td class="py-2 pr-3 font-medium">{{ l.action_name }}</td>
              <td class="py-2 pr-3 font-mono text-xs">{{ l.target_isbn || '—' }}</td>
              <td class="py-2 pr-3 text-xs">{{ l.ip_address || '—' }}</td>
              <td class="py-2">{{ l.status_code }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel p-5 bg-slate-50">
      <h2 class="text-sm font-bold text-ink-900">未成年学生隐私安全说明</h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600">
        系统对师生学号、手机号等敏感字段启用国密 SM4 动态脱敏（Feature Flag：
        <code class="rounded bg-white px-1">FEATURE_SM4_STUDENT_MASKING</code>）。演示环境展示伪化样例数据，不包含真实未成年人身份证号或完整手机号明文。
      </p>
    </section>
  </div>
</template>
