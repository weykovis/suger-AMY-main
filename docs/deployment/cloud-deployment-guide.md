# 蓝诺 (GlucoEase) 云端部署指南

**文档版本：** v1.0
**创建日期：** 2026-03-23
**用途：** 指导将后端部署到云端，使小程序可以正式运营

---

## 免费云服务组合

| 服务 | 平台 | 免费额度 | 用途 |
|------|------|----------|------|
| 后端 API | Railway | 500小时/月 | 部署 FastAPI |
| 数据库 | Supabase | 500MB | PostgreSQL |
| Redis | Upstash | 10K命令/天 | 缓存 |

---

## 第一步：注册账号

### 1.1 Railway 注册
1. 访问 [railway.app](https://railway.app)
2. 点击 **Sign Up** → 使用 **GitHub 登录**
3. 完成基础信息填写

### 1.2 Supabase 注册
1. 访问 [supabase.com](https://supabase.com)
2. 点击 **Start your project** → 使用 **GitHub 登录**
3. 完成账号创建

### 1.3 Upstash 注册
1. 访问 [upstash.com](https://upstash.com)
2. 点击 **Sign Up** → 使用 **GitHub 登录**
3. 完成账号创建

---

## 第二步：创建 Supabase 数据库

### 2.1 创建项目
1. 登录 Supabase
2. 点击 **New Project**
3. 填写信息：
   - Organization: 选择你的账号
   - Name: `glucoease-db`
   - Database Password: 设置一个强密码（**必须记住！**）
   - Region: 选择 `Northeast Asia (Tokyo)` 或 `Southeast Asia (Singapore)`
4. 点击 **Create new project**
5. 等待约 2 分钟创建完成

### 2.2 获取连接信息
1. 进入项目 → **Settings** → **Database**
2. 找到 **Connection string** 部分
3. 选择 **URI** 标签
4. 复制连接字符串，格式如下：
   ```
   postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

### 2.3 执行建表 SQL
1. 在 Supabase 控制台点击 **SQL Editor**
2. 点击 **New query**
3. 打开项目中的 `supabase-init.sql` 文件，复制全部内容
4. 粘贴到 SQL Editor 中
5. 点击 **Run** 执行

---

## 第三步：创建 Upstash Redis

### 3.1 创建数据库
1. 登录 Upstash
2. 点击 **Create Database**
3. 填写信息：
   - Name: `glucoease-redis`
   - Region: `Northeast Asia: Tokyo` 或 `Singapore`
   - Persistence: `Global`（多区域可用）
4. 点击 **Create**

### 3.2 获取连接信息
1. 创建完成后，进入数据库详情页
2. 点击 **REST API** 标签
3. 找到并复制：
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

---

## 第四步：部署后端到 Railway

### 4.1 准备代码
1. 确保后端代码已推送到 GitHub 仓库
2. Railway 会从 GitHub 自动拉取代

### 4.2 创建 Railway 项目
1. 登录 Railway
2. 点击 **New Project** → **Deploy from GitHub repo**
3. 选择你的 GitHub 仓库
4. Railway 会自动检测到 Python 项目

### 4.3 配置环境变量
1. 进入 Railway 项目 → **Variables**
2. 点击 **New Variable**，添加以下变量：

```
APP_NAME=GlucoEase
APP_VERSION=1.0.0
DEBUG=false

# DATABASE_URL - 来自 Supabase
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres

# REDIS_URL - 来自 Upstash
REDIS_URL=redis://default:[PASSWORD]@[UPSTASH_REDIS_HOST]:6379

# JWT
SECRET_KEY=生成一个随机字符串
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# DeepSeek API
DEEPSEEK_API_KEY=sk-08d02c486cff4702891d885371f60b1b
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat

# 火山引擎
VOLCANO_APP_ID=1220981662
VOLCANO_ACCESS_TOKEN=piO8zsirUI4ARDezxCsnNmBFtenGLFGF
```

### 4.4 等待部署
1. Railway 会自动构建和部署
2. 在 **Deployments** 页面查看状态
3. 部署成功后，点击 **生成域名** 按钮获取 URL
4. 格式：`https://glucoease-backend.up.railway.app`

---

## 第五步：修改前端 API 地址

### 5.1 修改 request.js
打开 `src/utils/request.js`，修改 `BASE_URL`：

```javascript
// 开发环境
// const BASE_URL = 'http://localhost:8000'

// 生产环境（Railway）
const BASE_URL = 'https://你的Railway域名.up.railway.app'
```

### 5.2 配置域名白名单
1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入 **开发管理** → **开发设置**
3. 在 **request 合法域名** 中添加：
   - `https://你的Railway域名.up.railway.app`

---

## 第六步：重新编译小程序

```bash
cd glucoease-frontend
npm run build:mp-weixin
```

编译产物位置：`dist/build/mp-weixin`

---

## 第七步：发布小程序

### 7.1 导入项目
1. 打开微信开发者工具
2. 导入 `dist/build/mp-weixin` 目录
3. 填入 AppID

### 7.2 检查并上传
1. 检查控制台无报错
2. 点击 **上传**
3. 填写版本号和备注

### 7.3 提交审核
1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入 **管理** → **版本管理**
3. 找到刚上传的版本，点击 **提交审核**

---

## 验证部署成功

部署完成后，访问以下地址验证：

```
https://你的Railway域名.up.railway.app/api/health
```

应返回：
```json
{"status":"ok"}
```

---

## 费用说明

| 服务 | 免费额度 | 超出后费用 |
|------|----------|-----------|
| Railway | 500小时/月 | $5/100小时 |
| Supabase | 500MB | $25/GB |
| Upstash | 10K命令/天 | $10/100K |

**对于 MVP 阶段（用户 < 1000），免费额度完全够用！**

---

## 故障排除

### Railway 部署失败
- 检查 GitHub 仓库是否公开
- 检查 requirements.txt 是否存在
- 查看 Railway 部署日志

### 数据库连接失败
- 检查 DATABASE_URL 是否正确
- 检查 Supabase 是否允许匿名连接

### Redis 连接失败
- 检查 REDIS_URL 格式
- 检查 Upstash 是否启用 public 访问
