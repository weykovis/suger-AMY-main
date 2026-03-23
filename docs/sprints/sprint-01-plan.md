# 蓝诺 (GlucoEase) Sprint 1 详细计划

**Sprint 编号：** Sprint 1
**Sprint 名称：** 用户模块
**计划周期：** 2026-03-20 至 2026-04-03（2 周）
**Sprint 目标：** 完成用户注册登录和个人设置核心功能

---

## 1. Sprint 目标

**Sprint Goal：** 用户能够在移动端完成注册、登录，并设置个人基本信息

**成功标准：**
- ✅ 新用户能够通过手机号注册并收到验证码
- ✅ 用户能够通过验证码或密码登录
- ✅ 用户能够设置糖尿病类型、目标血糖范围、方言偏好
- ✅ JWT 认证机制正常工作，Token 有效期 7 天
- ✅ 前端页面适配中老年大字版（默认 18px 字体）

---

## 2. Sprint 1 故事清单

### 2.1 故事汇总

| 故事编号 | 故事名称 | Epic | 故事点 | 优先级 | 状态 |
|----------|----------|------|--------|--------|------|
| STORY-101 | 后端项目初始化 | EPIC-5 | 3 | P0 | 待开始 |
| STORY-102 | 用户数据模型 | EPIC-5 | 3 | P0 | 待开始 |
| STORY-103 | 发送验证码 API | EPIC-5 | 2 | P0 | 待开始 |
| STORY-104 | 验证码登录 API | EPIC-5 | 3 | P0 | 待开始 |
| STORY-105 | 密码登录 API | EPIC-5 | 3 | P0 | 待开始 |
| STORY-106 | JWT 认证中间件 | EPIC-5 | 5 | P0 | 待开始 |
| STORY-107 | 个人信息设置 API | EPIC-5 | 3 | P1 | 待开始 |
| STORY-108 | 前端登录页 | EPIC-5 | 5 | P0 | 待开始 |
| STORY-109 | 前端注册页 | EPIC-5 | 5 | P1 | 待开始 |
| STORY-110 | 前端个人设置页 | EPIC-5 | 5 | P1 | 待开始 |

**Sprint 1 总计：** 10 个故事，37 故事点

### 2.2 故事详情

#### STORY-101：后端项目初始化

**故事标题：** 作为技术团队，我需要后端项目初始化，以便后续功能开发

**故事点：** 3
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 技术团队需要搭建后端项目
When 执行项目初始化
Then 应该完成：
  - ✅ 创建 FastAPI 应用入口 (app/main.py)
  - ✅ 配置 Pydantic Settings 环境变量
  - ✅ 配置 SQLAlchemy 异步数据库连接
  - ✅ 配置 Redis 会话缓存
  - ✅ 配置 CORS 跨域
  - ✅ 创建 app/api、app/models、app/schemas、app/services 目录结构
  - ✅ 创建 requirements.txt 依赖文件
  - ✅ 创建 .env.example 环境变量示例
```

**技术要求：**
- Python 3.11+
- FastAPI 0.109+
- SQLAlchemy 2.0+ (async)
- PostgreSQL 15+
- Redis 7+

**依赖：** 无

---

#### STORY-102：用户数据模型

**故事标题：** 作为后端工程师，我需要创建用户数据模型，以便存储用户信息

**故事点：** 3
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 需要存储用户信息
When 设计用户数据模型
Then 应该包含：
  - ✅ id (BigInteger, PK, 自增)
  - ✅ phone (VARCHAR(20), UNIQUE, NOT NULL) - 登录账号
  - ✅ password_hash (VARCHAR(255), NOT NULL) - 加密密码
  - ✅ nickname (VARCHAR(50)) - 昵称
  - ✅ diabetes_type (ENUM: type1/type2/gestational/other, 默认 type2)
  - ✅ target_low (DECIMAL(4,1), 默认 3.9) - 目标血糖下限
  - ✅ target_high (DECIMAL(4,1), 默认 7.0) - 目标血糖上限
  - ✅ dialect (VARCHAR(20), 默认 mandarin) - 偏好语言
  - ✅ has_cgm (BOOLEAN, 默认 FALSE) - 是否有 CGM 设备
  - ✅ cgm_device (VARCHAR(50)) - CGM 设备型号
  - ✅ created_at (TIMESTAMP) - 创建时间
  - ✅ updated_at (TIMESTAMP) - 更新时间
  - ✅ 创建数据库索引 (phone)
```

