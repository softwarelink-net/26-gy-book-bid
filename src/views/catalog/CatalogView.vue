<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api/client'
import type { BookItem } from '@/types'

const books = ref<BookItem[]>([])
const loading = ref(false)
const message = ref('')
const query = ref('')
const clcFilter = ref('')

const form = reactive({
  isbn: '',
  book_title: '',
  author: '',
  publisher: '',
  publish_year: '2026',
  clc_category: 'TH164',
  price_cny: 48,
  total_copies: 5,
  location_shelf: '3楼A区待排架',
  call_preview: '',
})

const clcOptions = [
  { value: 'TH164', label: 'TH164 数控/机械制造' },
  { value: 'G610', label: 'G610 学前教育' },
  { value: 'TP312PY', label: 'TP312PY Python/计算机' },
  { value: 'TM1', label: 'TM1 电工电子' },
  { value: 'G71', label: 'G71 职业教育' },
]

async function loadBooks() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (query.value) params.set('q', query.value)
    if (clcFilter.value) params.set('clc', clcFilter.value)
    const res = await api<{ data: BookItem[] }>(`/api/books?${params}`)
    books.value = res.data
  } catch (e) {
    message.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

async function resolveIsbn() {
  if (!form.isbn) return
  try {
    const res = await api<{ data: Record<string, string> | null; message?: string }>(
      `/api/books/isbn-resolve?isbn=${encodeURIComponent(form.isbn)}`,
    )
    if (!res.data) {
      message.value = res.message || '自动解析已关闭'
      return
    }
    form.book_title = res.data.book_title || form.book_title
    form.author = res.data.author || form.author
    form.publisher = res.data.publisher || form.publisher
    form.publish_year = res.data.publish_year || form.publish_year
    form.clc_category = res.data.clc_category || form.clc_category
    form.call_preview = res.data.call_number_preview || `${form.clc_category}/${form.publish_year}-XX`
    message.value = res.message || 'ISBN 元数据已填充'
  } catch (e) {
    message.value = e instanceof Error ? e.message : '解析失败'
  }
}

async function submitCatalog() {
  message.value = ''
  try {
    const res = await api<{ message: string; data: BookItem }>('/api/books/catalog', {
      method: 'POST',
      body: JSON.stringify({ ...form }),
    })
    message.value = res.message
    form.call_preview = res.data.call_number
    await loadBooks()
  } catch (e) {
    message.value = e instanceof Error ? e.message : '入库失败'
  }
}

function printLabels() {
  const selected = books.value.slice(0, 5)
  const win = window.open('', '_blank', 'width=720,height=900')
  if (!win) return
  win.document.write(`<!DOCTYPE html><html><head><title>条码标签打印</title>
    <style>
      body{font-family:monospace;padding:16px}
      .label{border:1px dashed #333;padding:12px;margin:8px 0;width:280px}
      .title{font-weight:bold;font-size:13px}
      .meta{font-size:11px;margin-top:4px}
      .barcode{letter-spacing:2px;font-size:16px;margin-top:8px}
    </style></head><body>
    <h3>广元利州中专图书馆 · 索书号标签（演示）</h3>
    ${selected
      .map(
        (b) => `<div class="label">
      <div class="title">${b.book_title}</div>
      <div class="meta">${b.call_number} · ${b.location_shelf}</div>
      <div class="barcode">*${b.isbn}*</div>
    </div>`,
      )
      .join('')}
    <script>window.print()<\/script>
    </body></html>`)
  win.document.close()
}

onMounted(loadBooks)
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-6 lg:grid-cols-5">
      <section class="panel p-5 lg:col-span-2">
        <h2 class="text-base font-bold text-ink-900">扫码 ISBN 智能编目</h2>
        <p class="mt-1 text-xs text-slate-500">联机抓取书名/作者/中图法 · 索书号实时预览</p>

        <div class="mt-4 space-y-3">
          <div>
            <label class="label">ISBN</label>
            <div class="flex gap-2">
              <input v-model="form.isbn" class="input" placeholder="9787111688888" />
              <button type="button" class="btn-ghost whitespace-nowrap" @click="resolveIsbn">解析</button>
            </div>
          </div>
          <div>
            <label class="label">书名</label>
            <input v-model="form.book_title" class="input" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">作者</label>
              <input v-model="form.author" class="input" />
            </div>
            <div>
              <label class="label">出版社</label>
              <input v-model="form.publisher" class="input" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">出版年</label>
              <input v-model="form.publish_year" class="input" />
            </div>
            <div>
              <label class="label">中图分类号</label>
              <select v-model="form.clc_category" class="input">
                <option v-for="o in clcOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">定价 (元)</label>
              <input v-model.number="form.price_cny" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">馆藏册数</label>
              <input v-model.number="form.total_copies" type="number" class="input" />
            </div>
          </div>
          <div>
            <label class="label">书架位置</label>
            <input v-model="form.location_shelf" class="input" />
          </div>
          <div class="rounded-lg bg-sky-50 border border-sky-100 px-3 py-2 text-sm">
            索书号预览：
            <strong class="text-library-800">{{ form.call_preview || `${form.clc_category}/${form.publish_year}-XX` }}</strong>
          </div>
          <p v-if="message" class="text-sm text-library-700">{{ message }}</p>
          <button class="btn-primary w-full" type="button" @click="submitCatalog">确认编目入库</button>
        </div>
      </section>

      <section class="panel p-5 lg:col-span-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-ink-900">馆藏书目</h2>
            <p class="text-xs text-slate-500">支持书名 / ISBN / 索书号检索</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <input v-model="query" class="input !w-40" placeholder="关键词" @keyup.enter="loadBooks" />
            <select v-model="clcFilter" class="input !w-36" @change="loadBooks">
              <option value="">全部分类</option>
              <option value="TH">TH 机械</option>
              <option value="G">G 教育</option>
              <option value="TP">TP 计算机</option>
              <option value="TM">TM 电工</option>
            </select>
            <button class="btn-ghost" @click="loadBooks">检索</button>
            <button class="btn-primary" @click="printLabels">批量打印标签</button>
          </div>
        </div>

        <div class="mt-4 overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th class="py-2 pr-3">书名</th>
                <th class="py-2 pr-3">ISBN</th>
                <th class="py-2 pr-3">中图法</th>
                <th class="py-2 pr-3">索书号</th>
                <th class="py-2 pr-3">可借/总</th>
                <th class="py-2">架位</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="6" class="py-8 text-center text-slate-400">加载中…</td>
              </tr>
              <tr v-for="b in books" :key="b.id" class="border-b border-slate-100 hover:bg-sky-50/50">
                <td class="py-2.5 pr-3 font-medium text-ink-800">{{ b.book_title }}</td>
                <td class="py-2.5 pr-3 font-mono text-xs">{{ b.isbn }}</td>
                <td class="py-2.5 pr-3">{{ b.clc_category }}</td>
                <td class="py-2.5 pr-3 text-library-700">{{ b.call_number }}</td>
                <td class="py-2.5 pr-3">{{ b.available_copies }}/{{ b.total_copies }}</td>
                <td class="py-2.5 text-xs text-slate-500">{{ b.location_shelf }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>
