# 蓝诺 (GlucoEase) 技术实现方案

**文档版本：** v1.0
**创建日期：** 2026-03-20
**文档类型：** Technical Implementation Plan
**目标读者：** 开发团队、技术负责人

---

## 0. 外部服务配置要求

> ⚠️ **重要**：以下外部服务需要用户自行申请并提供配置信息，系统不会使用降级/Mock模式。

### 0.1 DeepSeek AI 服务（必需）

| 配置项 | 说明 | 获取方式 |
|--------|------|----------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 | 访问 [DeepSeek 开放平台](https://platform.deepseek.com/) 注册并创建 API Key |
| `DEEPSEEK_BASE_URL` | API 基础地址 | 默认：`https://api.deepseek.com/v1` |
| `DEEPSEEK_MODEL` | 模型名称 | 默认：`deepseek-v3` |

**申请步骤**：
1. 访问 https://platform.deepseek.com/
2. 注册账号并完成实名认证
3. 创建 API Key
4. 充值余额（按 token 计费）

### 0.2 火山引擎语音服务（必需）

| 配置项 | 说明 | 获取方式 |
|--------|------|----------|
| `VOLCANO_APP_ID` | 火山引擎应用 ID | 火山引擎控制台创建语音应用 |
| `VOLCANO_ACCESS_TOKEN` | 访问令牌 | 应用详情页获取 |

**申请步骤**：
1. 访问 [火山引擎控制台](https://console.volcengine.com/)
2. 开通「语音技术」服务
3. 创建应用，选择 ASR（语音识别）和 TTS（语音合成）
4. 获取 App ID 和 Access Token

**支持的语言**：
- 普通话
- 粤语
- 四川话

### 0.3 数据库服务（必需）

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `DATABASE_URL` | PostgreSQL 连接地址 | `postgresql+asyncpg://postgres:password@localhost:5432/glucoease` |
| `REDIS_URL` | Redis 连接地址 | `redis://localhost:6379/0` |

**要求**：
- PostgreSQL 14+ （支持异步驱动 asyncpg）
- Redis 6.0+ （用于验证码缓存和会话管理）

### 0.4 后端 .env 配置模板

```env
# 应用配置
APP_NAME=GlucoEase
APP_VERSION=1.0.0
DEBUG=false

# 数据库配置（需要用户提供）
DATABASE_URL=postgresql+asyncpg://postgres:your_password@localhost:5432/glucoease
REDIS_URL=redis://localhost:6379/0

# JWT 配置
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# DeepSeek AI 服务（需要用户提供）
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-v3

# 火山引擎语音服务（需要用户提供）
VOLCANO_APP_ID=your-volcano-app-id
VOLCANO_ACCESS_TOKEN=your-volcano-access-token
```

### 0.5 前端配置

| 配置项 | 说明 | 位置 |
|--------|------|------|
| `BASE_URL` | 后端 API 地址 | `src/utils/request.js` |

---

## 1. 项目初始化

### 1.1 后端项目初始化

```bash
# 创建项目目录
mkdir -p glucoease-backend
cd glucoease-backend

# 创建虚拟环境
python -m venv venv

# Windows 激活
venv\Scripts\activate

# 安装核心依赖
pip install fastapi==0.109.0
pip install uvicorn==0.27.0
pip install sqlalchemy==2.0.25
pip install asyncpg==0.29.0
pip install redis==5.0.1
pip install pydantic==2.5.3
pip install python-jose==3.3.0
pip install passlib==1.7.4
pip install bcrypt==4.1.2
pip install python-multipart==0.0.6
pip install httpx==0.26.0
pip install deepseek==0.0.1
pip install volcano-sdk==1.0.0

# 开发依赖
pip install pytest==7.4.4
pip install pytest-asyncio==0.23.3
pip install black==24.1.1
pip install ruff==0.1.13
```

### 1.2 前端项目初始化

```bash
# 使用 uni-app 官方工具创建项目
npx degit dcloudio/uni-preset-vue#vite glucoease-frontend

cd glucoease-frontend

# 安装依赖
npm install

# 安装额外依赖
npm install pinia==2.1.7
npm install element-plus==2.5.6
npm install @element-plus/icons-vue==2.5.1
npm install echarts==5.5.0
npm install dayjs==1.11.10
npm install uni-ui==1.5.2

# 安装开发依赖
npm install -D @vue/tsconfig==0.5.1
npm install -D @types/node==20.11.5
```

---

## 2. 后端架构实现

### 2.1 项目结构

```
glucoease-backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 应用入口
│   ├── config.py           # 配置管理
│   ├── database.py         # 数据库连接
│   ├── dependencies.py     # 依赖注入
│   ├── api/
│   │   ├── __init__.py
│   │   ├── user.py         # 用户接口
│   │   ├── blood_sugar.py  # 血糖接口
│   │   ├── meal.py         # 饮食接口
│   │   └── ai.py           # AI 接口
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py         # 用户模型
│   │   ├── blood_sugar.py  # 血糖模型
│   │   └── meal.py         # 饮食模型
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py         # 用户 Pydantic 模型
│   │   ├── blood_sugar.py  # 血糖 Pydantic 模型
│   │   ├── meal.py         # 饮食 Pydantic 模型
│   │   └── ai.py           # AI Pydantic 模型
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py  # 认证服务
│   │   ├── ai_service.py   # AI 服务
│   │   ├── rag_service.py  # RAG 服务
│   │   └── voice_service.py # 语音服务
│   └── utils/
│       ├── __init__.py
│       ├── security.py      # 安全工具
│       └── time_utils.py    # 时间工具
├── tests/
├── scripts/
│   └── init_db.sql         # 数据库初始化脚本
├── requirements.txt
└── README.md
```

### 2.2 配置文件 (config.py)

```python
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional

class Settings(BaseSettings):
    # 应用配置
    APP_NAME: str = "GlucoEase"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # 数据库配置
    DATABASE_URL: str = "postgresql+asyncpg://user:pass@localhost:5432/glucoease"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # JWT 配置
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 天
    
    # DeepSeek API 配置
    DEEPSEEK_API_KEY: str
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com/v1"
    DEEPSEEK_MODEL: str = "deepseek-v3"
    
    # 火山引擎配置
    VOLCANO_APP_ID: str
    VOLCANO_ACCESS_TOKEN: str
    VOLCANO_ASR_CLUSTER: str = "volcano_asr"
    VOLCANO_TTS_CLUSTER: str = "volcano_tts"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings() -> Settings:
    return Settings()
```

### 2.3 数据库连接 (database.py)

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import get_settings

settings = get_settings()

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
```

### 2.4 AI 服务实现 (services/ai_service.py)

```python
from typing import List, Optional, Dict, Any
from app.schemas.ai import AIRequest, AIResponse, Intent, Entity
from app.services.rag_service import RAGService
import httpx
import json
from app.config import get_settings

settings = get_settings()

class AIService:
    def __init__(self):
        self.rag_service = RAGService()
        self.api_key = settings.DEEPSEEK_API_KEY
        self.base_url = settings.DEEPSEEK_BASE_URL
        self.model = settings.DEEPSEEK_MODEL
    
    async def chat(
        self,
        user_id: int,
        message: str,
        dialect: str = "mandarin",
        diabetes_type: str = "type2",
        target_low: float = 3.9,
        target_high: float = 7.0,
        conversation_history: Optional[List[Dict]] = None
    ) -> AIResponse:
        """处理用户对话请求"""
        
        # 1. 意图识别
        intent = await self._recognize_intent(message)
        
        # 2. 实体提取
        entities = await self._extract_entities(message)
        
        # 3. RAG 检索
        context = await self.rag_service.retrieve(message, top_k=5)
        
        # 4. 构建 Prompt
        prompt = self._build_prompt(
            user_id=user_id,
            message=message,
            dialect=dialect,
            diabetes_type=diabetes_type,
            target_low=target_low,
            target_high=target_high,
            conversation_history=conversation_history or [],
            context=context,
            intent=intent,
            entities=entities
        )
        
        # 5. 调用 LLM
        response_text = await self._call_llm(prompt)
        
        # 6. 解析响应并执行操作
        action_result = await self._execute_action(intent, entities, user_id)
        
        return AIResponse(
            text=response_text,
            intent=intent,
            entities=entities,
            action=action_result
        )
    
    async def _recognize_intent(self, message: str) -> Intent:
        """意图识别"""
        
        intent_prompt = f"""请识别用户输入的意图，只返回一个词：

用户输入：{message}

可选意图：
- record_blood_sugar: 记录血糖
- record_meal: 记录饮食
- query_blood_sugar: 查询血糖
- query_nutrition: 查询营养
- predict_effect: 预测影响
- emotional_support: 情感支持
- health_advice: 健康建议
- greeting: 问候
- other: 其他

只返回一个词，不要其他内容。"""
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": intent_prompt}],
                    "max_tokens": 50,
                    "temperature": 0.1
                },
                timeout=30.0
            )
            
            result = response.json()
            intent_text = result["choices"][0]["message"]["content"].strip().lower()
            
            valid_intents = {
                "record_blood_sugar", "record_meal", "query_blood_sugar",
                "query_nutrition", "predict_effect", "emotional_support",
                "health_advice", "greeting", "other"
            }
            
            if intent_text not in valid_intents:
                intent_text = "other"
            
            return Intent(type=intent_text, confidence=0.9)
    
    async def _extract_entities(self, message: str) -> List[Entity]:
        """实体提取"""
        
        entity_prompt = f"""从用户输入中提取实体信息，以 JSON 数组格式返回：

用户输入：{message}

实体类型：
- blood_sugar_value: 血糖值（数字）
- blood_sugar_unit: 血糖单位（mmol/L 或 mg/dL）
- food_name: 食物名称
- food_amount: 食物份量（如"二两"、"一碗"）
- time_reference: 时间参照（如"刚才"、"昨天"）
- meal_type: 餐次类型（早餐、午餐、晚餐、零食）

请以 JSON 数组格式返回，例如：
[{{"type": "blood_sugar_value", "value": "8.5"}}, {{"type": "food_name", "value": "面条"}}]

只返回 JSON，不要其他内容。"""
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": entity_prompt}],
                    "max_tokens": 200,
                    "temperature": 0.1
                },
                timeout=30.0
            )
            
            result = response.json()
            entity_text = result["choices"][0]["message"]["content"].strip()
            
            try:
                entities_data = json.loads(entity_text)
                return [Entity(**e) for e in entities_data]
            except:
                return []
    
    async def _call_llm(self, prompt: str) -> str:
        """调用 LLM 生成回复"""
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": "你是一位温暖的糖尿病管理助手。"},
                        {"role": "user", "content": prompt}
                    ],
                    "max_tokens": 500,
                    "temperature": 0.8
                },
                timeout=60.0
            )
            
            result = response.json()
            return result["choices"][0]["message"]["content"]
    
    def _build_prompt(
        self,
        user_id: int,
        message: str,
        dialect: str,
        diabetes_type: str,
        target_low: float,
        target_high: float,
        conversation_history: List[Dict],
        context: str,
        intent: Intent,
        entities: List[Entity]
    ) -> str:
        """构建 LLM Prompt"""
        
        history_text = ""
        if conversation_history:
            for msg in conversation_history[-5:]:
                history_text += f"{msg['role']}: {msg['content']}\n"
        
        entities_text = "\n".join([f"- {e.type}: {e.value}" for e in entities])
        
        prompt = f"""你是蓝诺，一位温暖的糖尿病管理助手，用{dialect}与用户交流。

用户信息：
- 用户ID：{user_id}
- 糖尿病类型：{diabetes_type}
- 目标血糖范围：{target_low} - {target_high} mmol/L

对话历史：
{history_text if history_text else "（无历史记录）"}

当前输入识别结果：
- 意图：{intent.type}
- 实体：
{entities_text if entities_text else "（无实体）"}

相关知识：
{context}

用户新输入：{message}

请给出温暖、简洁、有帮助的回复。

回复要求：
1. 像朋友一样关心，不像医生那样严肃
2. 鼓励正向行为，不批评
3. 回答简洁，使用口语化表达
4. 在适当时候调用相关操作（record_blood_sugar、record_meal 等）

如果需要执行操作，请以以下格式回复：
[ACTION]: {{"type": "操作类型", "data": {{相关数据}}}}"""
        
        return prompt
    
    async def _execute_action(
        self,
        intent: Intent,
        entities: List[Entity],
        user_id: int
    ) -> Optional[Dict[str, Any]]:
        """执行识别到的操作"""
        
        from app.database import AsyncSessionLocal
        from app.models.blood_sugar import BloodSugar
        from app.models.meal import Meal, MealFood
        from sqlalchemy import select
        import re
        
        if intent.type == "record_blood_sugar":
            # 提取血糖值
            value = None
            for e in entities:
                if e.type == "blood_sugar_value":
                    value = float(re.sub(r'[^\d.]', '', e.value))
                    break
            
            if value:
                async with AsyncSessionLocal() as session:
                    blood_sugar = BloodSugar(
                        user_id=user_id,
                        value=value,
                        unit="mmol/L",
                        record_type="other",
                        recorded_at=datetime.now()
                    )
                    session.add(blood_sugar)
                    await session.commit()
                    return {"type": "blood_sugar_recorded", "value": value}
        
        elif intent.type == "record_meal":
            food_name = None
            food_amount = None
            
            for e in entities:
                if e.type == "food_name":
                    food_name = e.value
                elif e.type == "food_amount":
                    food_amount = e.value
            
            if food_name:
                async with AsyncSessionLocal() as session:
                    meal = Meal(
                        user_id=user_id,
                        meal_type="other",
                        recorded_at=datetime.now()
                    )
                    session.add(meal)
                    await session.flush()
                    
                    meal_food = MealFood(
                        meal_id=meal.id,
                        food_name=food_name,
                        amount=food_amount or "100",
                        carbs=None
                    )
                    session.add(meal_food)
                    await session.commit()
                    return {"type": "meal_recorded", "food": food_name}
        
        return None