**技术要求：**
- SQLAlchemy 2.0+ with async
- 使用 `alembic` 进行数据库迁移（MVP 阶段可用 `metadata.create_all()`）

**依赖：** STORY-101（后端项目初始化）必须先完成

---

#### STORY-103：发送验证码 API

**故事标题：** 作为用户，我希望能通过手机号接收验证码，以便完成注册/登录

**故事点：** 2
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 用户输入手机号
When 调用 POST /api/user/send-code
Then 系统应该：
  - ✅ 验证手机号格式（11位数字，以1开头）
  - ✅ 生成 6 位数字验证码
  - ✅ 将验证码存入 Redis，设置 5 分钟过期
  - ✅ 返回 {"success": true, "message": "验证码已发送"}
  - ✅ 控制频率：同一手机号 60 秒内只能发送一次
```

**API 设计：**
```yaml
POST /api/user/send-code
Request:
  Body:
    phone: string  # 11位手机号
Response:
  success: boolean
  message: string
```

**技术要求：**
- 验证码存入 Redis：`sms:code:{phone}`，TTL 300 秒
- 限流存入 Redis：`sms:rate:{phone}`，TTL 60 秒

**依赖：** STORY-101（后端项目初始化）必须先完成

---

#### STORY-104：验证码登录 API

**故事标题：** 作为用户，我希望能用手机号和验证码登录，以便快速进入应用

**故事点：** 3
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 用户输入手机号和验证码
When 调用 POST /api/user/login
Then 系统应该：
  - ✅ 验证手机号格式
  - ✅ 验证验证码是否正确（从 Redis 获取并比对）
  - ✅ 验证码正确后删除 Redis 中的验证码
  - ✅ 用户不存在时自动创建新用户（手机号注册）
  - ✅ 生成 JWT Token 返回给前端
  - ✅ 返回用户基本信息（不含密码）
```

**API 设计：**
```yaml
POST /api/user/login
Request:
  Body:
    phone: string
    code: string  # 6位验证码
Response:
  success: boolean
  data:
    token: string  # JWT Token
    user:
      id: number
      phone: string
      nickname: string | null
      diabetes_type: string
      target_low: number
      target_high: number
      dialect: string
```

**技术要求：**
- JWT Token 有效期：7 天
- Token 包含 payload：`{"user_id": xxx, "exp": timestamp}`

**依赖：** STORY-102（用户数据模型）、STORY-103（发送验证码 API）

---

#### STORY-105：密码登录 API

**故事标题：** 作为用户，我希望能用密码登录，以便在无法接收短信时也能登录

**故事点：** 3
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 用户输入手机号和密码
When 调用 POST /api/user/login-password
Then 系统应该：
  - ✅ 验证手机号格式
  - ✅ 根据手机号查找用户
  - ✅ 验证密码（bcrypt 哈希比对）
  - ✅ 密码正确生成 JWT Token
  - ✅ 密码错误返回 401 Unauthorized
  - ✅ 用户不存在返回 404 Not Found
```

**API 设计：**
```yaml
POST /api/user/login-password
Request:
  Body:
    phone: string
    password: string
Response:
  success: boolean
  data:
    token: string
    user: { ... }
Error Responses:
  401: {"success": false, "error": "密码错误"}
  404: {"success": false, "error": "用户不存在"}
```

**技术要求：**
- 使用 bcrypt 密码哈希（`passlib` 库）
- 密码最小长度：6 位

**依赖：** STORY-102（用户数据模型）、STORY-103（发送验证码 API）

---

#### STORY-106：JWT 认证中间件

**故事标题：** 作为后端工程师，我需要实现 JWT 认证中间件，以便保护需要认证的 API

**故事点：** 5
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 用户已登录获得 Token
When 调用需要认证的 API
Then 系统应该：
  - ✅ 从请求头 Authorization: Bearer {token} 提取 Token
  - ✅ 验证 Token 签名和有效期
  - ✅ Token 有效时将用户信息注入到 request state
  - ✅ Token 无效或过期时返回 401 Unauthorized
  - ✅ 提供 get_current_user 依赖函数供其他 API 使用
```

**技术实现：**
```python
# app/dependencies.py
async def get_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db)
) -> User:
    # 1. 从 header 提取 token
    # 2. 验证 token (jwt.decode)
    # 3. 从 db 加载用户
    # 4. 返回 User 对象
    # 5. 抛出 HTTPException(401) 如果失败
```

