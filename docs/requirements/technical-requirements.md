# 蓝诺 (GlucoEase) 技术需求文档

**文档版本：** v1.0
**创建日期：** 2026-03-20
**产品阶段：** MVP（M1）
**目标读者：** 开发团队、测试团队

---

## 1. 系统架构需求

### 1.1 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         客户端层                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   微信小程序  │  │   iOS App   │  │ Android App  │           │
│  │   (uni-app)  │  │   (uni-app)  │  │   (uni-app)  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API 网关层                               │
│                     （Spring Cloud Gateway）                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   用户服务    │  │   AI 服务    │  │   数据服务    │           │
│  │   /api/user  │  │   /api/ai   │  │   /api/data  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   MySQL     │      │    Redis     │      │   Milvus    │
│  (用户数据)  │      │   (缓存)     │      │  (向量库)   │
└──────────────┘      └──────────────┘      └──────────────┘
                              │
                              ▼
                ┌─────────────────────────┐
                │      AI 能力层          │
                ├─────────────────────────┤
                │  • DeepSeek-V3 API     │
                │  • 火山引擎 ASR/TTS     │
                │  • RAG 知识库检索       │
                └─────────────────────────┘
```

### 1.2 技术栈要求

| 层级 | 技术选型 | 版本要求 | 备注 |
|------|----------|----------|------|
| 前端框架 | Vue3 | ^3.4 | 组合式 API |
| 前端构建 | Vite | ^5.0 | 快速构建 |
| 移动端 | uni-app | ^3.0 | 一套代码多端 |
| UI 组件库 | Element Plus | ^2.5 | 中老年大字版适配 |
| 后端框架 | FastAPI | ^0.109 | Python 异步 |
| 数据库 | PostgreSQL | ^15 | JSON 支持 |
| 缓存 | Redis | ^7.0 | 会话缓存 |
| 向量数据库 | Milvus | ^2.3 | RAG 向量检索 |
| LLM | DeepSeek-V3 | - | API 调用 |
| 语音 | 火山引擎 | - | ASR + TTS |

---

## 2. 功能模块需求

### 2.1 模块划分

| 模块 | 功能范围 | 优先级 | 依赖 |
|------|----------|--------|------|
| **用户模块** | 注册、登录、认证、个人信息 | P0 | 无 |
| **对话模块** | 意图识别、实体提取、对话管理 | P0 | 用户模块、LLM |
| **血糖模块** | 血糖记录、查询、曲线 | P0 | 用户模块 |
| **饮食模块** | 饮食记录、营养查询、GI 知识库 | P0 | 对话模块 |
| **语音模块** | 语音识别、语音合成 | P1 | 火山引擎 API |
| **知识库模块** | RAG 检索、建议生成 | P0 | 对话模块 |

### 2.2 API 接口清单

#### 2.2.1 用户模块

| 接口 | 方法 | 路径 | 描述 |
|------|------|------|------|
| 发送验证码 | POST | /api/user/send-code | 发送手机验证码 |
| 验证码登录 | POST | /api/user/login | 验证码登录 |
| 密码登录 | POST | /api/user/login-password | 密码登录 |
| 获取用户信息 | GET | /api/user/profile | 获取个人信息 |
| 更新用户信息 | PUT | /api/user/profile | 更新个人信息 |
| 设置目标血糖 | PUT | /api/user/target-range | 设置目标血糖范围 |

#### 2.2.2 对话模块

| 接口 | 方法 | 路径 | 描述 |
|------|------|------|------|
| 发送对话消息 | POST | /api/ai/chat | 发送消息并获取 AI 回复 |
| 语音识别 | POST | /api/ai/asr | 语音转文字 |
| 语音合成 | POST | /api/ai/tts | 文字转语音 |
| 获取对话历史 | GET | /api/ai/history | 获取会话历史 |

#### 2.2.3 血糖模块

| 接口 | 方法 | 路径 | 描述 |
|------|------|------|------|
| 记录血糖 | POST | /api/blood-sugar | 记录血糖值 |
| 查询血糖记录 | GET | /api/blood-sugar | 查询血糖历史 |
| 获取血糖统计 | GET | /api/blood-sugar/stats | 获取血糖统计数据 |
| 获取血糖曲线 | GET | /api/blood-sugar/trend | 获取血糖趋势数据 |

#### 2.2.4 饮食模块

| 接口 | 方法 | 路径 | 描述 |
|------|------|------|------|
| 记录饮食 | POST | /api/meal | 记录饮食 |
| 查询饮食记录 | GET | /api/meal | 查询饮食历史 |
| 查询食物营养 | GET | /api/food/nutrition | 查询食物营养信息 |
| 查询食物 GI | GET | /api/food/gi | 查询食物 GI 值 |

---

## 3. 数据库设计

### 3.1 ER 图概览

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │       │blood_sugars │       │   meals     │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │──┐    │ id (PK)     │       │ id (PK)     │
│ phone       │  │    │ user_id (FK)│──┐    │ user_id(FK) │──┐
│ password    │  │    │ value       │  │    │ foods       │  │
│ nickname    │  │    │ record_type │  │    │ carbs       │  │
│ diabetes_   │  │    │ recorded_at │  │    │ recorded_at │  │
│   type      │  │    │ created_at │  │    │ created_at  │  │
│ target_     │  │    └─────────────┘  │    └─────────────┘  │
│   range     │  │                     │                     │
│ dialect     │  │    ┌─────────────┐  │    ┌─────────────┐  │
│ created_at  │  │    │ meal_foods  │  │    │  food_lib  │
└─────────────┘  │    ├─────────────┤  │    ├─────────────┤
       │         │    │ id (PK)     │  │    │ id (PK)     │
       │         │    │ meal_id(FK) │──┘    │ name        │
       │         │    │ food_name   │       │ gi          │
       │         │    │ amount      │       │ carbs_per_  │
       │         │    │ carbs       │       │   100g      │
       │         │    └─────────────┘       │ category    │
       │         │                          │ created_at  │
       │         │                          └─────────────┘
       │         │
       │    ┌─────────────┐
       │    │ dialogues   │
       │    ├─────────────┤
       └───►│ id (PK)     │
            │ user_id (FK)│
            │ role        │
            │ content     │
            │ intent      │
            │ entities    │
            │ created_at  │
            └─────────────┘
```

