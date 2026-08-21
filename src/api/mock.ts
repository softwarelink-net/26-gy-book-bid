/**
 * Local demo mock when shared allworld Worker is serving another site's API.
 * Auto-enabled if /api/health is unreachable or returns non-ok.
 */
import type { BookItem, CirculationRecord, DashboardStats, Recommendation, Role, SystemConfig, UserInfo } from '@/types'

const DEMO_USERS: Record<string, { password: string; user: UserInfo }> = {
  admin: {
    password: 'Admin@2026',
    user: {
      id: 'u-01',
      username: 'admin',
      full_name: '系统管理员',
      role: 'ROLE_SUPER_ADMIN',
      department_major: '图书馆直属组',
      class_name: '馆务管理',
      student_staff_id: 'LZ-LIB-001',
      credit_score: 100,
      borrow_limit: 99,
    },
  },
  librarian: {
    password: 'Book@2026',
    user: {
      id: 'u-02',
      username: 'librarian',
      full_name: '商馆员',
      role: 'ROLE_LIBRARIAN',
      department_major: '图书馆采编流通组',
      class_name: '借还前台',
      student_staff_id: 'LZ-LIB-008',
      credit_score: 100,
      borrow_limit: 20,
    },
  },
  reader: {
    password: 'Read@2026',
    user: {
      id: 'u-03',
      username: 'reader',
      full_name: '张明华',
      role: 'ROLE_TEACHER_STUDENT',
      department_major: '智能制造系(数控技术)',
      class_name: '2024级数控01班',
      student_staff_id: '202408180021',
      credit_score: 98,
      borrow_limit: 5,
    },
  },
  leader: {
    password: 'Leader@2026',
    user: {
      id: 'u-04',
      username: 'leader',
      full_name: '分管校长',
      role: 'ROLE_DECISION_MAKER',
      department_major: '校领导班子',
      class_name: '教学管理',
      student_staff_id: 'LZ-LEAD-001',
      credit_score: 100,
      borrow_limit: 10,
    },
  },
}

let isbnAuto = true
let sm4Mask = true

const books: BookItem[] = [
  {
    id: 'bk-01',
    isbn: '9787111688888',
    book_title: '《数控车削加工工艺与编程实训》',
    author: '陈志强',
    publisher: '机械工业出版社',
    publish_year: '2025',
    clc_category: 'TH164',
    call_number: 'TH164/2025-01',
    price_cny: 48,
    total_copies: 10,
    available_copies: 8,
    location_shelf: '3楼A区02架1层',
  },
  {
    id: 'bk-02',
    isbn: '9787040599999',
    book_title: '《幼儿教育心理学基础与实践》',
    author: '李美玲',
    publisher: '高等教育出版社',
    publish_year: '2024',
    clc_category: 'G610',
    call_number: 'G610/2024-03',
    price_cny: 39.5,
    total_copies: 15,
    available_copies: 12,
    location_shelf: '2楼C区05架3层',
  },
  {
    id: 'bk-03',
    isbn: '9787115566666',
    book_title: '《Python 工业数据处理与可视化》',
    author: '王晓东',
    publisher: '人民邮电出版社',
    publish_year: '2026',
    clc_category: 'TP312PY',
    call_number: 'TP312PY/2026-08',
    price_cny: 59,
    total_copies: 8,
    available_copies: 6,
    location_shelf: '3楼B区01架2层',
  },
]

const circulations: CirculationRecord[] = [
  {
    id: 'cir-01',
    borrow_no: 'CIR-20260818-001',
    book_id: 'bk-01',
    book_title: '《数控车削加工工艺与编程实训》',
    isbn: '9787111688888',
    reader_id: 'u-03',
    reader_name: '张明华',
    student_staff_id: '202408180021',
    borrow_date: '2026-08-01',
    due_date: '2026-08-31',
    return_date: null,
    renew_count: 0,
    overdue_days: 0,
    circulation_status: 'BORROWED',
    fine_amount_cny: 0,
  },
  {
    id: 'cir-02',
    borrow_no: 'CIR-20260818-002',
    book_id: 'bk-02',
    book_title: '《幼儿教育心理学基础与实践》',
    isbn: '9787040599999',
    reader_id: 'u-03',
    reader_name: '张明华',
    student_staff_id: '202408180021',
    borrow_date: '2026-07-01',
    due_date: '2026-07-31',
    return_date: '2026-07-28',
    renew_count: 0,
    overdue_days: 0,
    circulation_status: 'RETURNED',
    fine_amount_cny: 0,
  },
  {
    id: 'cir-03',
    borrow_no: 'CIR-20260810-015',
    book_id: 'bk-03',
    book_title: '《Python 工业数据处理与可视化》',
    isbn: '9787115566666',
    reader_id: 'u-03',
    reader_name: '张明华',
    student_staff_id: '202408180021',
    borrow_date: '2026-07-15',
    due_date: '2026-08-14',
    return_date: null,
    renew_count: 0,
    overdue_days: 7,
    circulation_status: 'OVERDUE',
    fine_amount_cny: 3.5,
  },
]