**技术要求：**
- 使用 `python-jose` 处理 JWT
- Token 过期验证
- 用户不存在验证

**依赖：** STORY-104 或 STORY-105（任一登录 API 先完成）

---

#### STORY-107：个人信息设置 API

**故事标题：** 作为用户，我希望能设置个人信息，以便获得更准确的健康管理建议

**故事点：** 3
**Epic：** EPIC-5 账户与权限
**优先级：** P1

**验收标准（AC）：**
```
Given 已登录用户
When 调用 PUT /api/user/profile
Then 系统应该：
  - ✅ 支持更新：nickname, diabetes_type, target_low, target_high, dialect
  - ✅ 验证 diabetes_type 只能是 type1/type2/gestational/other
  - ✅ 验证 target_low < target_high
  - ✅ 验证 dialect 只能是 mandarin/cantonese/sichuan
  - ✅ 返回更新后的用户信息
```

**API 设计：**
```yaml
PUT /api/user/profile
Headers:
  Authorization: Bearer {token}
Request:
  Body:
    nickname?: string
    diabetes_type?: "type1" | "type2" | "gestational" | "other"
    target_low?: number  # 例如 3.9
    target_high?: number  # 例如 7.0
    dialect?: "mandarin" | "cantonese" | "sichuan"
Response:
  success: boolean
  data:
    user: { ... }
```

**依赖：** STORY-106（JWT 认证中间件）

---

#### STORY-108：前端登录页

**故事标题：** 作为用户，我希望能看到简洁的登录页面，以便快速登录应用

**故事点：** 5
**Epic：** EPIC-5 账户与权限
**优先级：** P0

**验收标准（AC）：**
```
Given 用户打开应用
When 进入登录页面
Then 应该显示：
  - ✅ 蓝诺 Logo 和 slogan "您的糖尿病管理助手"
  - ✅ 手机号输入框（11位数字键盘）
  - ✅ 获取验证码按钮
  - ✅ 验证码输入框（6位）
  - ✅ 登录按钮
  - ✅ "密码登录"切换链接
  - ✅ 大字体模式（默认 18px）
```

**页面交互：**
```
1. 用户输入手机号 → 点击"获取验证码"
   → 显示倒计时 60 秒 → 按钮变为"重新获取"

2. 用户输入验证码 → 点击"登录"
   → 显示 loading → 登录成功跳转首页
   → 登录失败显示错误提示

3. 用户点击"密码登录" → 切换到密码登录表单
```

**技术要求：**
- uni-app + Vue3
- 使用 `uView UI` 或 Vant Weapp 组件库
- 调用后端 STORY-103、STORY-104 API
- 登录成功后存储 Token 到 localStorage/Pinia

**依赖：** STORY-103、STORY-104 后端 API 完成

---

#### STORY-109：前端注册页

**故事标题：** 作为新用户，我希望能设置密码，以便下次可以用密码登录

**故事点：** 5
**Epic：** EPIC-5 账户与权限
**优先级：** P1

**验收标准（AC）：**
```
Given 验证码登录成功的新用户
When 首次登录后进入注册页
Then 应该显示：
  - ✅ 引导用户设置密码
  - ✅ 密码输入框（6位以上）
  - ✅ 确认密码输入框
  - ✅ 密码强度提示（至少6位）
  - ✅ 确认/跳过按钮
```

**页面交互：**
```
1. 首次登录 → 检测无密码 → 弹出设置密码弹窗
2. 用户设置密码 → 确认密码 → 点击"完成"
   → 调用后端设置密码 API → 跳转首页

3. 用户点击"跳过"
   → 关闭弹窗 → 跳转首页（后续可在设置页补充）
```

**技术要求：**
- 调用 `PUT /api/user/password` 设置密码 API
- 密码加密传输（HTTPS）

**依赖：** STORY-105（密码登录 API）、STORY-108（前端登录页）

---

#### STORY-110：前端个人设置页

**故事标题：** 作为用户，我希望能设置个人信息，以便个性化我的健康管理体验

**故事点：** 5
**Epic：** EPIC-5 账户与权限
**优先级：** P1

**验收标准（AC）：**
```
Given 已登录用户
When 进入"我的"页面
Then 应该显示：
  - ✅ 用户头像区域（默认显示昵称首字）
  - ✅ 手机号（脱敏显示）
  - ✅ 糖尿病类型选择（单选：1型/2型/妊娠/其他）
  - ✅ 目标血糖范围设置（双滑块或两个输入框）
  - ✅ 语言偏好选择（普通话/粤语/四川话）
  - ✅ 保存按钮
  - ✅ 大字体模式
```

