<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import type { CirculationRecord } from '@/types'

const auth = useAuthStore()
const list = ref<CirculationRecord[]>([])
const loading = ref(false)
const message = ref('')
const tab = ref<'borrow' | 'return'>('borrow')

const borrowIsbn = ref('9787115566666')
const studentId = ref('202408180021')
const returnNo = ref('CIR-20260818-001')
const returnIsbn = ref('')

const overdue = computed(() =>
  list.value.filter((c) => c.circulation_status === 'OVERDUE' || (c.circulation_status === 'BORROWED' && c.overdue_days > 0)),
)
const creditScore = computed(() => auth.user?.credit_score ?? 98)

async function load() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (auth.user?.role === 'ROLE_TEACHER_STUDENT') {
      params.set('reader_id', auth.user.id)
    }
    const res = await api<{ data: CirculationRecord[] }>(`/api/circulations?${params}`)
    list.value = res.data
  } catch (e) {
    message.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

async function doBorrow() {
  message.value = ''
  try {
    const res = await api<{ message: string; data: { borrow_no: string; due_date: string } }>(
      '/api/circulations/borrow',
      {
        method: 'POST',
        body: JSON.stringify({ isbn: borrowIsbn.value, student_staff_id: studentId.value }),
      },
    )
    message.value = `${res.message} · 单号 ${res.data.borrow_no} · 应还 ${res.data.due_date}`
    await load()
  } catch (e) {
    message.value = e instanceof Error ? e.message : '借书失败'
  }
}

async function doReturn() {
  message.value = ''
  try {
    const res = await api<{ message: string }>('/api/circulations/return', {
      method: 'POST',
      body: JSON.stringify({
        borrow_no: returnNo.value || undefined,
        isbn: returnIsbn.value || undefined,
      }),
    })
    message.value = res.message
    await load()
  } catch (e) {
    message.value = e instanceof Error ? e.message : '还书失败'
  }
}

const statusLabel: Record<string, string> = {
  BORROWED: '在借',
  RETURNED: '已还',
  OVERDUE: '逾期',
  LOST_COMPENSATED: '遗失赔偿',
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-6 lg:grid-cols-3">
      <section class="panel p-5 lg:col-span-1">
        <div class="flex gap-2 mb-4">
          <button
            class="flex-1 rounded-lg px-3 py-2 text-sm font-semibold"
            :class="tab === 'borrow' ? 'bg-library-700 text-white' : 'bg-slate-100 text-slate-600'"
            @click="tab = 'borrow'"
          >
            扫码借书
          </button>
          <button
            class="flex-1 rounded-lg px-3 py-2 text-sm font-semibold"
            :class="tab === 'return' ? 'bg-library-700 text-white' : 'bg-slate-100 text-slate-600'"
            @click="tab = 'return'"
          >
            扫码还书
          </button>
        </div>

        <div v-if="tab === 'borrow'" class="space-y-3">
          <div>
            <label class="label">图书 ISBN</label>
            <input v-model="borrowIsbn" class="input" />
          </div>
          <div>
            <label class="label">读者学号 / 工号</label>
            <input v-model="studentId" class="input" />
          </div>
          <button class="btn-primary w-full" @click="doBorrow">确认借出</button>
        </div>

        <div v-else class="space-y-3">
          <div>
            <label class="label">借阅单号</label>
            <input v-model="returnNo" class="input" placeholder="CIR-20260818-001" />
          </div>
          <div>
            <label class="label">或 ISBN</label>
            <input v-model="returnIsbn" class="input" />
          </div>
          <button class="btn-primary w-full" @click="doReturn">确认归还</button>
        </div>

        <p v-if="message" class="mt-3 text-sm text-library-800">{{ message }}</p>

        <div class="mt-6 rounded-xl bg-gradient-to-br from-library-900 to-cyan-700 p-4 text-white">
          <div class="text-xs text-sky-200">读者借阅信用积分</div>
          <div class="mt-1 flex items-end gap-2">
            <span class="text-4xl font-bold">{{ creditScore }}</span>
            <span class="mb-1 text-sm text-sky-100">/ 100</span>
          </div>
          <div class="mt-3 h-2 rounded-full bg-white/20">
            <div class="h-2 rounded-full bg-amber-400 transition-all" :style="{ width: `${creditScore}%` }" />
          </div>
          <p class="mt-2 text-xs text-sky-100/80">低于 60 分将暂停借阅；逾期按日扣减信用并计滞纳金。</p>
        </div>
      </section>

      <section class="panel p-5 lg:col-span-2 space-y-5">
        <div>
          <h2 class="text-base font-bold text-ink-900">逾期催还红黄牌</h2>
          <p class="text-xs text-slate-500">班主任协同催还 · 阶梯滞纳金</p>
          <div v-if="!overdue.length" class="mt-3 text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
            当前无严重逾期记录
          </div>
          <div v-else class="mt-3 space-y-2">
            <div
              v-for="c in overdue"
              :key="c.id"
              class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm"
            >
              <div>
                <span class="mr-2 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">红牌</span>
                {{ c.reader_name }} · {{ c.book_title }}
              </div>
              <div class="text-xs text-amber-800">
                逾期 {{ c.overdue_days || '?' }} 天 · 滞纳 ¥{{ (c.fine_amount_cny || 0).toFixed(2) }}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-ink-900">流通流水</h2>
            <button class="btn-ghost text-xs" @click="load">刷新</button>
          </div>
          <div class="mt-3 overflow-x-auto">
            <table class="min-w-full text-left text-sm">
              <thead class="border-b text-xs text-slate-500">
                <tr>
                  <th class="py-2 pr-3">单号</th>
                  <th class="py-2 pr-3">书名</th>
                  <th class="py-2 pr-3">读者</th>
                  <th class="py-2 pr-3">借/应还</th>
                  <th class="py-2">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="5" class="py-6 text-center text-slate-400">加载中…</td>
                </tr>
                <tr v-for="c in list" :key="c.id" class="border-b border-slate-100">
                  <td class="py-2 pr-3 font-mono text-xs">{{ c.borrow_no }}</td>
                  <td class="py-2 pr-3">{{ c.book_title }}</td>
                  <td class="py-2 pr-3">{{ c.reader_name }}</td>
                  <td class="py-2 pr-3 text-xs text-slate-500">{{ c.borrow_date }} / {{ c.due_date }}</td>
                  <td class="py-2">
                    <span
                      class="rounded px-2 py-0.5 text-xs font-medium"
                      :class="{
                        'bg-sky-100 text-sky-800': c.circulation_status === 'BORROWED',
                        'bg-emerald-100 text-emerald-800': c.circulation_status === 'RETURNED',
                        'bg-red-100 text-red-700': c.circulation_status === 'OVERDUE',
                        'bg-slate-100 text-slate-600': c.circulation_status === 'LOST_COMPENSATED',
                      }"
                    >
                      {{ statusLabel[c.circulation_status] || c.circulation_status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