const recommendations: Recommendation[] = [
  {
    id: 'rec-01',
    rec_no: 'REC-20260818-001',
    book_title: '《工业机器人离线编程与仿真技术》',
    author: '刘海波',
    isbn: '9787111712345',
    recommend_reason: '配合本学期机器人实训新工位教学亟需补充专业参考书',
    target_major: '智能制造系',
    proposer_id: 'u-03',
    proposer_name: '张明华',
    status: 'APPROVED_PURCHASE',
    audit_comment: '已列入2026秋学期采购清单',
  },
  {
    id: 'rec-02',
    rec_no: 'REC-20260819-002',
    book_title: '《幼儿园环境创设与游戏指导》',
    author: '陈晓燕',
    isbn: '9787040623456',
    recommend_reason: '学前教育专业实训课程急需配套教参',
    target_major: '学前教育系',
    proposer_id: 'u-03',
    proposer_name: '张明华',
    status: 'PENDING',
  },
]

let configs: SystemConfig[] = [
  {
    config_key: 'FEATURE_AUTO_ISBN_SCRAPER',
    config_value: 'true',
    category: 'FEATURE_FLAG',
    description: '是否开启输入 ISBN 自动联机检索图书书名/作者/中图分类号',
  },
  {
    config_key: 'FEATURE_SM4_STUDENT_MASKING',
    config_value: 'true',
    category: 'SECURITY',
    description: '是否启用中专学生身份证号、手机号及借阅记录国密 SM4 动态脱敏',
  },
  {
    config_key: 'MAX_BORROW_DAYS',
    config_value: '30',
    category: 'POLICY',
    description: '常规读者单本图书最长允许借阅天数 (天)',
  },
]

function ok<T>(data: T, message = 'ok') {
  return { code: 0, data, message, fallback: true }
}

function fail(message: string, status = 400) {
  const err = new Error(message) as Error & { status: number; code: number }
  err.status = status
  err.code = status
  throw err
}

