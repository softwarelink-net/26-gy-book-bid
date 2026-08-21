export type Role =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_LIBRARIAN'
  | 'ROLE_TEACHER_STUDENT'
  | 'ROLE_DECISION_MAKER'

export const ROLE_LABELS: Record<Role, string> = {
  ROLE_SUPER_ADMIN: '图书馆长超管',
  ROLE_LIBRARIAN: '图书采编馆员',
  ROLE_TEACHER_STUDENT: '师生读者',
  ROLE_DECISION_MAKER: '决策研判领导',
}

export interface UserInfo {
  id: string
  username: string
  full_name: string
  role: Role
  department_major: string
  class_name?: string
  student_staff_id: string
  credit_score?: number
  borrow_limit?: number
  phone?: string
}

export interface BookItem {
  id: string
  isbn: string
  book_title: string
  author: string
  publisher: string
  publish_year: string
  clc_category: string
  call_number: string
  price_cny: number
  total_copies: number
  available_copies: number
  location_shelf: string
  cover_image_url?: string
}

export interface CirculationRecord {
  id: string
  borrow_no: string
  book_id: string
  book_title: string
  isbn: string
  reader_id: string
  reader_name: string
  student_staff_id: string
  borrow_date: string
  due_date: string
  return_date?: string | null
  renew_count: number
  overdue_days: number
  circulation_status: 'BORROWED' | 'RETURNED' | 'OVERDUE' | 'LOST_COMPENSATED'
  fine_amount_cny: number
}

export interface Recommendation {
  id: string
  rec_no: string
  book_title: string
  author: string
  isbn?: string
  recommend_reason: string
  target_major: string
  proposer_id: string
  proposer_name: string
  status: 'PENDING' | 'APPROVED_PURCHASE' | 'REJECTED'
  audit_comment?: string | null
  created_at?: string
}

export interface SystemConfig {
  config_key: string
  config_value: string
  category: string
  description?: string
}

export interface DashboardStats {
  totalCopies: number
  availableCopies: number
  borrowedToday: number
  borrowedActive: number
  overdueCount: number
  readerCount: number
  pendingRecommendations: number
  avgCreditScore: number
  booksPerStudent: number
  clcDistribution: { name: string; value: number }[]
  majorBorrowHeat: { name: string; value: number }[]
  hourlyThroughput: { hour: string; borrow: number; return: number }[]
  creditRadar: { name: string; value: number }[]
  topBorrowed: { title: string; count: number }[]
  liveFeed: { type: string; text: string; time: string }[]
  sm4Masking: boolean
  samplePhone: string
}