**页面交互：**
```
1. 用户进入设置页 → 加载当前用户信息 → 显示在表单中
2. 用户修改信息 → 点击"保存"
   → 调用 PUT /api/user/profile
   → 保存成功显示 toast "保存成功"
   → 保存失败显示错误信息
```

**依赖：** STORY-107（个人信息设置 API）、STORY-108（前端登录页基础组件）

---

## 3. Sprint 1 任务分解

### 3.1 后端任务

| 任务 | 故事 | 负责人 | 预计工时 | 依赖 |
|------|------|--------|----------|------|
| 搭建 FastAPI 项目结构 | STORY-101 | 后端 | 2h | - |
| 配置数据库和 Redis | STORY-101 | 后端 | 1h | - |
| 创建 User 模型 | STORY-102 | 后端 | 2h | STORY-101 |
| 实现发送验证码 API | STORY-103 | 后端 | 2h | STORY-101 |
| 实现验证码登录 API | STORY-104 | 后端 | 3h | STORY-102, 103 |
| 实现密码登录 API | STORY-105 | 后端 | 3h | STORY-102, 103 |
| 实现 JWT 认证中间件 | STORY-106 | 后端 | 3h | STORY-104 或 105 |
| 实现个人信息设置 API | STORY-107 | 后端 | 2h | STORY-106 |

**后端总计：** 18h（约 3 个工作日）

### 3.2 前端任务

| 任务 | 故事 | 负责人 | 预计工时 | 依赖 |
|------|------|--------|----------|------|
| 搭建 uni-app 项目 | STORY-108 | 前端 | 2h | - |
| 封装 API 请求工具 | STORY-108 | 前端 | 1h | 后端 API 设计 |
| 实现登录页 UI | STORY-108 | 前端 | 4h | API 封装 |
| 实现注册页 UI | STORY-109 | 前端 | 4h | STORY-108 |
| 实现个人设置页 UI | STORY-110 | 前端 | 4h | STORY-107 |

**前端总计：** 15h（约 2.5 个工作日）

### 3.3 并行开发安排

| 时间 | 后端 | 前端 |
|------|------|------|
| Day 1 | STORY-101 项目初始化 | - |
| Day 2 | STORY-102 模型、STORY-103 验证码 | 搭建项目、API 封装 |
| Day 3-4 | STORY-104 登录、STORY-105 密码登录 | 登录页开发（并行） |
| Day 5 | STORY-106 JWT 中间件 | 注册页开发（并行） |
| Day 6-7 | STORY-107 个人信息设置 | 个人设置页开发 |
| Day 8-10 | 联调测试、修复 bug | 联调测试、修复 bug |

---

## 4. Sprint 1 完成标准

### 4.1 功能完成

- [ ] 用户能通过手机号验证码注册登录
- [ ] 用户能通过密码登录
- [ ] 用户能设置个人信息
- [ ] 所有 API 都有适当的错误处理

### 4.2 代码质量

- [ ] 后端代码通过 `ruff` lint 检查
- [ ] 关键函数有类型注解
- [ ] API 响应时间 < 500ms
- [ ] 前端代码通过 ESLint 检查

### 4.3 测试覆盖

- [ ] 后端单元测试覆盖核心业务逻辑（发送验证码、登录）
- [ ] 手动测试覆盖主要用户流程

---

## 5. Sprint 1 风险

| 风险 | 影响 | 概率 | 缓解措施 |
|------|------|------|----------|
| 后端 API 设计变更 | 前端需要返工 | 中 | 提前对齐 API 接口文档 |
| 第三方服务（短信）不可用 | 无法完成登录测试 | 低 | MVP 阶段可 Mock 验证码 |
| 团队不熟悉 uni-app | 开发速度慢 | 中 | 预留更多缓冲时间 |

---

## 6. Sprint 1 评审

**Sprint Review 日期：** 2026-04-03
**参与者：** 产品经理、技术团队

**评审内容：**
1. 演示已完成的用户故事
2. 回顾 Sprint 过程中的问题
3. 收集反馈和建议

**Sprint Retrospective 日期：** 2026-04-03
**议题：**
1. 什么做得好？
2. 什么可以改进？
3. 下个 Sprint 如何改进？

---

**Sprint 1 状态：** ✅ 已规划
**规划日期：** 2026-03-20
**规划人：** AI 助手