ai_service = AIService()
```

### 2.5 RAG 服务实现 (services/rag_service.py)

```python
from typing import List
import httpx
from app.config import get_settings

settings = get_settings()

class RAGService:
    def __init__(self):
        self.api_key = settings.DEEPSEEK_API_KEY
        self.base_url = settings.DEEPSEEK_BASE_URL
    
    async def retrieve(self, query: str, top_k: int = 5) -> str:
        """
        RAG 检索：从知识库中检索相关信息
        MVP 阶段使用简化的关键词匹配 + LLM 总结
        后续可升级为 Milvus 向量数据库
        """
        
        knowledge_base = await self._get_knowledge_base()
        
        relevant_info = await self._semantic_search(query, knowledge_base, top_k)
        
        return relevant_info
    
    async def _get_knowledge_base(self) -> dict:
        """获取知识库数据"""
        
        return {
            "food_gi": {
                "米饭": {"gi": 72, "carbs": "25g/100g", "建议": "建议搭配蔬菜和蛋白质"},
                "面条": {"gi": 55, "carbs": "25g/100g", "建议": "选择全麦面条更健康"},
                "馒头": {"gi": 85, "carbs": "45g/100g", "建议": "高 GI，建议控制量"},
                "面包": {"gi": 75, "carbs": "50g/100g", "建议": "选择全麦面包"},
                "红薯": {"gi": 54, "carbs": "20g/100g", "建议": "比白米饭更健康"},
                "南瓜": {"gi": 75, "carbs": "5g/100g", "建议": "虽然 GI 高但碳水低"},
                "西瓜": {"gi": 72, "carbs": "5g/100g", "建议": "GI 高但适量食用可以"},
                "苹果": {"gi": 36, "carbs": "13g/100g", "建议": "低 GI 水果推荐"},
                "香蕉": {"gi": 51, "carbs": "22g/100g", "建议": "熟香蕉 GI 更高"},
                "奶茶": {"gi": 67, "carbs": "30g/杯", "建议": "含糖量高，建议少喝"}
            },
            "dietary_guidelines": {
                "主食": "每餐拳头大小的主食（生重约50g）",
                "蔬菜": "每餐至少一捧蔬菜（煮熟后约200g）",
                "蛋白质": "每餐一掌心大小的蛋白质（约50g）",
                "水果": "每天一个拳头大小的水果",
                "饮水": "每天1500-2000ml水"
            },
            "blood_sugar_targets": {
                "空腹": {"min": 4.4, "max": 7.0},
                "餐后2小时": {"min": 4.4, "max": 10.0}
            },
            "low_blood_sugar_advice": "血糖偏低时，建议立即补充15-20g快速碳水化合物，如3-4块糖果、半杯果汁、半罐可乐。"
        }
    
    async def _semantic_search(self, query: str, knowledge_base: dict, top_k: int) -> str:
        """语义搜索知识库"""
        
        context_parts = []
        
        query_lower = query.lower()
        
        for food, info in knowledge_base["food_gi"].items():
            if food in query_lower:
                context_parts.append(
                    f"食物【{food}】：GI值 {info['gi']}，碳水化合物 {info['carbs']}，建议：{info['建议']}"
                )
        
        if any(word in query_lower for word in ["血糖", "控制", "正常", "范围"]):
            context_parts.append(
                f"血糖控制目标：空腹 {knowledge_base['blood_sugar_targets']['空腹']['min']}-{knowledge_base['blood_sugar_targets']['空腹']['max']} mmol/L，"
                f"餐后2小时 {knowledge_base['blood_sugar_targets']['餐后2小时']['min']}-{knowledge_base['blood_sugar_targets']['餐后2小时']['max']} mmol/L"
            )
        
        if any(word in query_lower for word in ["低血糖", "偏低", "饿了", "心慌"]):
            context_parts.append(f"低血糖处理：{knowledge_base['low_blood_sugar_advice']}")
        
        if any(word in query_lower for word in ["饮食", "吃", "食谱", "建议"]):
            context_parts.append(
                f"饮食原则：{knowledge_base['dietary_guidelines']['主食']}；"
                f"{knowledge_base['dietary_guidelines']['蔬菜']}；"
                f"{knowledge_base['dietary_guidelines']['蛋白质']}"
            )
        
        if not context_parts:
            context_parts = [
                "没有找到直接相关的知识，请根据一般原则给出建议。",
                "血糖控制建议：规律饮食、适量运动、按时服药、定期监测。",
                "如有疑问，建议咨询医生或营养师。"
            ]
        
        return "\n\n".join(context_parts[:top_k])