### 3.2 表结构设计

#### 3.2.1 用户表 (users)

```sql
CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(20) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    nickname        VARCHAR(50),
    diabetes_type   VARCHAR(20) CHECK (diabetes_type IN ('type1', 'type2', 'gestational', 'other')),
    target_low      DECIMAL(4,1) DEFAULT 3.9,
    target_high     DECIMAL(4,1) DEFAULT 7.0,
    dialect         VARCHAR(20) DEFAULT 'mandarin',
    has_cgm         BOOLEAN DEFAULT FALSE,
    cgm_device      VARCHAR(50),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_phone ON users(phone);
```

#### 3.2.2 血糖记录表 (blood_sugars)

```sql
CREATE TABLE blood_sugars (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id) ON DELETE CASCADE,
    value           DECIMAL(4,1) NOT NULL,
    unit            VARCHAR(10) DEFAULT 'mmol/L',
    record_type     VARCHAR(20) CHECK (record_type IN ('fasting', 'breakfast_after', 'lunch_after', 'dinner_after', 'bedtime', 'other')),
    recorded_at     TIMESTAMP NOT NULL,
    source          VARCHAR(20) DEFAULT 'manual' CHECK (source IN ('manual', 'cgm', 'voice')),
    meal_id        BIGINT REFERENCES meals(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blood_sugars_user_time ON blood_sugars(user_id, recorded_at DESC);
CREATE INDEX idx_blood_sugars_meal ON blood_sugars(meal_id);
```

