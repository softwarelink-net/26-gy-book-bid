<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api/client'
import type { Recommendation } from '@/types'

const list = ref<Recommendation[]>([])
const message = ref('')
const loading = ref(false)

const form = reactive({
  book_title: '',
  author: '',
  isbn: '',
  recommend_reason: '',
  target_major: '智能制造系',
})

const majors = ['智能制造系', '电子信息系', '学前教育系', '汽车工程系', '财经商贸系']

const ranking = [
  { rank: 1, title: '数控车削加工工艺与编程实训', count: 126 },
  { rank: 2, title: '幼儿教育心理学基础与实践', count: 118 },
  { rank: 3, title: 'Python 工业数据处理与可视化', count: 97 },
  { rank: 4, title: '电工电子技术基础与实训', count: 89 },
  { rank: 5, title: '中职生职业生涯规划与就业指导', count: 76 },
]

async function load() {
  loading.value = true
  try {
    const res = await api<{ data: Recommendation[] }>('/api/recommendations')
    list.value = res.data
  } finally {
    loading.value = false
  }
}

async function submit() {
  message.value = ''
  try {
    const res = await api<{ message: string }>('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify(form),
    })
    message.value = res.message
    form.book_title = ''
    form.author = ''
    form.isbn = ''
    form.recommend_reason = ''
    await load()
  } catch (e) {
    message.value = e instanceof Error ? e.message : '提交失败'
  }
}

const statusMap: Record<string, { label: string; cls: string }> = {
  PENDING: { label: '待审校', cls: 'bg-amber-100 text-amber-800' },
  APPROVED_PURCHASE: { label: '已批准采购', cls: 'bg-emerald-100 text-emerald-800' },
  REJECTED: { label: '已驳回', cls: 'bg-slate-100 text-slate-600' },
}

onMounted(load)
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-3">
    <section class="panel p-5 lg:col-span-1">
      <h2 class="text-base font-bold text-ink-900">专业群新书荐购</h2>
      <p class="mt-1 text-xs text-slate-500">机械 · 电工 · 学前等特色专业选书向导</p>
      <form class="mt-4 space-y-3" @submit.prevent="submit">
        <div>
          <label class="label">书名</label>
          <input v-model="form.book_title" class="input" required />
        </div>
        <div>
          <label class="label">作者</label>
          <input v-model="form.author" class="input" required />
        </div>
        <div>
          <label class="label">ISBN（可选）</label>
          <input v-model="form.isbn" class="input" />
        </div>
        <div>
          <label class="label">目标专业</label>
          <select v-model="form.target_major" class="input">
            <option v-for="m in majors" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
        <div>
          <label class="label">荐购理由</label>
          <textarea v-model="form.recommend_reason" class="input min-h-[88px]" required placeholder="与课程实训关联说明…" />
        </div>
        <p v-if="message" class="text-sm text-library-700">{{ message }}</p>
        <button class="btn-primary w-full" type="submit">提交荐购</button>
      </form>
    </section>

    <section class="panel p-5 lg:col-span-1">
      <h2 class="text-base font-bold text-ink-900">审核进度跟踪</h2>
      <p class="mt-1 text-xs text-slate-500">采编审校 · 采购立项闭环</p>
      <div class="mt-4 space-y-3">
        <div v-if="loading" class="text-sm text-slate-400">加载中…</div>
        <div
          v-for="r in list"
          :key="r.id"
          class="rounded-lg border border-slate-150 border-slate-200 p-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="font-medium text-ink-800 text-sm">{{ r.book_title }}</div>
            <span class="shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold" :class="statusMap[r.status]?.cls">
              {{ statusMap[r.status]?.label || r.status }}
            </span>
          </div>
          <div class="mt-1 text-xs text-slate-500">
            {{ r.target_major }} · {{ r.proposer_name }} · {{ r.rec_no }}
          </div>
          <p class="mt-2 text-xs text-slate-600 leading-relaxed">{{ r.recommend_reason }}</p>
          <p v-if="r.audit_comment" class="mt-1 text-xs text-emerald-700">审校：{{ r.audit_comment }}</p>
        </div>
      </div>
    </section>

    <section class="panel p-5 lg:col-span-1">
      <h2 class="text-base font-bold text-ink-900">热门借阅风云榜</h2>
      <p class="mt-1 text-xs text-slate-500">本学期 Top 借阅 · 书友互动参考</p>
      <ol class="mt-4 space-y-3">
        <li
          v-for="item in ranking"
          :key="item.rank"
          class="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5"
        >
          <span
            class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
            :class="item.rank <= 3 ? 'bg-amber-400 text-slate-900' : 'bg-slate-200 text-slate-600'"
          >
            {{ item.rank }}
          </span>
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium text-ink-800">{{ item.title }}</div>
            <div class="text-xs text-slate-500">借阅 {{ item.count }} 次</div>
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>