function dashboard(): DashboardStats {
  return {
    totalCopies: 65,
    availableCopies: 50,
    borrowedToday: 28,
    borrowedActive: 12,
    overdueCount: 3,
    readerCount: 1860,
    pendingRecommendations: 2,
    avgCreditScore: 96.4,
    booksPerStudent: 35.2,
    clcDistribution: [
      { name: 'TH 机械', value: 18 },
      { name: 'G 教育', value: 22 },
      { name: 'TP 计算机', value: 15 },
      { name: 'TM 电工', value: 12 },
      { name: '其他', value: 8 },
    ],
    majorBorrowHeat: [
      { name: '智能制造', value: 86 },
      { name: '电子信息', value: 72 },
      { name: '学前教育', value: 91 },
      { name: '汽车维修', value: 58 },
      { name: '财经商贸', value: 45 },
    ],
    hourlyThroughput: Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}:00`,
      borrow: h >= 8 && h <= 20 ? 5 + (h % 7) : 1,
      return: h >= 8 && h <= 20 ? 4 + (h % 5) : 0,
    })),
    creditRadar: [
      { name: '按时归还', value: 92 },
      { name: '爱护图书', value: 88 },
      { name: '荐购参与', value: 76 },
      { name: '书评互动', value: 70 },
      { name: '阅读广度', value: 81 },
    ],
    topBorrowed: [
      { title: '数控车削加工工艺与编程实训', count: 126 },
      { title: '幼儿教育心理学基础与实践', count: 118 },
      { title: 'Python 工业数据处理与可视化', count: 97 },
      { title: '电工电子技术基础与实训', count: 89 },
      { title: '中职生职业生涯规划与就业指导', count: 76 },
      { title: '工业机器人基础', count: 71 },
      { title: '汽车发动机检修', count: 65 },
      { title: '会计基础实训', count: 58 },
      { title: '幼儿园环境创设', count: 54 },
      { title: '焊接工艺学', count: 49 },
    ],
    liveFeed: [
      { type: 'return', text: '张明华 归还 《数控车削加工工艺与编程实训》', time: '刚刚' },
      { type: 'catalog', text: '新书入库 《工业机器人离线编程与仿真技术》×5', time: '3 分钟前' },
      { type: 'borrow', text: '李同学 借出 《幼儿教育心理学基础与实践》', time: '8 分钟前' },
      { type: 'overdue', text: '催还：电工电子技术基础与实训（逾期 7 天）', time: '15 分钟前' },
    ],
    sm4Masking: sm4Mask,
    samplePhone: sm4Mask ? '138****1122' : '13880991122',
  }
}

export function mockHandle(path: string, method: string, body?: unknown, token?: string | null) {
  const url = new URL(path, 'https://mock.local')
  const p = url.pathname

  if (p === '/api/health' && method === 'GET') {
    return ok({ service: '26-gy-book-bid', status: 'mock' })
  }

  if (p === '/api/auth/login' && method === 'POST') {
    const { username, password } = (body || {}) as { username?: string; password?: string }
    const demo = username ? DEMO_USERS[username] : undefined
    if (!demo || demo.password !== password) fail('账号或密码错误', 401)
    const authed = demo!
    return ok({ token: `mock.${authed.user.username}.${Date.now()}`, user: authed.user }, '登录成功')
  }

  const needAuth = !['/api/health'].includes(p)
  if (needAuth && p !== '/api/auth/login') {
    if (!token) fail('未登录或令牌失效', 401)
  }

  if (p === '/api/auth/me' && method === 'GET') {
    const username = token?.startsWith('mock.') ? token.split('.')[1] : 'admin'
    const user = DEMO_USERS[username || 'admin']?.user
    return ok(user)
  }

  if (p === '/api/books' && method === 'GET') {
    const q = (url.searchParams.get('q') || '').toLowerCase()
    const clc = url.searchParams.get('clc') || ''
    let data = [...books]
    if (q) {
      data = data.filter(
        (b) =>
          b.book_title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.includes(q) ||
          b.call_number.toLowerCase().includes(q),
      )
    }
    if (clc) data = data.filter((b) => b.clc_category.startsWith(clc))
    return ok(data)
  }

  if (p === '/api/books/isbn-resolve' && method === 'GET') {
    if (!isbnAuto) return ok(null, 'ISBN 自动解析已关闭')
    const isbn = (url.searchParams.get('isbn') || '').replace(/[-\s]/g, '')
    const hit = books.find((b) => b.isbn === isbn)
    if (hit) {
      return ok({
        isbn,
        book_title: hit.book_title,
        author: hit.author,
        publisher: hit.publisher,
        publish_year: hit.publish_year,
        clc_category: hit.clc_category,
        call_number_preview: `${hit.clc_category}/${hit.publish_year}-XX`,
      })
    }
    return ok({
      isbn,
      book_title: '',
      author: '',
      publisher: '',
      publish_year: '2026',
      clc_category: '',
      call_number_preview: '',
    }, '未命中联机库，请手工编目')
  }

  if (p === '/api/books/catalog' && method === 'POST') {
    const b = body as Partial<BookItem>
    const item: BookItem = {
      id: `bk-${Date.now()}`,
      isbn: b.isbn || '',
      book_title: b.book_title || '待编目图书',
      author: b.author || '待补全',
      publisher: b.publisher || '待补全',
      publish_year: b.publish_year || '2026',
      clc_category: b.clc_category || 'Z',
      call_number: `${b.clc_category || 'Z'}/${b.publish_year || '2026'}-${String(Math.floor(Math.random() * 90) + 10)}`,
      price_cny: b.price_cny || 0,
      total_copies: b.total_copies || 1,
      available_copies: b.total_copies || 1,
      location_shelf: b.location_shelf || '待排架',
    }
    books.unshift(item)
    return ok(item, '编目入库成功（演示）')
  }

  if (p === '/api/circulations' && method === 'GET') {
    let data = [...circulations]
    const status = url.searchParams.get('status')
    const readerId = url.searchParams.get('reader_id')
    if (status) data = data.filter((c) => c.circulation_status === status)
    if (readerId) data = data.filter((c) => c.reader_id === readerId)
    return ok(data)
  }

  if (p === '/api/circulations/borrow' && method === 'POST') {
    const { isbn, student_staff_id } = body as { isbn: string; student_staff_id: string }
    const book = books.find((b) => b.isbn === isbn) || books[0]
    const reader = Object.values(DEMO_USERS).find((u) => u.user.student_staff_id === student_staff_id)?.user
    const borrowNo = `CIR-MOCK-${Date.now()}`
    circulations.unshift({
      id: `cir-${Date.now()}`,
      borrow_no: borrowNo,
      book_id: book.id,
      book_title: book.book_title,
      isbn: book.isbn,
      reader_id: reader?.id || 'u-03',
      reader_name: reader?.full_name || '张明华',
      student_staff_id: student_staff_id || '202408180021',
      borrow_date: '2026-08-21',
      due_date: '2026-09-20',
      return_date: null,
      renew_count: 0,
      overdue_days: 0,
      circulation_status: 'BORROWED',
      fine_amount_cny: 0,
    })
    return ok({ borrow_no: borrowNo, book_title: book.book_title, reader_name: reader?.full_name, due_date: '2026-09-20' }, '借书成功（演示）')
  }

  if (p === '/api/circulations/return' && method === 'POST') {
    const { borrow_no, isbn } = body as { borrow_no?: string; isbn?: string }
    const cir = circulations.find(
      (c) =>
        (borrow_no && c.borrow_no === borrow_no) ||
        (isbn && c.isbn === isbn && (c.circulation_status === 'BORROWED' || c.circulation_status === 'OVERDUE')),
    )
    if (cir) {
      cir.circulation_status = 'RETURNED'
      cir.return_date = '2026-08-21'
    }
    return ok(
      {
        borrow_no: cir?.borrow_no || borrow_no,
        book_title: cir?.book_title || '演示图书',
        overdue_days: cir?.overdue_days || 0,
        fine_amount_cny: cir?.fine_amount_cny || 0,
      },
      '还书成功（演示）',
    )
  }

  if (p === '/api/recommendations' && method === 'GET') return ok(recommendations)

  if (p === '/api/recommendations' && method === 'POST') {
    const b = body as Omit<Recommendation, 'id' | 'rec_no' | 'status' | 'proposer_id' | 'proposer_name'>
    const rec: Recommendation = {
      id: `rec-${Date.now()}`,
      rec_no: `REC-MOCK-${Date.now()}`,
      book_title: b.book_title,
      author: b.author,
      isbn: b.isbn,
      recommend_reason: b.recommend_reason,
      target_major: b.target_major,
      proposer_id: 'u-03',
      proposer_name: '张明华',
      status: 'PENDING',
    }
    recommendations.unshift(rec)
    return ok({ id: rec.id, rec_no: rec.rec_no }, '荐购提交成功（演示）')
  }

  if (p === '/api/dashboard/stats' && method === 'GET') return ok(dashboard())

  if (p === '/api/system/configs' && method === 'GET') return ok(configs)

  if (p === '/api/system/configs' && method === 'POST') {
    const { key, value } = body as { key: string; value: string }
    configs = configs.map((c) => (c.config_key === key ? { ...c, config_value: value } : c))
    if (key === 'FEATURE_AUTO_ISBN_SCRAPER') isbnAuto = value === 'true'
    if (key === 'FEATURE_SM4_STUDENT_MASKING') sm4Mask = value === 'true'
    return ok({ key, value }, '配置已更新（演示）')
  }

  if (p === '/api/system/audit-logs' && method === 'GET') {
    return ok([
      {
        id: 'aud-1',
        username: 'admin',
        action_name: 'LOGIN_SUCCESS',
        ip_address: '127.0.0.1',
        request_uri: '/api/auth/login',
        status_code: 200,
        created_at: '2026-08-21T10:00:00',
      },
      {
        id: 'aud-2',
        username: 'librarian',
        action_name: 'CATALOG_BOOK',
        target_isbn: '9787111688888',
        ip_address: '127.0.0.1',
        request_uri: '/api/books/catalog',
        status_code: 200,
        created_at: '2026-08-21T10:05:00',
      },
    ])
  }

  return null
}

export type { Role }