```

---

## 3. 前端架构实现

### 3.1 核心页面结构

```
glucoease-frontend/
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── api/                    # API 调用
│   │   ├── index.js           # API 统一导出
│   │   ├── user.js            # 用户相关 API
│   │   ├── bloodSugar.js      # 血糖相关 API
│   │   ├── meal.js           # 饮食相关 API
│   │   └── ai.js             # AI 对话 API
│   ├── components/            # 公共组件
│   │   ├── ChatBubble.vue     # 对话气泡
│   │   ├── BloodSugarInput.vue # 血糖输入
│   │   ├── FoodInput.vue     # 食物输入
│   │   ├── VoiceInput.vue    # 语音输入
│   │   └── CurveChart.vue    # 血糖曲线
│   ├── pages/                # 页面
│   │   ├── index/            # 首页（对话）
│   │   ├── history/          # 历史记录
│   │   ├── trends/           # 趋势分析
│   │   ├── profile/          # 个人设置
│   │   └── login/            # 登录注册
│   ├── stores/               # Pinia 状态
│   │   ├── user.js          # 用户状态
│   │   ├── chat.js          # 对话状态
│   │   └── bloodSugar.js   # 血糖状态
│   ├── styles/              # 样式
│   │   ├── variables.scss   # 变量
│   │   └── common.scss      # 公共样式
│   └── utils/               # 工具函数
│       ├── request.js       # 请求封装
│       └── format.js        # 格式化工具
├── pages.json               # uni-app 页面配置
├── manifest.json            # App 配置
└── vite.config.js          # Vite 配置
```

### 3.2 对话页面实现 (pages/index/index.vue)

```vue
<template>
  <view class="chat-page">
    <!-- 导航栏 -->
    <view class="nav-bar">
      <text class="nav-title">蓝诺</text>
      <text class="nav-subtitle">您的糖尿病管理助手</text>
    </view>

    <!-- 对话区域 -->
    <scroll-view 
      class="chat-area" 
      :scroll-top="scrollTop"
      scroll-y
      @scrolltoupper="loadMore"
    >
      <!-- 欢迎消息 -->
      <view v-if="messages.length === 0" class="welcome-card">
        <text class="welcome-text">👋 你好！我是蓝诺</text>
        <text class="welcome-hint">你可以这样跟我说：</text>
        <view class="hint-list">
          <view 
            class="hint-item" 
            @tap="sendHint('刚才吃了二两面条，现在血糖 8.5')"
          >
            <text>刚才吃了二两面条，现在血糖 8.5</text>
          </view>
          <view 
            class="hint-item"
            @tap="sendHint('上周血糖怎么样')"
          >
            <text>上周血糖怎么样</text>
          </view>
          <view 
            class="hint-item"
            @tap="sendHint('苹果的血糖生成指数是多少')"
          >
            <text>苹果的血糖生成指数是多少</text>
          </view>
        </view>
      </view>

      <!-- 消息列表 -->
      <view 
        v-for="(msg, index) in messages" 
        :key="index"
        :class="['message-item', msg.role === 'user' ? 'user' : 'assistant']"
      >
        <image 
          v-if="msg.role === 'assistant'" 
          class="avatar" 
          src="/static/avatar-bot.png"
        />
        <view class="message-bubble">
          <text class="message-text">{{ msg.content }}</text>
          <view v-if="msg.action" class="action-tag">
            <text>{{ getActionText(msg.action) }}</text>
          </view>
        </view>
        <image 
          v-if="msg.role === 'user'" 
          class="avatar" 
          src="/static/avatar-user.png"
        />
      </view>

      <!-- 加载中 -->
      <view v-if="loading" class="loading">
        <text>蓝诺正在思考...</text>
      </view>
    </scroll-view>

    <!-- 输入区域 -->
    <view class="input-area">
      <!-- 血糖快捷输入 -->
      <view class="quick-bs" @tap="showBloodSugarInput = true">
        <text>💉 血糖</text>
      </view>
      
      <!-- 食物快捷输入 -->
      <view class="quick-food" @tap="showFoodInput = true">
        <text>🍽️ 饮食</text>
      </view>

      <!-- 语音输入 -->
      <view class="voice-btn" @tap="startVoiceInput">
        <image src="/static/mic.png" class="mic-icon" />
      </view>

      <!-- 文字输入 -->
      <input 
        class="text-input"
        v-model="inputText"
        placeholder="输入消息..."
        confirm-type="send"
        @confirm="sendMessage"
      />
      
      <!-- 发送按钮 -->
      <view 
        class="send-btn" 
        :class="{ active: inputText.trim() }"
        @tap="sendMessage"
      >
        <text>发送</text>
      </view>
    </view>

    <!-- 血糖输入弹窗 -->
    <uni-popup v-if="showBloodSugarInput" type="bottom" @close="showBloodSugarInput = false">
      <BloodSugarInput 
        @confirm="handleBloodSugarConfirm"
        @cancel="showBloodSugarInput = false"
      />
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useUserStore } from '@/stores/user'
import { useChatStore } from '@/stores/chat'
import { aiChat } from '@/api/ai'

