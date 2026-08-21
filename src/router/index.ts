import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    roles?: Role[]
    title?: string
    layout?: 'auth' | 'main'
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { requiresAuth: false },
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/views/auth/LoginView.vue'),
        meta: { requiresAuth: false, title: '登录', layout: 'auth' },
      },
    ],
  },
  {
    path: '/tender',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { requiresAuth: false },
    children: [
      {
        path: '',
        name: 'tender',
        component: () => import('@/views/tender/TenderView.vue'),
        meta: { requiresAuth: false, title: '招标公告', layout: 'auth' },
      },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: {
          title: '书香态势大屏',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_TEACHER_STUDENT', 'ROLE_DECISION_MAKER'],
        },
      },
      {
        path: 'catalog',
        name: 'catalog',
        component: () => import('@/views/catalog/CatalogView.vue'),
        meta: {
          title: '图书采编编目',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN'],
        },
      },
      {
        path: 'circulation',
        name: 'circulation',
        component: () => import('@/views/circulation/CirculationView.vue'),
        meta: {
          title: '借阅流通中心',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_TEACHER_STUDENT'],
        },
      },
      {
        path: 'recommendation',
        name: 'recommendation',
        component: () => import('@/views/recommendation/RecommendationView.vue'),
        meta: {
          title: '专业群荐购',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_TEACHER_STUDENT', 'ROLE_DECISION_MAKER'],
        },
      },
      {
        path: 'system',
        name: 'system',
        component: () => import('@/views/system/SystemView.vue'),
        meta: {
          title: '系统总控审计',
          roles: ['ROLE_SUPER_ADMIN'],
        },
      },
      {
        path: '403',
        name: 'forbidden',
        component: () => import('@/views/system/ForbiddenView.vue'),
        meta: { title: '无权限' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  const baseTitle = '广元利州中专智慧图书管理系统'

  if (to.meta.requiresAuth === false) {
    document.title = to.name === 'tender'
      ? '2026广元利州中专图书及管理系统采购公开招标公告'
      : `${to.meta.title || ''} | ${baseTitle}`
    if (auth.isAuthenticated && to.name === 'login') {
      return next('/dashboard')
    }
    return next()
  }

  if (!auth.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  const roles = to.meta.roles
  if (roles && roles.length && !auth.hasRole(roles)) {
    return next({ name: 'forbidden' })
  }

  document.title = `${to.meta.title || '控制台'} | ${baseTitle}`
  next()
})

export default router
