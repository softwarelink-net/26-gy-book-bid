import type { Env } from './types'
import { corsHeaders, json, verifyJwt, writeAudit } from './auth'
import {
  borrowBook,
  catalogBook,
  createRecommendation,
  dashboardStats,
  listBooks,
  listCirculations,
  listConfigs,
  listRecommendations,
  loginUser,
  resolveIsbn,
  returnBook,
  updateConfig,
} from './handlers/api'

function withCors(res: Response, request: Request): Response {
  const headers = new Headers(res.headers)
  const cors = corsHeaders(request.headers.get('Origin'))
  Object.entries(cors).forEach(([k, v]) => headers.set(k, v))
  return new Response(res.body, { status: res.status, headers })
}

/** 仅由 index.ts 在本站主机下调用 */
export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request.headers.get('Origin')) })
  }

  if (!url.pathname.startsWith('/api/')) {
    return json({ code: 404, message: 'Not an API path' }, 404)
  }

  return withCors(await handleApi(request, env, url), request)
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname
  const ip = request.headers.get('CF-Connecting-IP') || '127.0.0.1'

  if (path === '/api/auth/login' && request.method === 'POST') {
    const body = (await request.json()) as { username?: string; password?: string }
    if (!body.username || !body.password) {
      return json({ code: 400, message: '请输入账号与密码' }, 400)
    }
    const result = await loginUser(env, body.username, body.password)
    if (!result) {
      await writeAudit(env, {
        username: body.username,
        action_name: 'LOGIN_FAILED',
        ip_address: ip,
        request_uri: path,
        status_code: 401,
      })
      return json({ code: 401, message: '账号或密码错误' }, 401)
    }
    await writeAudit(env, {
      user_id: result.user.id,
      username: result.user.username,
      action_name: 'LOGIN_SUCCESS',
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return json({ code: 0, data: result, message: '登录成功' })
  }

  if (path === '/api/health') {
    return json({ code: 0, service: '26-gy-book-bid', status: 'ok' })
  }

  const authHeader = request.headers.get('Authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  const user = token
    ? await verifyJwt(token, env.JWT_SECRET || 'gybook-lizhou-vocational-2026-demo-secret')
    : null

  if (!user) {
    return json({ code: 401, message: '未登录或令牌失效' }, 401)
  }

  if (path === '/api/auth/me' && request.method === 'GET') {
    return json({ code: 0, data: user })
  }

  if (path === '/api/books' && request.method === 'GET') {
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'LIST_BOOKS',
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return listBooks(env, url)
  }

  if (path === '/api/books/isbn-resolve' && request.method === 'GET') {
    const isbn = url.searchParams.get('isbn') || ''
    return resolveIsbn(env, isbn)
  }

  if (path === '/api/books/catalog' && request.method === 'POST') {
    if (user.role !== 'ROLE_SUPER_ADMIN' && user.role !== 'ROLE_LIBRARIAN') {
      return json({ code: 403, message: '仅馆员可编目入库' }, 403)
    }
    const body = (await request.json()) as {
      isbn: string
      book_title?: string
      author?: string
      publisher?: string
      publish_year?: string
      clc_category?: string
      price_cny?: number
      total_copies?: number
      location_shelf?: string
    }
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'CATALOG_BOOK',
      target_isbn: body.isbn,
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return catalogBook(env, body)
  }

  if (path === '/api/circulations' && request.method === 'GET') {
    return listCirculations(env, url)
  }

  if (path === '/api/circulations/borrow' && request.method === 'POST') {
    if (user.role === 'ROLE_DECISION_MAKER') {
      return json({ code: 403, message: '决策角色不可执行借还操作' }, 403)
    }
    const body = (await request.json()) as { isbn: string; student_staff_id: string }
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'BORROW_BOOK',
      target_isbn: body.isbn,
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return borrowBook(env, body, user)
  }

  if (path === '/api/circulations/return' && request.method === 'POST') {
    if (user.role === 'ROLE_DECISION_MAKER') {
      return json({ code: 403, message: '决策角色不可执行借还操作' }, 403)
    }
    const body = (await request.json()) as { borrow_no?: string; isbn?: string }
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'RETURN_BOOK',
      target_isbn: body.isbn,
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return returnBook(env, body, user)
  }

  if (path === '/api/recommendations' && request.method === 'GET') {
    return listRecommendations(env)
  }

  if (path === '/api/recommendations' && request.method === 'POST') {
    const body = (await request.json()) as {
      book_title: string
      author: string
      isbn?: string
      recommend_reason: string
      target_major: string
    }
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'CREATE_RECOMMENDATION',
      target_isbn: body.isbn,
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return createRecommendation(env, body, user)
  }

  if (path === '/api/dashboard/stats' && request.method === 'GET') {
    return dashboardStats(env)
  }

  if (path === '/api/system/configs' && request.method === 'GET') {
    return listConfigs(env)
  }

  if (path === '/api/system/configs' && request.method === 'POST') {
    if (user.role !== 'ROLE_SUPER_ADMIN') {
      return json({ code: 403, message: '仅超管可修改系统配置' }, 403)
    }
    const body = (await request.json()) as { key: string; value: string }
    await writeAudit(env, {
      user_id: user.id,
      username: user.username,
      action_name: 'UPDATE_FEATURE_FLAG',
      ip_address: ip,
      request_uri: path,
      status_code: 200,
    })
    return updateConfig(env, body.key, body.value)
  }

  if (path === '/api/system/audit-logs' && request.method === 'GET') {
    if (user.role !== 'ROLE_SUPER_ADMIN') {
      return json({ code: 403, message: '仅超管可查看审计日志' }, 403)
    }
    try {
      const { results } = await env.Allworld.prepare(
        'SELECT * FROM gybook_audit_logs ORDER BY created_at DESC LIMIT 100',
      ).all()
      return json({ code: 0, data: results || [] })
    } catch {
      return json({ code: 0, data: [], fallback: true })
    }
  }

  return json({ code: 404, message: 'API Not Found' }, 404)
}
