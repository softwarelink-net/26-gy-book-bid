export interface Env {
  Allworld: D1Database
  ASSETS?: Fetcher
  STORAGE?: R2Bucket
  SITES?: R2Bucket
  JWT_SECRET: string
  SITE_SLUG?: string
  PROJECT_SLUG?: string
  REPO_NAME?: string
  DEPLOYMENT_HOST?: string
  HOST_DOMAIN?: string
  ROOT_DOMAIN?: string
  SITE_HOST?: string
}

export type Role =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_LIBRARIAN'
  | 'ROLE_TEACHER_STUDENT'
  | 'ROLE_DECISION_MAKER'

export interface AuthUser {
  id: string
  username: string
  full_name: string
  role: Role
  department_major: string
  class_name?: string
  student_staff_id: string
  credit_score?: number
  borrow_limit?: number
}

export interface JwtPayload extends AuthUser {
  exp: number
  iat: number
}
