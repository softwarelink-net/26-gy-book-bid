<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('admin')
const password = ref('Admin@2026')
const loading = ref(false)
const error = ref('')

const demos = [
  { name: '图书馆长', user: 'admin', pass: 'Admin@2026', role: '超管' },
  { name: '采编馆员', user: 'librarian', pass: 'Book@2026', role: '馆员' },
  { name: '中专读者', user: 'reader', pass: 'Read@2026', role: '师生' },
  { name: '决策领导', user: 'leader', pass: 'Leader@2026', role: '领导' },
]

function fill(d: (typeof demos)[0]) {
  username.value = d.user
  password.value = d.pass
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value)
    const redirect = (route.query.redirect as string) || '/dashboard'
    await router.replace(redirect)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-2">
    <section class="hidden lg:flex flex-col justify-center text-sky-50">
      <p class="text-amber-300 text-sm font-semibold tracking-wide">智慧校园 · 书香利州</p>
      <h2 class="mt-3 font-display text-4xl font-bold leading-tight">
        ISBN / 中图法智能编目<br />扫码借还与信用闭环
      </h2>
      <p class="mt-4 text-sky-100/80 leading-relaxed">
        覆盖采编入库、柜台流通、专业群荐购、逾期信用与全校阅读态势感知，基于 Cloudflare Workers + D1 零运维 Serverless 架构。
      </p>
      <ul class="mt-6 space-y-2 text-sm text-sky-100/90">
        <li>· 中职特色专业群（数控 / 学前 / 电工）文献配置</li>
        <li>· 国密 SM4 师生隐私动态脱敏与操作审计</li>
        <li>· 预算 55.15 万元 · 工期 60 日历天</li>
      </ul>
    </section>

    <section class="panel p-6 md:p-8 shadow-xl shadow-sky-950/20">
      <h3 class="text-xl font-bold text-ink-900">登录运营控制台</h3>
      <p class="mt-1 text-sm text-slate-500">JWT + RBAC 四级角色动态鉴权</p>

      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <div>
          <label class="label">登录账号</label>
          <input v-model="username" class="input" autocomplete="username" />
        </div>
        <div>
          <label class="label">密码</label>
          <input v-model="password" type="password" class="input" autocomplete="current-password" />
        </div>
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <button class="btn-primary w-full py-2.5" :disabled="loading" type="submit">
          {{ loading ? '登录中…' : '进入系统' }}
        </button>
      </form>

      <div class="mt-6">
        <div class="text-xs font-medium text-slate-500 mb-2">演示账号一键填充</div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="d in demos"
            :key="d.user"
            type="button"
            class="rounded-lg border border-slate-200 px-3 py-2 text-left text-xs hover:border-library-400 hover:bg-sky-50"
            @click="fill(d)"
          >
            <div class="font-semibold text-ink-800">{{ d.name }}</div>
            <div class="text-slate-500">{{ d.user }} / {{ d.role }}</div>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
