# 广元市利州中等专业学校图书及相关管理系统采购项目 (N5108012026000133)

> 部署域名 (Host): [https://26-gy-book-bid.softwarelink.net/](https://26-gy-book-bid.softwarelink.net/)  
> 项目仓库 (Repo): [https://github.com/softwarelink-net/26-gy-book-bid](https://github.com/softwarelink-net/26-gy-book-bid)

![控制台预览](docs/assets/dashboard-preview.png)

---

## 部署与运行说明

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0
- Cloudflare Wrangler CLI >= 3.0.0

### 安装依赖
```bash
npm install
```

### 本地运行
```bash
# 启动前端本地开发服务器
npm run dev

# 启动本地 Cloudflare Worker 模拟环境
npx wrangler dev
```

### 演示账号一览
| 账号名称 | 登录账号 | 默认密码 | 角色权限 |
| :--- | :--- | :--- | :--- |
| 图书馆长 | `admin` | `Admin@2026` | `ROLE_SUPER_ADMIN` (平台超级管理员) |
| 采编馆员 | `librarian` | `Book@2026`  | `ROLE_LIBRARIAN` (图书采编馆员) |
| 中专读者 | `reader` | `Read@2026`  | `ROLE_TEACHER_STUDENT` (师生读者) |
| 决策领导 | `leader` | `Leader@2026` | `ROLE_DECISION_MAKER` (决策研判领导) |

### 生产构建与部署到 Cloudflare
```bash
# 1. 前端生产构建打包
npm run build

# 2. 部署共享 Cloudflare Worker (allworld)
npm run deploy:worker

# 3. 同步前端静态构建产物至 R2 存储桶 (路径严格隔离，绝不影响其他共享站点)
npm run upload:r2
```

### 常用脚本一览
- `npm run dev`: 本地启动 Vite 开发服务
- `npm run build`: 前端生产构建并输出到 dist 目录
- `npm run lint`: 检查与修复 TypeScript / Vue 代码格式
- `npm run db:migrate`: 执行 Cloudflare D1 数据库结构迁移
- `npm run db:seed`: 注入广元利州中专图书业务演示种子数据

### 目录结构
```text
26-gy-book-bid/
├── docs/
│   └── assets/
│       └── dashboard-preview.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   └── GlobalStickyBanner.vue
│   │   └── layout/
│   ├── layouts/
│   │   ├── AuthLayout.vue
│   │   └── MainLayout.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   ├── views/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── catalog/
│   │   ├── circulation/
│   │   ├── recommendation/
│   │   └── system/
│   ├── App.vue
│   └── main.ts
├── worker/
│   ├── index.ts
│   ├── router.ts
│   └── handlers/
├── schema.sql
├── wrangler.toml
├── package.json
└── README.md
```

---

## 招标公告全文

### 1. 标题
广元市利州中等专业学校图书及相关管理系统采购项目招标公告

### 2. 项目发包方
广元市利州中等专业学校

### 3. 项目编号
N5108012026000133

### 4. 项目发布时间
2026-08-18 11:26

### 5. 关键词
广元利州中专, 图书采购, 图书馆管理系统, 出版物经营许可, N5108012026000133, 四川政府采购, 智慧校园

### 6. 摘要
广元市利州中等专业学校公开招标图书及相关管理系统采购项目，预算金额与最高限价为551,500.00元，采购代理机构为四川亿扬招投标代理有限公司。供应商须具备有效的《中华人民共和国出版物经营许可证》，工期为自合同签订之日起60日历天，投标文件提交截止时间为2026年9月8日09:30。

### 7. 技术要点
- **ISBN 与中国图书馆分类法（中图法）智能自动编目**：支持元数据快速解析、索书号生成与条码标签打印。
- **图书借还流通与阶梯式逾期信用管理**：扫码秒级借还流转、到期自动提醒与损毁赔偿闭环。
- **中职特色专业群荐购与阅读榜单**：集成机械、电工、学前教育等特色专业选书向导与读者互动。
- **信创国密脱敏与极简 Serverless 架构**：师生隐私国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。

### 8. 技术创新性
- **中职院校书香阅读数字孪生看板**：多维度宏观呈现各专业班级借阅活跃度、藏书利用率与生均图书达标指数。
- **共享 Worker 独立隔离架构**：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。

---

## 免责声明

1. **数据来源与合规性**：本系统展示的所有招标信息、项目背景及采购需求均来源于公开招投标平台（如中国招标投标公共服务平台、中国建设银行龙集采平台等）。系统仅用于技术方案演示、架构原型验证与演示搭建，不涉及任何商业非法抓取或数据篡改。
2. **技术实现路径**：本系统前端基于 Vue 3 + Tailwind CSS 构建，后端基于 Cloudflare Workers 极简无服务器架构，数据存储采用 Cloudflare D1 关系型数据库，完整符合分布式高可用与银企对接安全标准。
3. **保密承诺**：开发团队严格遵守保密义务，系统内示例数据均经过伪化脱敏处理（Anonymized），不包含真实患者医疗健康信息（PHI）或建行敏感金融交易数据。
4. **知识产权与巧合声明**：本系统中涉及的商标、机构名称（中国建设银行、川北医学院附属医院等）归各自合法持有人所有。演示代码与系统架构若与实际投产系统存在相似之处，纯属技术通用设计之巧合。
5. **免责条款**：本演示系统不具备实际金融扣款功能，不承担因非授权使用、不可抗力或第三方平台接口变更所导致的任何法律责任与经济损失。
