-- 广元市利州中等专业学校图书及相关管理系统 (N5108012026000133)
-- Cloudflare D1 · 表前缀 gybook_ 多租户隔离

-- 1. 用户与中专师生读者信息表 (Users & Readers)
CREATE TABLE IF NOT EXISTS gybook_users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    department_major TEXT NOT NULL,
    class_name TEXT,
    student_staff_id TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK(role IN ('ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_TEACHER_STUDENT', 'ROLE_DECISION_MAKER')),
    phone TEXT,
    credit_score INTEGER DEFAULT 100,
    borrow_limit INTEGER DEFAULT 5,
    status INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. 系统全局配置与 Feature Flags (System Configs)
CREATE TABLE IF NOT EXISTS gybook_system_configs (
    config_key TEXT PRIMARY KEY,
    config_value TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. 图书文献目录主表 (Book Catalog)
CREATE TABLE IF NOT EXISTS gybook_items (
    id TEXT PRIMARY KEY,
    isbn TEXT NOT NULL UNIQUE,
    book_title TEXT NOT NULL,
    author TEXT NOT NULL,
    publisher TEXT NOT NULL,
    publish_year TEXT NOT NULL,
    clc_category TEXT NOT NULL,
    call_number TEXT NOT NULL UNIQUE,
    price_cny REAL NOT NULL,
    total_copies INTEGER DEFAULT 1,
    available_copies INTEGER DEFAULT 1,
    location_shelf TEXT NOT NULL,
    cover_image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. 借阅流通与归还流水表 (Circulation Records)
CREATE TABLE IF NOT EXISTS gybook_circulations (
    id TEXT PRIMARY KEY,
    borrow_no TEXT NOT NULL UNIQUE,
    book_id TEXT NOT NULL,
    book_title TEXT NOT NULL,
    isbn TEXT NOT NULL,
    reader_id TEXT NOT NULL,
    reader_name TEXT NOT NULL,
    student_staff_id TEXT NOT NULL,
    borrow_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    renew_count INTEGER DEFAULT 0,
    overdue_days INTEGER DEFAULT 0,
    circulation_status TEXT DEFAULT 'BORROWED' CHECK(circulation_status IN ('BORROWED', 'RETURNED', 'OVERDUE', 'LOST_COMPENSATED')),
    fine_amount_cny REAL DEFAULT 0.0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(book_id) REFERENCES gybook_items(id),
    FOREIGN KEY(reader_id) REFERENCES gybook_users(id)
);

-- 5. 专业群新书荐购表 (Book Recommendations)
CREATE TABLE IF NOT EXISTS gybook_recommendations (
    id TEXT PRIMARY KEY,
    rec_no TEXT NOT NULL UNIQUE,
    book_title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT,
    recommend_reason TEXT NOT NULL,
    target_major TEXT NOT NULL,
    proposer_id TEXT NOT NULL,
    proposer_name TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'APPROVED_PURCHASE', 'REJECTED')),
    audit_comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(proposer_id) REFERENCES gybook_users(id)
);

-- 6. 信创安全与图书数据操作审计日志表 (Security Audit Logs)
CREATE TABLE IF NOT EXISTS gybook_audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    action_name TEXT NOT NULL,
    target_isbn TEXT,
    ip_address TEXT,
    request_uri TEXT,
    status_code INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- 种子数据初始化 (Seed Data)
-- ==============================================================================

INSERT OR REPLACE INTO gybook_users (id, username, password_hash, full_name, department_major, class_name, student_staff_id, role, phone, credit_score) VALUES
('u-01', 'admin', 'e10adc3949ba59abbe56e057f20f883e', '系统管理员', '图书馆直属组', '馆务管理', 'LZ-LIB-001', 'ROLE_SUPER_ADMIN', '13706409988', 100),
('u-02', 'librarian', 'e10adc3949ba59abbe56e057f20f883e', '商馆员', '图书馆采编流通组', '借还前台', 'LZ-LIB-008', 'ROLE_LIBRARIAN', '0839-3307878', 100),
('u-03', 'reader', 'e10adc3949ba59abbe56e057f20f883e', '张明华', '智能制造系(数控技术)', '2024级数控01班', '202408180021', 'ROLE_TEACHER_STUDENT', '13880991122', 98),
('u-04', 'leader', 'e10adc3949ba59abbe56e057f20f883e', '分管校长', '校领导班子', '教学管理', 'LZ-LEAD-001', 'ROLE_DECISION_MAKER', '0839-3273732', 100);

INSERT OR REPLACE INTO gybook_system_configs (config_key, config_value, category, description) VALUES
('FEATURE_AUTO_ISBN_SCRAPER', 'true', 'FEATURE_FLAG', '是否开启输入 ISBN 自动联机检索图书书名/作者/中图分类号'),
('FEATURE_SM4_STUDENT_MASKING', 'true', 'SECURITY', '是否启用中专学生身份证号、手机号及借阅记录国密 SM4 动态脱敏'),
('MAX_BORROW_DAYS', '30', 'POLICY', '常规读者单本图书最长允许借阅天数 (天)');

INSERT OR REPLACE INTO gybook_items (id, isbn, book_title, author, publisher, publish_year, clc_category, call_number, price_cny, total_copies, available_copies, location_shelf) VALUES
('bk-01', '9787111688888', '《数控车削加工工艺与编程实训》', '陈志强', '机械工业出版社', '2025', 'TH164', 'TH164/2025-01', 48.0, 10, 8, '3楼A区02架1层'),
('bk-02', '9787040599999', '《幼儿教育心理学基础与实践》', '李美玲', '高等教育出版社', '2024', 'G610', 'G610/2024-03', 39.5, 15, 12, '2楼C区05架3层'),
('bk-03', '9787115566666', '《Python 工业数据处理与可视化》', '王晓东', '人民邮电出版社', '2026', 'TP312PY', 'TP312PY/2026-08', 59.0, 8, 6, '3楼B区01架2层');

INSERT OR REPLACE INTO gybook_circulations (id, borrow_no, book_id, book_title, isbn, reader_id, reader_name, student_staff_id, borrow_date, due_date, return_date, overdue_days, circulation_status) VALUES
('cir-01', 'CIR-20260818-001', 'bk-01', '《数控车削加工工艺与编程实训》', '9787111688888', 'u-03', '张明华', '202408180021', '2026-08-01', '2026-08-31', NULL, 0, 'BORROWED'),
('cir-02', 'CIR-20260818-002', 'bk-02', '《幼儿教育心理学基础与实践》', '9787040599999', 'u-03', '张明华', '202408180021', '2026-07-01', '2026-07-31', '2026-07-28', 0, 'RETURNED');

INSERT OR REPLACE INTO gybook_recommendations (id, rec_no, book_title, author, isbn, recommend_reason, target_major, proposer_id, proposer_name, status) VALUES
('rec-01', 'REC-20260818-001', '《工业机器人离线编程与仿真技术》', '刘海波', '9787111712345', '配合本学期机器人实训新工位教学亟需补充专业参考书', '智能制造系', 'u-03', '张明华', 'APPROVED_PURCHASE');