const userStore = useUserStore()
const chatStore = useChatStore()

const messages = ref([])
const inputText = ref('')
const loading = ref(false)
const scrollTop = ref(0)
const showBloodSugarInput = ref(false)
const showFoodInput = ref(false)

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || loading.value) return

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  loading.value = true
  scrollToBottom()

  try {
    const response = await aiChat({
      message: text,
      dialect: userStore.dialect || 'mandarin',
      conversation_history: chatStore.getHistory()
    })

    messages.value.push({
      role: 'assistant',
      content: response.text,
      action: response.action
    })

    if (response.action?.type === 'blood_sugar_recorded') {
      userStore.addBloodSugar(response.action.data)
    }
  } catch (error) {
    messages.value.push({
      role: 'assistant',
      content: '抱歉，我遇到了一点问题，请稍后再试。'
    })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

const sendHint = (text) => {
  inputText.value = text
  sendMessage()
}

const startVoiceInput = () => {
  // 调用 uni-app 录音 API
  uni.chooseMessageFile({
    count: 1,
    type: 'audio',
    success: (res) => {
      // 上传音频并转文字
      uni.uploadFile({
        url: '/api/ai/asr',
        filePath: res.tempFiles[0].path,
        success: (uploadRes) => {
          const result = JSON.parse(uploadRes.data)
          inputText.value = result.text
          sendMessage()
        }
      })
    }
  })
}

const handleBloodSugarConfirm = (data) => {
  showBloodSugarInput.value = false
  inputText.value = `血糖 ${data.value}`
  sendMessage()
}

const getActionText = (action) => {
  const map = {
    blood_sugar_recorded: '✅ 已记录血糖',
    meal_recorded: '✅ 已记录饮食',
    query_completed: '📊 查询完成'
  }
  return map[action.type] || ''
}

const scrollToBottom = () => {
  nextTick(() => {
    scrollTop.value = scrollTop.value + 1000
  })
}
</script>

<style lang="scss" scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

.nav-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

  .nav-title {
    font-size: 36rpx;
    font-weight: bold;
  }

  .nav-subtitle {
    font-size: 24rpx;
    opacity: 0.8;
  }
}

