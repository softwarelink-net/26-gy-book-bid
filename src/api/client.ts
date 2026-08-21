import { mockHandle } from './mock'

const TOKEN_KEY = 'gybook_token'
const USER_KEY = 'gybook_user'

let useMock: boolean | null = null

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getStoredUser<T>(): T | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function setStoredUser(user: unknown) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export class ApiError extends Error {
  status: number
  code: number
  constructor(message: string, status: number, code = status) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function probeWorker(): Promise<boolean> {
  if (useMock !== null) return !useMock
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 1200)
    const res = await fetch('/api/health', { signal: ctrl.signal })
    clearTimeout(t)
    const data = (await res.json().catch(() => ({}))) as { code?: number; service?: string; status?: string }
    // Shared allworld may serve another site's API; only accept our health payload
    useMock = !(res.ok && (data.service === '26-gy-book-bid' || data.code === 0))
  } catch {
    useMock = true
  }
  return !useMock
}

export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase()
  const token = getToken()
  let body: unknown
  if (typeof options.body === 'string') {
    try {
      body = JSON.parse(options.body)
    } catch {
      body = undefined
    }
  }

  const workerUp = await probeWorker()
  if (!workerUp || token?.startsWith('mock.')) {
    try {
      const data = mockHandle(path, method, body, token)
      if (data) return data as T
    } catch (e) {
      const err = e as Error & { status?: number; code?: number }
      throw new ApiError(err.message || '请求失败', err.status || 500, err.code || 500)
    }
  }

  const headers = new Headers(options.headers || {})
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(path, { ...options, headers })
  } catch {
    useMock = true
    const data = mockHandle(path, method, body, token)
    if (data) return data as T
    throw new ApiError('网络错误', 0)
  }

  const data = (await res.json().catch(() => ({}))) as {
    code?: number
    message?: string
    success?: boolean
    error?: string
  }

  // Another project's allworld Worker returns { success:false, error:'Not Found' }
  const foreignWorker =
    res.status === 404 ||
    data.success === false ||
    (typeof data.error === 'string' && data.error.toLowerCase().includes('not found'))

  if (!res.ok || (data.code && data.code !== 0) || foreignWorker) {
    if (foreignWorker || res.status >= 500 || res.status === 404) {
      useMock = true
      const mocked = mockHandle(path, method, body, token)
      if (mocked) return mocked as T
    }
    throw new ApiError(data.message || data.error || '请求失败', res.status, data.code || res.status)
  }
  return data as T
}