#### 3.2.3 饮食记录表 (meals)

```sql
CREATE TABLE meals (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id) ON DELETE CASCADE,
    meal_type       VARCHAR(20) CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    recorded_at     TIMESTAMP NOT NULL,
    note            TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_meals_user_time ON meals(user_id, recorded_at DESC);
```

#### 3.2.4 餐食食品表 (meal_foods)

```sql
CREATE TABLE meal_foods (
    id              BIGSERIAL PRIMARY KEY,
    meal_id         BIGINT REFERENCES meals(id) ON DELETE CASCADE,
    food_name       VARCHAR(100) NOT NULL,
    amount          DECIMAL(6,2) NOT NULL,
    amount_unit     VARCHAR(20) DEFAULT 'g',
    carbs           DECIMAL(6,2),
    calories        DECIMAL(8,2),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 3.2.5 食物库表 (food_lib)

```sql
CREATE TABLE food_lib (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    name_pinyin     VARCHAR(200),
    name_cantonese  VARCHAR(200),
    category        VARCHAR(50),
    gi              DECIMAL(4,1),
    gl              DECIMAL(4,1),
    carbs_per_100g  DECIMAL(6,2),
    calories_per_100g DECIMAL(8,2),
    serving_size    DECIMAL(6,2),
    serving_unit    VARCHAR(20) DEFAULT 'g',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_food_lib_name ON food_lib(name);
CREATE INDEX idx_food_lib_category ON food_lib(category);
CREATE INDEX idx_food_lib_gi ON food_lib(gi);
```

#### 3.2.6 对话记录表 (dialogues)

```sql
CREATE TABLE dialogues (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(10) CHECK (role IN ('user', 'assistant')),
    content         TEXT NOT NULL,
    intent          VARCHAR(50),
    entities        JSONB,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dialogues_user ON dialogues(user_id, created_at DESC);
```

---

## 4. AI 模块需求

### 4.1 意图识别

#### 意图分类定义

```python
INTENT_CLASSES = {
    "record_blood_sugar": "记录血糖值",
    "record_meal": "记录饮食",
    "query_blood_sugar": "查询血糖",
    "query_meal": "查询饮食",
    "query_nutrition": "查询营养",
    "predict_effect": "预测影响",
    "emotional_support": "情感支持",
    "healthAdvice": "健康建议",
    "greeting": "问候",
    "other": "其他"
}
```

#### 实体提取定义

```python
ENTITY_TYPES = {
    "blood_sugar_value": "血糖值",
    "blood_sugar_unit": "血糖单位",
    "food_name": "食物名称",
    "food_amount": "食物份量",
    "time_reference": "时间参照",
    "meal_type": "餐次类型",
    "emotion": "情绪"
}
```

### 4.2 RAG 知识库

#### 知识库数据源

| 数据类型 | 来源 | 格式 | 更新频率 |
|----------|------|------|----------|
| 食物 GI 表 | IDF、中国食物成分表 | CSV | 季度 |
| 膳食指南 | 中华医学会 | Markdown | 年度 |
| 控糖建议 | 医学文献 | Markdown | 月度 |

#### 向量检索配置

```python
RAG_CONFIG = {
    "vector_dim": 1536,
    "top_k": 5,
    "score_threshold": 0.7,
    "max_tokens": 2000
}
```

### 4.3 对话 Prompt 模板

```python
SYSTEM_PROMPT = """你是一位温暖的糖尿病管理助手"蓝诺"，用{user_dialect}与用户交流。

你的职责：
1. 帮助用户记录血糖和饮食
2. 回答用户关于食物营养的问题
3. 提供个性化的控糖建议
4. 在用户情绪低落时给予支持和鼓励

交流原则：
1. 像朋友一样关心，不像医生那样严肃
2. 鼓励正向行为，不批评
3. 回答简洁，使用口语化表达
4. 对方言词汇保持敏感（如"面条"和"面"）

用户信息：
- 糖尿病类型：{diabetes_type}
- 目标血糖范围：{target_low} - {target_high} mmol/L
- 偏好语言：{dialect}

当前对话：
{conversation_history}

用户输入：{user_input}

请给出温暖、简洁、有帮助的回复。"""
```

---

## 5. 非功能性需求

### 5.1 性能需求

| 指标 | 目标值 | 说明 |
|------|--------|------|
| API 响应时间 | < 500ms | P95 |
| 语音识别延迟 | < 1s | |
| LLM 生成时间 | < 2s | P95 |
| 页面加载时间 | < 3s | 首屏 |
| 并发用户数 | 1,000 | MVP 目标 |
| 系统可用性 | > 99.5% | 月度 |

### 5.2 安全需求

| 需求 | 说明 |
|------|------|
| 传输加密 | HTTPS/TLS 1.3 |
| 密码存储 | bcrypt 哈希 |
| JWT 有效期 | 7 天（自动续期） |
| 敏感数据 | 端到端加密存储 |
| 权限控制 | RBAC |
| 审计日志 | 关键操作记录 |

### 5.3 兼容性需求

| 类型 | 要求 |
|------|------|
| 微信小程序 | 支持 |
| iOS | iOS 12+ |
| Android | Android 8.0+ |
| 浏览器 | Chrome 90+, Safari 14+, Firefox 90+ |

### 5.4 可访问性需求

| 需求 | 说明 |
|------|------|
| 字体大小 | 支持大字体模式（默认 18px，最小 16px） |
| 对比度 | WCAG AA 标准 |
| 语音交互 | 支持全程语音操作 |
| 方言支持 | 普通话、粤语、四川话 |

---

## 6. 第三方服务集成

### 6.1 DeepSeek API

```python
DEEPSEEK_CONFIG = {
    "model": "deepseek-v3",
    "api_key": os.getenv("DEEPSEEK_API_KEY"),
    "base_url": "https://api.deepseek.com/v1",
    "max_tokens": 1000,
    "temperature": 0.7
}
```

### 6.2 火山引擎 API

```python
VOLCANO_CONFIG = {
    # 语音识别
    "asr": {
        "app_id": os.getenv("VOLCANO_ASR_APP_ID"),
        "access_token": os.getenv("VOLCANO_ACCESS_TOKEN"),
        "cluster": "volcano_asr"
    },
    # 语音合成
    "tts": {
        "app_id": os.getenv("VOLCANO_TTS_APP_ID"),
        "access_token": os.getenv("VOLCANO_ACCESS_TOKEN"),
        "cluster": "volcano_tts"
    }
}
```

---

## 7. 项目结构

```
glucoease/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py           # 配置管理
│   │   ├── database.py         # 数据库连接
│   │   ├── dependencies.py     # 依赖注入
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── user.py         # 用户接口
│   │   │   ├── blood_sugar.py  # 血糖接口
│   │   │   ├── meal.py         # 饮食接口
│   │   │   └── ai.py           # AI 接口
│   │   ├── models/             # SQLAlchemy 模型
│   │   ├── schemas/            # Pydantic 模型
│   │   ├── services/          # 业务逻辑
│   │   │   ├── ai_service.py   # AI 服务
│   │   │   ├── rag_service.py  # RAG 服务
│   │   │   └── voice_service.py # 语音服务
│   │   └── utils/              # 工具函数
│   ├── tests/
│   ├── scripts/
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── App.vue
│   │   ├── main.js
│   │   ├── api/                # API 调用
│   │   ├── components/         # 组件
│   │   ├── pages/              # 页面
│   │   ├── stores/             # Pinia 状态
│   │   ├── styles/             # 样式
│   │   └── utils/              # 工具
│   ├── uni.scss
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── product-brief/
│   ├── research/
│   ├── user-stories/
│   └── requirements/
└── README.md
```

---

**文档状态：** 完成
**下一步：** 创建项目 PRD 汇总文档