.chat-area {
  flex: 1;
  padding: 20rpx;
}

.welcome-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;

  .welcome-text {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 20rpx;
  }

  .welcome-hint {
    font-size: 26rpx;
    color: #666;
    display: block;
    margin-bottom: 20rpx;
  }

  .hint-list {
    display: flex;
    flex-direction: column;
    gap: 15rpx;
  }

  .hint-item {
    background: #f0f0f0;
    padding: 20rpx;
    border-radius: 10rpx;
    font-size: 28rpx;
    color: #667eea;
  }
}

.message-item {
  display: flex;
  margin-bottom: 30rpx;
  align-items: flex-start;

  &.user {
    flex-direction: row-reverse;

    .message-bubble {
      background: #667eea;
      color: white;
      margin-right: 20rpx;
    }
  }

  &.assistant {
    .message-bubble {
      background: white;
      color: #333;
      margin-left: 20rpx;
    }
  }

  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
  }

  .message-bubble {
    max-width: 70%;
    padding: 20rpx;
    border-radius: 20rpx;
    font-size: 30rpx;
    line-height: 1.5;

    .message-text {
      word-break: break-all;
    }

    .action-tag {
      margin-top: 10rpx;
      padding-top: 10rpx;
      border-top: 1rpx solid rgba(255,255,255,0.2);
      font-size: 24rpx;
    }
  }
}

