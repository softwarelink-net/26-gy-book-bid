<script setup lang="ts">
import { RouterView, RouterLink } from 'vue-router'
</script>

<template>
  <div class="auth-shell min-h-[calc(100vh-40px)] relative overflow-hidden">
    <div class="auth-bg" aria-hidden="true" />
    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-40px)] max-w-6xl flex-col px-4 py-8 md:px-8">
      <header class="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-xs tracking-widest text-sky-200/90">N5108012026000133</div>
          <h1 class="mt-1 font-display text-2xl font-bold text-white md:text-3xl">
            广元市利州中等专业学校
          </h1>
          <p class="mt-1 text-sm text-sky-100/80">图书及相关管理系统 · 智慧书香运营控制台</p>
        </div>
        <div class="flex gap-2">
          <RouterLink to="/tender" class="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-sky-50 hover:bg-white/20">
            招标公告
          </RouterLink>
          <RouterLink to="/login" class="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-amber-300">
            登录控制台
          </RouterLink>
        </div>
      </header>
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.auth-shell {
  background: linear-gradient(145deg, #0c1e3a 0%, #1e3a8a 45%, #0e7490 100%);
}
.auth-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 30%, rgba(56, 189, 248, 0.25), transparent 40%),
    radial-gradient(circle at 80% 20%, rgba(251, 191, 36, 0.15), transparent 35%),
    url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  pointer-events: none;
}
</style>
