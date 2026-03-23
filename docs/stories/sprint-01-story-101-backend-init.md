# STORY-101 实现指南：后端项目初始化

**故事编号：** STORY-101
**故事名称：** 后端项目初始化
**Sprint：** Sprint 1
**故事点：** 3
**优先级：** P0
**预计工时：** 2-3 小时

---

## 1. 验收标准（AC）检查清单

```
Given 技术团队需要搭建后端项目
When 执行项目初始化
Then 应该完成：
  ☐ 创建 FastAPI 应用入口 (app/main.py)
  ☐ 配置 Pydantic Settings 环境变量
  ☐ 配置 SQLAlchemy 异步数据库连接
  ☐ 配置 Redis 会话缓存
  ☐ 配置 CORS 跨域
  ☐ 创建 app/api、app/models、app/schemas、app/services 目录结构
  ☐ 创建 requirements.txt 依赖文件
  ☐ 创建 .env.example 环境变量示例
```

---

## 2. 实现步骤

### Step 1: 创建项目目录结构

```bash
mkdir -p glucoease-backend/app/{api,models,schemas,services,utils}
mkdir -p glucoease-backend/tests
mkdir -p glucoease-backend/scripts
```

### Step 2: 创建 requirements.txt

```txt
# Core
fastapi==0.109.0
uvicorn[standard]==0.27.0
pydantic==2.5.3
pydantic-settings==2.1.0

# Database
sqlalchemy[asyncio]==2.0.25
asyncpg==0.29.0
alembic==1.13.1

# Redis
redis==5.0.1

# Auth
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
bcrypt==4.1.2

# HTTP Client
httpx==0.26.0

# Utils
python-multipart==0.0.6
python-dotenv==1.0.0

# Testing
pytest==7.4.4
pytest-asyncio==0.23.3
pytest-cov==4.1.0

# Linting
ruff==0.1.13
black==24.1.1
```

### Step 3: 创建 .env.example

```bash
# Application
APP_NAME=GlucoEase
APP_VERSION=1.0.0
DEBUG=false

# Database
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/glucoease

# Redis
REDIS_URL=redis://localhost:6379/0

# JWT
SECRET_KEY=your-super-secret-key-change-in-production

# DeepSeek API
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-v3

# Volcano Engine (语音)
VOLCANO_APP_ID=your-app-id
VOLCANO_ACCESS_TOKEN=your-access-token
```

### Step 4: 创建 config.py

```python
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


class Settings(BaseSettings):
    """应用配置"""
    
    # 应用配置
    APP_NAME: str = "GlucoEase"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # 数据库配置
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/glucoease"
    
    # Redis 配置
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # JWT 配置
    SECRET_KEY: str = "your-super-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 天
    
    # DeepSeek API 配置
    DEEPSEEK_API_KEY: str = ""
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com/v1"
    DEEPSEEK_MODEL: str = "deepseek-v3"
    
    # 火山引擎配置
    VOLCANO_APP_ID: str = ""
    VOLCANO_ACCESS_TOKEN: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """获取配置单例"""
    return Settings()
```

### Step 5: 创建 database.py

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
    """数据库会话依赖"""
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
    """初始化数据库表"""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
```

### Step 6: 创建 main.py（FastAPI 应用入口）

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database import init_db

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时
    await init_db()
    yield
    # 关闭时
    pass


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """健康检查接口"""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "healthy"
    }


@app.get("/api/health")
async def health_check():
    """API 健康检查"""
    return {"status": "ok"}
```

### Step 7: 创建各目录的 __init__.py

```python
# app/__init__.py
# app/api/__init__.py
# app/models/__init__.py
# app/schemas/__init__.py
# app/services/__init__.py
# app/utils/__init__.py
```

### Step 8: 创建依赖注入模块 dependencies.py

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError, jwt
from typing import Optional

from app.config import get_settings
from app.database import get_db

settings = get_settings()
security = HTTPBearer()


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> int:
    """从 JWT Token 获取用户 ID"""
    try:
        token = credentials.credentials
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        user_id: int = payload.get("user_id")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的认证凭据"
            )
        return user_id
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token 已过期或无效"
        )
```

### Step 9: 验证项目运行

```bash
cd glucoease-backend

# 安装依赖
pip install -r requirements.txt

# 运行应用
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 测试健康检查
curl http://localhost:8000/api/health
# 应返回: {"status": "ok"}
```

---

## 3. 代码目录结构（完成后）

```
glucoease-backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 入口 ✅
│   ├── config.py           # 配置管理 ✅
│   ├── database.py         # 数据库连接 ✅
│   ├── dependencies.py     # 依赖注入 ✅
│   ├── api/
│   │   ├── __init__.py
│   │   └── user.py         # 用户接口 (STORY-103~105)
│   ├── models/
│   │   ├── __init__.py
│   │   └── user.py         # 用户模型 (STORY-102)
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── user.py         # 用户 Pydantic 模型
│   ├── services/
│   │   ├── __init__.py
│   │   └── auth_service.py  # 认证服务
│   └── utils/
│       ├── __init__.py
│       └── security.py      # 安全工具
├── tests/
├── scripts/
├── requirements.txt         # ✅
├── .env.example            # ✅
└── README.md
```

---

## 4. 常见问题

### Q1: 如何处理数据库连接失败？
```
确保 PostgreSQL 服务已启动
检查 DATABASE_URL 是否正确
确认数据库已创建：CREATE DATABASE glucoease;
```

### Q2: Redis 连接失败会影响运行吗？
```
Redis 主要用于缓存和会话管理
MVP 阶段可以暂时禁用 Redis 功能
后续 STORY-106 JWT 实现时需要
```

### Q3: 如何运行测试？
```bash
# 运行所有测试
pytest tests/ -v

# 运行并查看覆盖率
pytest tests/ -v --cov=app --cov-report=html
```

---

## 5. 完成检查

完成 STORY-101 后，请确认：

- [ ] `uvicorn app.main:app --reload` 能正常启动
- [ ] `curl http://localhost:8000/api/health` 返回 `{"status": "ok"}`
- [ ] 目录结构符合上述规范
- [ ] `.env.example` 文件存在且包含所有必需变量
- [ ] `requirements.txt` 包含所有依赖

---

**下一步故事：** [STORY-102：用户数据模型](sprint-01-story-102-user-model.md)