.input-area {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: white;
  border-top: 1rpx solid #eee;

  .quick-bs, .quick-food {
    padding: 15rpx 20rpx;
    background: #f0f0f0;
    border-radius: 10rpx;
    margin-right: 15rpx;
    font-size: 24rpx;
  }

  .voice-btn {
    margin-right: 15rpx;
    padding: 15rpx;

    .mic-icon {
      width: 50rpx;
      height: 50rpx;
    }
  }

  .text-input {
    flex: 1;
    height: 70rpx;
    background: #f5f5f5;
    border-radius: 35rpx;
    padding: 0 30rpx;
    font-size: 28rpx;
  }

  .send-btn {
    margin-left: 15rpx;
    padding: 15rpx 30rpx;
    background: #ccc;
    border-radius: 10rpx;
    font-size: 28rpx;
    color: white;

    &.active {
      background: #667eea;
    }
  }
}

.loading {
  text-align: center;
  padding: 20rpx;
  color: #999;
  font-size: 26rpx;
}
</style>
```

### 3.3 Pinia Store 实现 (stores/chat.js)

```javascript
import { defineStore } from 'pinia'
import { aiChat } from '@/api/ai'

export const useChatStore = defineStore('chat', {
  state: () => ({
    messages: [],
    currentConversationId: null,
    loading: false
  }),

  getters: {
    getHistory: (state) => {
      return state.messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    },

    lastMessages: (state) => {
      return state.messages.slice(-10)
    }
  },

  actions: {
    async sendMessage(text, userInfo) {
      this.loading = true
      this.messages.push({ role: 'user', content: text, timestamp: Date.now() })

      try {
        const response = await aiChat({
          message: text,
          dialect: userInfo.dialect,
          diabetes_type: userInfo.diabetesType,
          target_low: userInfo.targetLow,
          target_high: userInfo.targetHigh,
          conversation_history: this.getHistory.slice(-10)
        })

        this.messages.push({
          role: 'assistant',
          content: response.text,
          action: response.action,
          timestamp: Date.now()
        })

        return response
      } catch (error) {
        this.messages.push({
          role: 'assistant',
          content: '抱歉，我遇到了一点问题，请稍后再试。',
          timestamp: Date.now()
        })
        throw error
      } finally {
        this.loading = false
      }
    },

    clearHistory() {
      this.messages = []
    }
  }
})
```

---

## 4. API 接口实现

### 4.1 AI 对话接口 (api/ai.py)

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.services.ai_service import ai_service
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/ai", tags=["AI"])

@router.post("/chat", response_model=AIChatResponse)
async def chat(
    request: AIChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """AI 对话接口"""
    
    response = await ai_service.chat(
        user_id=current_user.id,
        message=request.message,
        dialect=request.dialect or current_user.dialect,
        diabetes_type=request.diabetes_type or current_user.diabetes_type,
        target_low=request.target_low or float(current_user.target_low),
        target_high=request.target_high or float(current_user.target_high),
        conversation_history=request.conversation_history
    )
    
    return response

@router.post("/asr")
async def speech_to_text(
    audio_file: bytes = File(...),
    dialect: str = "mandarin"
):
    """语音识别接口"""
    
    from app.services.voice_service import voice_service
    
    text = await voice_service.recognize(audio_file, dialect)
    
    return {"text": text}

@router.post("/tts")
async def text_to_speech(
    text: str,
    dialect: str = "mandarin"
):
    """语音合成接口"""
    
    from app.services.voice_service import voice_service
    
    audio_data = await voice_service.synthesize(text, dialect)
    
    return StreamingResponse(
        iter([audio_data]),
        media_type="audio/mp3",
        headers={"Content-Disposition": "attachment; filename=output.mp3"}
    )
```

### 4.2 Pydantic 模型 (schemas/ai.py)

```python
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class Intent(BaseModel):
    type: str
    confidence: float = 1.0

class Entity(BaseModel):
    type: str
    value: str

class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)
    dialect: Optional[str] = "mandarin"
    diabetes_type: Optional[str] = "type2"
    target_low: Optional[float] = 3.9
    target_high: Optional[float] = 7.0
    conversation_history: Optional[List[Dict[str, str]]] = []

class ActionResult(BaseModel):
    type: str
    data: Optional[Dict[str, Any]] = None

class AIChatResponse(BaseModel):
    text: str
    intent: Intent
    entities: List[Entity] = []
    action: Optional[ActionResult] = None
    created_at: datetime = Field(default_factory=datetime.now)
```

---

## 5. 数据库模型实现

### 5.1 用户模型 (models/user.py)

```python
from sqlalchemy import Column, BigInteger, String, Boolean, DECIMAL, DateTime, CheckConstraint
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(BigInteger, primary_key=True, index=True)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    nickname = Column(String(50))
    
    # 糖尿病相关信息
    diabetes_type = Column(
        String(20),
        CheckConstraint("diabetes_type IN ('type1', 'type2', 'gestational', 'other')"),
        default='type2'
    )
    target_low = Column(DECIMAL(4, 1), default=3.9)
    target_high = Column(DECIMAL(4, 1), default=7.0)
    
    # 偏好设置
    dialect = Column(String(20), default='mandarin')  # mandarin, cantonese, sichuan
    has_cgm = Column(Boolean, default=False)
    cgm_device = Column(String(50))
    
    # 时间戳
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    def __repr__(self):
        return f"<User {self.phone}>"
```

