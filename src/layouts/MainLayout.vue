<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { ROLE_LABELS } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const dash = useDashboardStore()
const collapsed = ref(false)

const navItems = computed(() => {
  const all = [
    { to: '/dashboard', label: '书香态势大屏', icon: '◈', roles: null as string[] | null },
    { to: '/catalog', label: '图书采编编目', icon: '▣', roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN'] },
    { to: '/circulation', label: '借阅流通中心', icon: '⇄', roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_TEACHER_STUDENT'] },
    { to: '/recommendation', label: '专业群荐购', icon: '★', roles: null },
    { to: '/system', label: '系统总控审计', icon: '⚙', roles: ['ROLE_SUPER_ADMIN'] },
  ]
  return all.filter((item) => !item.roles || auth.hasRole(item.roles as never))
})

const crumbs = computed(() => [
  { label: '利州中专图书馆', to: '/dashboard' },
  { label: String(route.meta.title || '') },
])

function logout() {
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  dash.fetchStats().catch(() => undefined)
})
</script>

<template>
  <div class="main-layout flex min-h-[calc(100vh-40px)] bg-[#eef5fb]">
    <aside
      class="sidebar flex flex-col text-white transition-all duration-300"
      :class="collapsed ? 'w-[72px]' : 'w-60'"
    >
      <div class="px-4 py-5 border-b border-white/10">
        <div class="text-xs text-sky-200/80 tracking-wider">N5108012026000133</div>
        <div v-if="!collapsed" class="mt-1 text-sm font-bold leading-snug">
          广元利州中专<br />智慧图书管理系统
        </div>
      </div>
      <nav class="flex-1 py-3 space-y-1 px-2">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition"
          :class="route.path.startsWith(item.to) ? 'bg-white/15 text-white' : 'text-sky-50/80 hover:bg-white/10'"
        >
          <span class="w-5 text-center opacity-90">{{ item.icon }}</span>
          <span v-if="!collapsed">{{ item.label }}</span>
        </RouterLink>
      </nav>
      <RouterLink
        v-if="!collapsed"
        to="/tender"
        class="mx-3 mb-2 rounded-lg border border-white/15 px-3 py-2 text-xs text-sky-100/90 hover:bg-white/10"
      >
        公开招标公告 →
      </RouterLink>
      <button class="m-3 btn-ghost !bg-white/10 !text-white !border-white/20" @click="collapsed = !collapsed">
        {{ collapsed ? '»' : '« 收起' }}
      </button>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header class="topbar sticky top-10 z-40 border-b border-sky-100 bg-white/85 backdrop-blur">
        <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div>
            <div class="text-xs text-slate-500 flex gap-2">
              <span v-for="(c, i) in crumbs" :key="i">
                <RouterLink v-if="c.to && i === 0" :to="c.to" class="hover:text-library-700">{{ c.label }}</RouterLink>
                <span v-else>{{ c.label }}</span>
                <span v-if="i < crumbs.length - 1" class="mx-1 text-slate-300">/</span>
              </span>
            </div>
            <h1 class="text-lg font-bold text-ink-900 mt-0.5">{{ route.meta.title }}</h1>
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs">
            <div class="stat-chip bg-sky-50 text-sky-800 border-sky-100">
              在馆图书 <strong>{{ dash.stats?.availableCopies ?? '-' }}</strong>
            </div>
            <div class="stat-chip bg-emerald-50 text-emerald-800 border-emerald-100">
              今日借出 <strong>{{ dash.stats?.borrowedToday ?? '-' }}</strong>
            </div>
            <div class="stat-chip bg-amber-50 text-amber-800 border-amber-100">
              逾期未还 <strong>{{ dash.stats?.overdueCount ?? '-' }}</strong>
            </div>
            <div class="stat-chip bg-indigo-50 text-indigo-800 border-indigo-100">
              生均图书 <strong>{{ dash.stats?.booksPerStudent ?? '-' }}</strong>
            </div>
            <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div class="text-right leading-tight">
                <div class="font-semibold text-ink-900">{{ auth.user?.full_name }}</div>
                <div class="text-[11px] text-slate-500">
                  {{ auth.user ? ROLE_LABELS[auth.user.role] : '' }} · {{ auth.user?.department_major }}
                </div>
              </div>
              <button class="btn-ghost" @click="logout">退出</button>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 p-4 md:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  background: linear-gradient(180deg, #0f2744 0%, #1e3a8a 55%, #0e7490 100%);
}
.stat-chip {
  @apply rounded-md border px-2.5 py-1.5 font-medium;
}
.stat-chip strong {
  @apply ml-1 text-sm;
}
</style>
