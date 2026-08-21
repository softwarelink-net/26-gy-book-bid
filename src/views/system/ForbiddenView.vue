<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="panel mx-auto max-w-lg p-10 text-center">
    <div class="text-5xl font-bold text-library-700">403</div>
    <h1 class="mt-3 text-xl font-bold text-ink-900">无访问权限</h1>
    <p class="mt-2 text-sm text-slate-500">当前角色不具备该模块的 RBAC 权限，请联系图书馆长超管授权。</p>
    <button class="btn-primary mt-6" @click="router.push('/dashboard')">返回大屏</button>
  </div>
</template>