### 5.2 血糖模型 (models/blood_sugar.py)

```python
from sqlalchemy import Column, BigInteger, DECIMAL, String, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class BloodSugar(Base):
    __tablename__ = "blood_sugars"

    id = Column(BigInteger, primary_key=True, index=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    value = Column(DECIMAL(4, 1), nullable=False)
    unit = Column(String(10), default="mmol/L")
    
    record_type = Column(
        String(20),
        CheckConstraint("record_type IN ('fasting', 'breakfast_after', 'lunch_after', 'dinner_after', 'bedtime', 'other')"),
        default='other'
    )
    
    recorded_at = Column(DateTime, nullable=False)
    source = Column(
        String(20),
        CheckConstraint("source IN ('manual', 'cgm', 'voice')"),
        default='manual'
    )
    
    # 关联到饮食记录（如果是餐后）
    meal_id = Column(BigInteger, ForeignKey("meals.id"), nullable=True)
    
    created_at = Column(DateTime, server_default=func.now())

    def __repr__(self):
        return f"<BloodSugar {self.user_id}: {self.value} {self.unit}>"

    @property
    def is_high(self):
        return float(self.value) > 10.0

    @property
    def is_low(self):
        return float(self.value) < 3.9
```

---

## 6. 部署方案

### 6.1 Docker 部署

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:password@db:5432/glucoease
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=glucoease
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### 6.2 环境变量配置

```bash
# .env.example
# 应用配置
APP_NAME=GlucoEase
APP_VERSION=1.0.0
DEBUG=false

# 数据库
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/glucoease

# Redis
REDIS_URL=redis://localhost:6379/0

# JWT
SECRET_KEY=your-super-secret-key-change-in-production

# DeepSeek
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-v3

# 火山引擎
VOLCANO_APP_ID=your-app-id
VOLCANO_ACCESS_TOKEN=your-access-token
```

---

## 7. 项目启动步骤

### 7.1 后端启动

```bash
cd glucoease-backend

# 激活虚拟环境
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# 复制环境变量
copy .env.example .env
# 编辑 .env 填写实际配置

# 初始化数据库
python scripts/init_db.sql

# 运行测试
pytest tests/ -v

# 启动开发服务器
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 7.2 前端启动

```bash
cd glucoease-frontend

# 安装依赖
npm install

# 运行开发服务器
npm run dev:h5  # H5
npm run dev:mp-weixin  # 微信小程序
npm run dev:app  # App
```

---

## 8. 测试策略

### 8.1 单元测试示例

```python
# tests/test_ai_service.py
import pytest
from app.services.ai_service import AIService

@pytest.fixture
def ai_service():
    return AIService()

@pytest.mark.asyncio
async def test_intent_recognition(ai_service):
    result = await ai_service._recognize_intent("现在血糖 8.5")
    assert result.type == "record_blood_sugar"

@pytest.mark.asyncio
async def test_entity_extraction(ai_service):
    entities = await ai_service._extract_entities("刚才吃了二两面条")
    food_names = [e.value for e in entities if e.type == "food_name"]
    assert "面条" in food_names

@pytest.mark.asyncio
async def test_rag_retrieval(ai_service):
    context = await ai_service.rag_service.retrieve("米饭的 GI 值")
    assert "米饭" in context
    assert "GI" in context
```

### 8.2 API 测试示例

```bash
# 启动后端后，可以测试 API
curl -X POST "http://localhost:8000/api/ai/chat" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "message": "刚才血糖 8.5",
    "dialect": "mandarin"
  }'
