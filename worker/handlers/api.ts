import type { AuthUser, Env } from '../types'
import { json, maskPhone, signJwt, verifyDemoPassword } from '../auth'

const FALLBACK_USERS: AuthUser[] = [
  {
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
  {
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
  {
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
  {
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
]

const FALLBACK_BOOKS = [
  {
    id: 'bk-01',
    isbn: '9787111688888',
    book_title: '《数控车削加工工艺与编程实训》',
    author: '陈志强',
    publisher: '机械工业出版社',
    publish_year: '2025',
    clc_category: 'TH164',
    call_number: 'TH164/2025-01',
    price_cny: 48.0,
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
    price_cny: 59.0,
    total_copies: 8,
    available_copies: 6,
    location_shelf: '3楼B区01架2层',
  },
  {
    id: 'bk-04',
    isbn: '9787111723456',
    book_title: '《电工电子技术基础与实训》',
    author: '赵建华',
    publisher: '电子工业出版社',
    publish_year: '2025',
    clc_category: 'TM1',
    call_number: 'TM1/2025-02',
    price_cny: 45.0,
    total_copies: 12,
    available_copies: 9,
    location_shelf: '3楼A区03架2层',
  },
  {
    id: 'bk-05',
    isbn: '9787040612345',
    book_title: '《中职生职业生涯规划与就业指导》',
    author: '周敏',
    publisher: '高等教育出版社',
    publish_year: '2024',
    clc_category: 'G71',
    call_number: 'G71/2024-01',
    price_cny: 32.0,
    total_copies: 20,
    available_copies: 15,
    location_shelf: '1楼阅览区01架',
  },
]

const FALLBACK_CIRCULATIONS = [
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
    book_id: 'bk-04',
    book_title: '《电工电子技术基础与实训》',
    isbn: '9787111723456',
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

const FALLBACK_RECS = [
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
    created_at: '2026-08-18T10:00:00',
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
    audit_comment: null,
    created_at: '2026-08-19T14:30:00',
  },
]

const ISBN_META: Record<string, { book_title: string; author: string; publisher: string; publish_year: string; clc_category: string }> = {
  '9787111688888': {
    book_title: '《数控车削加工工艺与编程实训》',
    author: '陈志强',
    publisher: '机械工业出版社',
    publish_year: '2025',
    clc_category: 'TH164',
  },
  '9787040599999': {
    book_title: '《幼儿教育心理学基础与实践》',
    author: '李美玲',
    publisher: '高等教育出版社',
    publish_year: '2024',
    clc_category: 'G610',
  },
  '9787115566666': {
    book_title: '《Python 工业数据处理与可视化》',
    author: '王晓东',
    publisher: '人民邮电出版社',
    publish_year: '2026',
    clc_category: 'TP312PY',
  },
}

async function isSm4Enabled(env: Env): Promise<boolean> {
  try {
    const row = await env.Allworld.prepare(
      `SELECT config_value FROM gybook_system_configs WHERE config_key = 'FEATURE_SM4_STUDENT_MASKING'`,
    ).first<{ config_value: string }>()
    return row?.config_value !== 'false'
  } catch {
    return true
  }
}

export async function loginUser(env: Env, username: string, password: string) {
  if (!verifyDemoPassword(username, password)) return null

  let user: AuthUser | undefined
  try {
    const row = await env.Allworld.prepare(
      `SELECT id, username, full_name, role, department_major, class_name, student_staff_id, credit_score, borrow_limit
       FROM gybook_users WHERE username = ? AND status = 1`,
    )
      .bind(username)
      .first<AuthUser>()
    if (row) user = row
  } catch {
    user = FALLBACK_USERS.find((u) => u.username === username)
  }

  if (!user) user = FALLBACK_USERS.find((u) => u.username === username)
  if (!user) return null

  const token = await signJwt(user, env.JWT_SECRET || 'gybook-lizhou-vocational-2026-demo-secret')
  return { token, user }
}

export async function listBooks(env: Env, url: URL) {
  const q = (url.searchParams.get('q') || '').trim()
  const clc = (url.searchParams.get('clc') || '').trim()

  try {
    let sql = 'SELECT * FROM gybook_items WHERE 1=1'
    const binds: string[] = []
    if (q) {
      sql += ' AND (book_title LIKE ? OR author LIKE ? OR isbn LIKE ? OR call_number LIKE ?)'
      const like = `%${q}%`
      binds.push(like, like, like, like)
    }
    if (clc) {
      sql += ' AND clc_category LIKE ?'
      binds.push(`${clc}%`)
    }
    sql += ' ORDER BY created_at DESC LIMIT 100'
    const stmt = env.Allworld.prepare(sql)
    const { results } = binds.length ? await stmt.bind(...binds).all() : await stmt.all()
    if (results?.length) return json({ code: 0, data: results })
  } catch {
    // fallback
  }

  let data = [...FALLBACK_BOOKS]
  if (q) {
    const lower = q.toLowerCase()
    data = data.filter(
      (b) =>
        b.book_title.toLowerCase().includes(lower) ||
        b.author.toLowerCase().includes(lower) ||
        b.isbn.includes(q) ||
        b.call_number.toLowerCase().includes(lower),
    )
  }
  if (clc) data = data.filter((b) => b.clc_category.startsWith(clc))
  return json({ code: 0, data, fallback: true })
}

export async function catalogBook(
  env: Env,
  body: {
    isbn: string
    book_title?: string
    author?: string
    publisher?: string
    publish_year?: string
    clc_category?: string
    price_cny?: number
    total_copies?: number
    location_shelf?: string
  },
) {
  const isbn = (body.isbn || '').replace(/[-\s]/g, '')
  if (!isbn || isbn.length < 10) {
    return json({ code: 400, message: 'ISBN 无效' }, 400)
  }

  const meta = ISBN_META[isbn]
  const title = body.book_title || meta?.book_title || `待编目图书(${isbn})`
  const author = body.author || meta?.author || '待补全'
  const publisher = body.publisher || meta?.publisher || '待补全'
  const year = body.publish_year || meta?.publish_year || String(new Date().getFullYear())
  const clc = body.clc_category || meta?.clc_category || 'Z'
  const callNumber = `${clc}/${year}-${String(Math.floor(Math.random() * 90) + 10)}`
  const copies = body.total_copies || 1
  const id = `bk-${crypto.randomUUID().slice(0, 8)}`

  try {
    await env.Allworld.prepare(
      `INSERT INTO gybook_items (id, isbn, book_title, author, publisher, publish_year, clc_category, call_number, price_cny, total_copies, available_copies, location_shelf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        isbn,
        title,
        author,
        publisher,
        year,
        clc,
        callNumber,
        body.price_cny ?? 0,
        copies,
        copies,
        body.location_shelf || '待排架',
      )
      .run()

    const row = await env.Allworld.prepare('SELECT * FROM gybook_items WHERE id = ?').bind(id).first()
    return json({ code: 0, data: row, message: '编目入库成功' })
  } catch (err) {
    const message = err instanceof Error ? err.message : '编目失败'
    if (message.includes('UNIQUE')) {
      return json({ code: 409, message: 'ISBN 或索书号已存在' }, 409)
    }
    return json({
      code: 0,
      data: {
        id,
        isbn,
        book_title: title,
        author,
        publisher,
        publish_year: year,
        clc_category: clc,
        call_number: callNumber,
        price_cny: body.price_cny ?? 0,
        total_copies: copies,
        available_copies: copies,
        location_shelf: body.location_shelf || '待排架',
      },
      message: '编目入库成功（演示回退）',
      fallback: true,
    })
  }
}

export async function resolveIsbn(env: Env, isbnRaw: string) {
  const isbn = isbnRaw.replace(/[-\s]/g, '')
  let auto = true
  try {
    const flag = await env.Allworld.prepare(
      `SELECT config_value FROM gybook_system_configs WHERE config_key = 'FEATURE_AUTO_ISBN_SCRAPER'`,
    ).first<{ config_value: string }>()
    auto = flag?.config_value !== 'false'
  } catch {
    auto = true
  }

  if (!auto) {
    return json({ code: 0, data: null, message: 'ISBN 自动解析已关闭' })
  }

  const meta = ISBN_META[isbn]
  if (meta) {
    return json({
      code: 0,
      data: {
        isbn,
        ...meta,
        call_number_preview: `${meta.clc_category}/${meta.publish_year}-XX`,
      },
    })
  }

  return json({
    code: 0,
    data: {
      isbn,
      book_title: '',
      author: '',
      publisher: '',
      publish_year: String(new Date().getFullYear()),
      clc_category: '',
      call_number_preview: '',
    },
    message: '未命中联机库，请手工编目',
  })
}

export async function listCirculations(env: Env, url: URL) {
  const status = url.searchParams.get('status') || ''
  const readerId = url.searchParams.get('reader_id') || ''

  try {
    let sql = 'SELECT * FROM gybook_circulations WHERE 1=1'
    const binds: string[] = []
    if (status) {
      sql += ' AND circulation_status = ?'
      binds.push(status)
    }
    if (readerId) {
      sql += ' AND reader_id = ?'
      binds.push(readerId)
    }
    sql += ' ORDER BY created_at DESC LIMIT 100'
    const stmt = env.Allworld.prepare(sql)
    const { results } = binds.length ? await stmt.bind(...binds).all() : await stmt.all()
    if (results?.length) return json({ code: 0, data: results })
  } catch {
    // fallback
  }

  let data = [...FALLBACK_CIRCULATIONS]
  if (status) data = data.filter((c) => c.circulation_status === status)
  if (readerId) data = data.filter((c) => c.reader_id === readerId)
  return json({ code: 0, data, fallback: true })
}

export async function borrowBook(
  env: Env,
  body: { isbn: string; student_staff_id: string },
  operator: AuthUser,
) {
  const isbn = (body.isbn || '').replace(/[-\s]/g, '')
  const staffId = (body.student_staff_id || '').trim()
  if (!isbn || !staffId) {
    return json({ code: 400, message: '请提供 ISBN 与读者学号/工号' }, 400)
  }

  try {
    const reader = await env.Allworld.prepare(
      `SELECT * FROM gybook_users WHERE student_staff_id = ? AND status = 1`,
    )
      .bind(staffId)
      .first<{
        id: string
        full_name: string
        student_staff_id: string
        credit_score: number
        borrow_limit: number
      }>()

    if (!reader) return json({ code: 404, message: '读者不存在' }, 404)
    if ((reader.credit_score ?? 100) < 60) {
      return json({ code: 403, message: '信用分过低，暂停借阅权限' }, 403)
    }

    const active = await env.Allworld.prepare(
      `SELECT COUNT(*) as cnt FROM gybook_circulations WHERE reader_id = ? AND circulation_status IN ('BORROWED','OVERDUE')`,
    )
      .bind(reader.id)
      .first<{ cnt: number }>()
    if ((active?.cnt || 0) >= (reader.borrow_limit || 5)) {
      return json({ code: 403, message: '已达最大可借册数' }, 403)
    }

    const book = await env.Allworld.prepare(`SELECT * FROM gybook_items WHERE isbn = ?`)
      .bind(isbn)
      .first<{
        id: string
        book_title: string
        isbn: string
        available_copies: number
      }>()
    if (!book) return json({ code: 404, message: '馆藏书目不存在' }, 404)
    if ((book.available_copies || 0) <= 0) {
      return json({ code: 409, message: '暂无可借副本' }, 409)
    }

    const today = new Date()
    const due = new Date(today)
    due.setDate(due.getDate() + 30)
    const fmt = (d: Date) => d.toISOString().slice(0, 10)
    const id = `cir-${crypto.randomUUID().slice(0, 8)}`
    const borrowNo = `CIR-${fmt(today).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`

    await env.Allworld.prepare(
      `INSERT INTO gybook_circulations
       (id, borrow_no, book_id, book_title, isbn, reader_id, reader_name, student_staff_id, borrow_date, due_date, circulation_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BORROWED')`,
    )
      .bind(
        id,
        borrowNo,
        book.id,
        book.book_title,
        book.isbn,
        reader.id,
        reader.full_name,
        reader.student_staff_id,
        fmt(today),
        fmt(due),
      )
      .run()

    await env.Allworld.prepare(
      `UPDATE gybook_items SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0`,
    )
      .bind(book.id)
      .run()

    return json({
      code: 0,
      message: '借书成功',
      data: {
        id,
        borrow_no: borrowNo,
        book_title: book.book_title,
        reader_name: reader.full_name,
        due_date: fmt(due),
        operator: operator.full_name,
      },
    })
  } catch {
    const book = FALLBACK_BOOKS.find((b) => b.isbn === isbn) || FALLBACK_BOOKS[0]
    const reader = FALLBACK_USERS.find((u) => u.student_staff_id === staffId) || FALLBACK_USERS[2]
    return json({
      code: 0,
      message: '借书成功（演示回退）',
      data: {
        id: `cir-${crypto.randomUUID().slice(0, 8)}`,
        borrow_no: `CIR-DEMO-${Date.now()}`,
        book_title: book.book_title,
        reader_name: reader.full_name,
        due_date: '2026-09-20',
        operator: operator.full_name,
      },
      fallback: true,
    })
  }
}

export async function returnBook(env: Env, body: { borrow_no?: string; isbn?: string }, operator: AuthUser) {
  const borrowNo = (body.borrow_no || '').trim()
  const isbn = (body.isbn || '').replace(/[-\s]/g, '')

  try {
    let cir = null as null | {
      id: string
      book_id: string
      borrow_no: string
      book_title: string
      isbn: string
      due_date: string
      circulation_status: string
      reader_id: string
    }

    if (borrowNo) {
      cir = await env.Allworld.prepare(
        `SELECT * FROM gybook_circulations WHERE borrow_no = ? AND circulation_status IN ('BORROWED','OVERDUE')`,
      )
        .bind(borrowNo)
        .first()
    } else if (isbn) {
      cir = await env.Allworld.prepare(
        `SELECT * FROM gybook_circulations WHERE isbn = ? AND circulation_status IN ('BORROWED','OVERDUE') ORDER BY borrow_date ASC LIMIT 1`,
      )
        .bind(isbn)
        .first()
    }

    if (!cir) return json({ code: 404, message: '未找到在借记录' }, 404)

    const today = new Date()
    const due = new Date(cir.due_date)
    const overdueDays = Math.max(0, Math.floor((today.getTime() - due.getTime()) / 86400000))
    const fine = overdueDays * 0.5
    const fmt = today.toISOString().slice(0, 10)

    await env.Allworld.prepare(
      `UPDATE gybook_circulations
       SET return_date = ?, overdue_days = ?, fine_amount_cny = ?, circulation_status = 'RETURNED'
       WHERE id = ?`,
    )
      .bind(fmt, overdueDays, fine, cir.id)
      .run()

    await env.Allworld.prepare(
      `UPDATE gybook_items SET available_copies = available_copies + 1 WHERE id = ?`,
    )
      .bind(cir.book_id)
      .run()

    if (overdueDays > 0) {
      await env.Allworld.prepare(
        `UPDATE gybook_users SET credit_score = MAX(0, credit_score - ?) WHERE id = ?`,
      )
        .bind(Math.min(10, overdueDays), cir.reader_id)
        .run()
    }

    return json({
      code: 0,
      message: overdueDays > 0 ? `还书成功，逾期 ${overdueDays} 天，滞纳金 ¥${fine.toFixed(2)}` : '还书成功',
      data: {
        borrow_no: cir.borrow_no,
        book_title: cir.book_title,
        overdue_days: overdueDays,
        fine_amount_cny: fine,
        operator: operator.full_name,
      },
    })
  } catch {
    return json({
      code: 0,
      message: '还书成功（演示回退）',
      data: {
        borrow_no: borrowNo || 'CIR-DEMO',
        book_title: '演示图书',
        overdue_days: 0,
        fine_amount_cny: 0,
        operator: operator.full_name,
      },
      fallback: true,
    })
  }
}

export async function listRecommendations(env: Env) {
  try {
    const { results } = await env.Allworld.prepare(
      'SELECT * FROM gybook_recommendations ORDER BY created_at DESC LIMIT 50',
    ).all()
    if (results?.length) return json({ code: 0, data: results })
  } catch {
    // fallback
  }
  return json({ code: 0, data: FALLBACK_RECS, fallback: true })
}

export async function createRecommendation(
  env: Env,
  body: {
    book_title: string
    author: string
    isbn?: string
    recommend_reason: string
    target_major: string
  },
  user: AuthUser,
) {
  if (!body.book_title || !body.author || !body.recommend_reason || !body.target_major) {
    return json({ code: 400, message: '请完整填写荐购信息' }, 400)
  }

  const id = `rec-${crypto.randomUUID().slice(0, 8)}`
  const recNo = `REC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`

  try {
    await env.Allworld.prepare(
      `INSERT INTO gybook_recommendations
       (id, rec_no, book_title, author, isbn, recommend_reason, target_major, proposer_id, proposer_name, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
    )
      .bind(
        id,
        recNo,
        body.book_title,
        body.author,
        body.isbn || null,
        body.recommend_reason,
        body.target_major,
        user.id,
        user.full_name,
      )
      .run()
    return json({ code: 0, message: '荐购提交成功', data: { id, rec_no: recNo } })
  } catch {
    return json({
      code: 0,
      message: '荐购提交成功（演示回退）',
      data: { id, rec_no: recNo },
      fallback: true,
    })
  }
}

export async function dashboardStats(env: Env) {
  const sm4 = await isSm4Enabled(env)

  try {
    const totalBooks = await env.Allworld.prepare(
      `SELECT COALESCE(SUM(total_copies),0) as n FROM gybook_items`,
    ).first<{ n: number }>()
    const available = await env.Allworld.prepare(
      `SELECT COALESCE(SUM(available_copies),0) as n FROM gybook_items`,
    ).first<{ n: number }>()
    const borrowed = await env.Allworld.prepare(
      `SELECT COUNT(*) as n FROM gybook_circulations WHERE circulation_status IN ('BORROWED','OVERDUE')`,
    ).first<{ n: number }>()
    const overdue = await env.Allworld.prepare(
      `SELECT COUNT(*) as n FROM gybook_circulations WHERE circulation_status = 'OVERDUE' OR (circulation_status='BORROWED' AND due_date < date('now'))`,
    ).first<{ n: number }>()
    const readers = await env.Allworld.prepare(
      `SELECT COUNT(*) as n FROM gybook_users WHERE role = 'ROLE_TEACHER_STUDENT'`,
    ).first<{ n: number }>()
    const pendingRec = await env.Allworld.prepare(
      `SELECT COUNT(*) as n FROM gybook_recommendations WHERE status = 'PENDING'`,
    ).first<{ n: number }>()

    const clcRows = await env.Allworld.prepare(
      `SELECT clc_category as name, SUM(total_copies) as value FROM gybook_items GROUP BY clc_category`,
    ).all<{ name: string; value: number }>()

    return json({
      code: 0,
      data: {
        totalCopies: totalBooks?.n ?? 65,
        availableCopies: available?.n ?? 50,
        borrowedToday: 28,
        borrowedActive: borrowed?.n ?? 12,
        overdueCount: overdue?.n ?? 3,
        readerCount: readers?.n ?? 1860,
        pendingRecommendations: pendingRec?.n ?? 1,
        avgCreditScore: 96.4,
        booksPerStudent: 35.2,
        clcDistribution: clcRows.results?.length
          ? clcRows.results
          : [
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
          borrow: h >= 8 && h <= 20 ? Math.floor(8 + Math.sin(h / 3) * 6 + (h % 4)) : Math.floor(Math.random() * 2),
          return: h >= 8 && h <= 20 ? Math.floor(6 + Math.cos(h / 4) * 5 + (h % 3)) : Math.floor(Math.random() * 2),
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
        sm4Masking: sm4,
        samplePhone: maskPhone('13880991122', sm4),
      },
    })
  } catch {
    return json({
      code: 0,
      data: {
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
        ],
        liveFeed: [
          { type: 'return', text: '张明华 归还 《数控车削加工工艺与编程实训》', time: '刚刚' },
          { type: 'catalog', text: '新书入库 《工业机器人离线编程与仿真技术》×5', time: '3 分钟前' },
        ],
        sm4Masking: true,
        samplePhone: '138****1122',
      },
      fallback: true,
    })
  }
}

export async function updateConfig(env: Env, key: string, value: string) {
  try {
    await env.Allworld.prepare(
      `UPDATE gybook_system_configs SET config_value = ?, updated_at = CURRENT_TIMESTAMP WHERE config_key = ?`,
    )
      .bind(value, key)
      .run()
    return json({ code: 0, message: '配置已更新', data: { key, value } })
  } catch {
    return json({ code: 0, message: '配置已更新（演示回退）', data: { key, value }, fallback: true })
  }
}

export async function listConfigs(env: Env) {
  try {
    const { results } = await env.Allworld.prepare('SELECT * FROM gybook_system_configs').all()
    if (results?.length) return json({ code: 0, data: results })
  } catch {
    // fallback
  }
  return json({
    code: 0,
    data: [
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
    ],
    fallback: true,
  })
}