```

---

## 9. 技术决策记录

| 决策 | 选项 | 理由 |
|------|------|------|
| 数据库 | PostgreSQL | JSON 支持好，RAG 场景适合，团队熟悉 |
| 向量数据库 | 暂不使用 Milvus | MVP 阶段用关键词+RAG 简化方案 |
| 前端框架 | uni-app | 一套代码多端，中老年覆盖微信小程序 |
| 移动端 | 微信小程序优先 | 用户基数大，中老年使用率高 |
| AI 服务 | DeepSeek-V3 | 成本低，中文理解好，响应快 |
| 语音服务 | 火山引擎 | 方言支持好，定价合理 |

---

## 10. 开发进度跟踪

> 每次迭代完成后更新状态，用 ✅ 表示已完成，⏳ 表示进行中，待开始 表示未开始

### 10.1 Sprint 1：用户模块

| 任务 | 状态 | 完成日期 | 备注 |
|------|------|----------|------|
| 后端项目初始化 | ✅ 已完成 | 2026-03-20 | FastAPI + SQLAlchemy |
| 数据库模型 User | ✅ 已完成 | 2026-03-20 | 用户表创建 |
| 用户注册 API | ✅ 已完成 | 2026-03-20 | /api/user/send-code |
| 用户登录 API | ✅ 已完成 | 2026-03-20 | /api/user/login |
| JWT 认证 | ✅ 已完成 | 2026-03-20 | Token 生成验证 |
| 个人信息设置 | ✅ 已完成 | 2026-03-20 | /api/user/profile |
| 前端登录页 | ✅ 已完成 | 2026-03-20 | uni-app 页面 |
| 前端注册页 | ✅ 已完成 | 2026-03-20 | uni-app 页面 |
| 前端个人设置页 | ✅ 已完成 | 2026-03-20 | uni-app 页面 |

**Sprint 1 完成度：100%**

### 10.2 Sprint 2：文字对话录入

| 任务 | 状态 | 完成日期 | 备注 |
|------|------|----------|------|
| 血糖数据模型 | ✅ 已完成 | 2026-03-20 | blood_sugars 表 |
| 饮食数据模型 | ✅ 已完成 | 2026-03-20 | meals + meal_foods 表 |
| 文字录入血糖 API | ✅ 已完成 | 2026-03-20 | /api/blood-sugar |
| 文字录入饮食 API | ✅ 已完成 | 2026-03-20 | /api/meal |
| AI 服务核心 | ✅ 已完成 | 2026-03-20 | AIService 类 |
| 意图识别 | ✅ 已完成 | 2026-03-20 | _recognize_intent |
| 实体提取 | ✅ 已完成 | 2026-03-20 | _extract_entities |
| RAG 服务 | ✅ 已完成 | 2026-03-20 | _semantic_search |
| 前端对话页 | ✅ 已完成 | 2026-03-20 | 主交互页面 |

**Sprint 2 完成度：100%**

### 10.3 Sprint 3：语音录入 + 历史查询

| 任务 | 状态 | 完成日期 | 备注 |
|------|------|----------|------|
| 语音识别服务 | ✅ 已完成 | 2026-03-20 | VoiceService ASR |
| 语音合成服务 | ✅ 已完成 | 2026-03-20 | VoiceService TTS |
| 方言支持 | ✅ 已完成 | 2026-03-20 | 粤语/四川话映射 |
| 语音 API | ✅ 已完成 | 2026-03-20 | /api/ai/asr, /api/ai/tts |
| 血糖趋势 API | ✅ 已完成 | 2026-03-20 | /api/blood-sugar/trend/overview |
| 前端语音输入 | ✅ 已完成 | 2026-03-20 | 对话页语音按钮 |
| 前端历史记录页 | ✅ 已完成 | 2026-03-20 | 血糖/饮食历史 |
| 前端血糖趋势页 | ✅ 已完成 | 2026-03-20 | 趋势图表 |

**Sprint 3 完成度：100%**

### 10.4 Sprint 4：食物查询 + 血糖曲线

| 任务 | 状态 | 完成日期 | 备注 |
|------|------|----------|------|
| 食物库 API | ✅ 已完成 | 2026-03-22 | /api/food/nutrition |
| 食物 GI 查询 | ✅ 已完成 | 2026-03-22 | /api/food/gi |
| 血糖曲线前端 | ✅ 已完成 | 2026-03-22 | Canvas 2D 图表 |
| 饮食统计 | ✅ 已完成 | 2026-03-22 | 碳水化合物统计 |
| 方言食物匹配 | ✅ 已完成 | 2026-03-22 | 多级模糊匹配算法 |
| 老年自适应UI | ✅ 已完成 | 2026-03-22 | 字体/色彩自适应 |
| AI情感学习 | ✅ 已完成 | 2026-03-22 | EmotionLearningService |
| 跨平台数据同步 | ✅ 已完成 | 2026-03-22 | DataSyncService |
| 食物数据库更新机制 | ✅ 已完成 | 2026-03-22 | 完整验证流程 |

**Sprint 4 完成度：100%**

### 10.5 Sprint 5：集成测试 + 优化

| 任务 | 状态 | 完成日期 | 备注 |
|------|------|----------|------|
| API 集成测试 | ⏳ 待开始 | - | pytest |
| 前端联调 | ⏳ 待开始 | - | 对接后端 API |
| 性能优化 | ⏳ 待开始 | - | 响应时间 < 500ms |
| 部署文档 | ⏳ 待开始 | - | Docker 配置 |
| **MVP 交付** | ⏳ 待开始 | - | **Sprint 5 结束** |

### 10.6 进度汇总

| Sprint | 名称 | 开始日期 | 结束日期 | 完成度 |
|--------|------|----------|----------|--------|
| Sprint 1 | 用户模块 | 2026-03-20 | 2026-03-20 | 100% ✅ |
| Sprint 2 | 文字对话录入 | 2026-03-20 | 2026-03-20 | 100% ✅ |
| Sprint 3 | 语音录入 + 历史查询 | 2026-03-20 | 2026-03-20 | 100% ✅ |
| Sprint 4 | 食物查询 + 血糖曲线 | 2026-03-22 | 2026-03-22 | 100% ✅ |
| Sprint 5 | 集成测试 + 优化 | - | - | 0% |
| **总计** | **MVP** | **2026-03-20** | - | **80%** |

### 10.7 更新记录

| 日期 | 更新人 | 更新内容 |
|------|--------|----------|
| 2026-03-20 | AI 助手 | 初始化进度跟踪表 |
| 2026-03-20 | AI 助手 | 完成 STORY-101~107 后端用户模块，STORY-108 前端登录页 |
| 2026-03-20 | AI 助手 | 完成 STORY-109 前端注册页，STORY-110 前端个人设置页，Sprint 1 完成 |
| 2026-03-20 | AI 助手 | 完成 Sprint 2：血糖/饮食模型、API、AI服务、前端对话页 |
| 2026-03-20 | AI 助手 | 完成 Sprint 3：语音服务、血糖趋势API、前端历史记录和趋势页 |
| 2026-03-22 | AI 助手 | 完成 Sprint 4：食物GI查询、方言匹配、老年UI、AI情感学习、跨平台同步 |
