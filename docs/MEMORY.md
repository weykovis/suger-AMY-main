# 蓝诺 (GlucoEase) 项目记忆文档

**文档版本：** v1.0
**创建日期：** 2026-03-20
**最后更新：** 2026-03-20
**维护人：** AI 助手

---

## 1. 对话记录

### 对话 4：开始 STORY-101 后端项目初始化

**日期：** 2026-03-20
**对话主题：** 根据技术实现文档开始创建后端项目

---

#### 用户原始输入

用户请求根据技术实现文档开始写项目代码。

---

#### 提炼重点

| 类别 | 重点内容 |
|------|----------|
| **已完成任务** | STORY-101 后端项目初始化（目录结构、核心文件） |
| **创建的文件** | config.py, database.py, main.py, dependencies.py, user.py, security.py |
| **API 接口** | /api/user/send-code, /api/user/login, /api/user/login-password, /api/user/profile |
| **下一步** | STORY-102：用户数据模型（已创建基础模型） |

---

#### 创建的代码文件

| 文件 | 路径 | 说明 |
|------|------|------|
| requirements.txt | `glucoease-backend/requirements.txt` | Python 依赖 |
| .env.example | `glucoease-backend/.env.example` | 环境变量示例 |
| config.py | `glucoease-backend/app/config.py` | Pydantic Settings 配置 |
| database.py | `glucoease-backend/app/database.py` | SQLAlchemy 异步数据库 |
| main.py | `glucoease-backend/app/main.py` | FastAPI 应用入口 |
| dependencies.py | `glucoease-backend/app/dependencies.py` | JWT 认证依赖 |
| user.py (model) | `glucoease-backend/app/models/user.py` | User 数据模型 |
| user.py (schema) | `glucoease-backend/app/schemas/user.py` | Pydantic 模型 |
| user.py (api) | `glucoease-backend/app/api/user.py` | 用户 API 路由 |
| security.py | `glucoease-backend/app/utils/security.py` | 密码加密工具 |

---

### 对话 3：启动 BMAD 工作流和 Sprint Planning

**日期：** 2026-03-20
**对话主题：** 使用 BMAD 工作流和敏捷迭代规划启动项目开发

---

#### 用户原始输入

用户请求使用"敏捷迭代规划与工作流管理全栈"和"BMAD 工作流全栈管理"技能开始开发项目。

---

#### 提炼重点

| 类别 | 重点内容 |
|------|----------|
| **BMAD 初始化** | ✅ 已创建 bmad/ 目录结构和配置文件 |
| **项目级别** | Level 2（中等复杂度，12-40 用户故事） |
| **当前阶段** | Phase 4: Implementation - Sprint Planning |
| **Sprint 1** | 用户模块（10 个故事，37 故事点，2 周） |
| **第一个故事** | STORY-101：后端项目初始化 |

---

#### 创建的文档

| 文档 | 路径 |
|------|------|
| BMAD 配置 | `bmad/config.yaml` |
| 工作流状态 | `docs/bmm-workflow-status.yaml` |
| Sprint 1 计划 | `docs/sprints/sprint-01-plan.md` |
| STORY-101 实现指南 | `docs/stories/sprint-01-story-101-backend-init.md` |

---

#### Sprint 1 故事清单

| 故事编号 | 故事名称 | 故事点 |
|----------|----------|--------|
| STORY-101 | 后端项目初始化 | 3 |
| STORY-102 | 用户数据模型 | 3 |
| STORY-103 | 发送验证码 API | 2 |
| STORY-104 | 验证码登录 API | 3 |
| STORY-105 | 密码登录 API | 3 |
| STORY-106 | JWT 认证中间件 | 5 |
| STORY-107 | 个人信息设置 API | 3 |
| STORY-108 | 前端登录页 | 5 |
| STORY-109 | 前端注册页 | 5 |
| STORY-110 | 前端个人设置页 | 5 |
| **合计** | | **37** |

---

### 对话 2：技术实现方案

**日期：** 2026-03-20
**对话主题：** 给出项目详细技术实现方案

---

#### 用户原始输入

用户请求给出蓝诺项目的详细技术实现方案。

---

#### 提炼重点

| 类别 | 重点内容 |
|------|----------|
| **后端架构** | FastAPI + SQLAlchemy + asyncpg + Redis |
| **AI 服务** | AIService 类处理意图识别、实体提取、RAG 检索、LLM 调用 |
| **RAG 服务** | MVP 阶段用关键词匹配，暂不使用 Milvus |
| **前端架构** | uni-app + Vue3 + Pinia + Element Plus |
| **核心页面** | 对话首页（ChatBubble、VoiceInput、QuickInput） |
| **部署方案** | Docker + docker-compose 一键部署 |
| **测试策略** | pytest 单元测试 + API 集成测试 |

---

#### 关键代码结构

```
后端核心模块：
- app/main.py：FastAPI 入口
- app/services/ai_service.py：AI 对话核心逻辑
- app/services/rag_service.py：RAG 检索服务
- app/services/voice_service.py：语音服务
- app/api/ai.py：AI 对话接口

前端核心模块：
- pages/index/index.vue：对话首页
- stores/chat.js：对话状态管理
- api/ai.js：AI 接口调用
```

---

#### 技术决策

| 决策 | 选项 | 理由 |
|------|------|------|
| 向量数据库 | MVP 暂不用 | 先用关键词+RAG 简化方案验证 |
| 移动端 | 微信小程序优先 | 用户基数大，中老年使用率高 |
| 部署 | Docker | 一键部署，环境一致 |

---

### 对话 1：商业计划书需求分析

**日期：** 2026-03-20
**对话主题：** 将商业计划书转化为产品需求开发文档

---

#### 用户原始输入

用户提供了蓝诺 (GlucoEase) 的完整商业计划书，包含：
- 项目概述：AI 驱动的无感化糖尿病健康伙伴
- 市场痛点：录入疲劳、理解断层、情感缺失、数字鸿沟
- 解决方案：意图驱动无感记录、预测性干预曲线、乡音共情管家
- 技术架构：Vue3 + FastAPI + DeepSeek + 字节火山引擎
- 商业模式：会员订阅 + 耗材分销 + 医疗协作
- 落地路线图：M1(MVP) → M2(公测) → M3(规模化)
- 融资计划：种子轮 ¥50-100 万

---

#### 提炼重点

| 类别 | 重点内容 |
|------|----------|
| **产品定位** | AI 对话式糖尿病管理，消除控糖负担 |
| **核心差异化** | "对话即记录" vs 传统表单填写；方言支持；情感 AI |
| **目标用户** | 中老年（50-65岁，50%）、职场人群（30-50岁，35%）、高龄患者（65+，15%） |
| **技术栈** | Vue3 + Vite + Element Plus + uni-app / FastAPI / PostgreSQL + Redis + Milvus / DeepSeek-V3 + 火山引擎 ASR/TTS |
| **MVP 范围** | 对话录入血糖、对话记录饮食、历史查询、血糖曲线展示 |
| **融资需求** | ¥50-100 万（种子轮） |

---

## 2. 项目文档清单

| 文档 | 路径 | 说明 |
|------|------|------|
| PRD 主文档 | `docs/PRD.md` | 产品需求汇总，主入口 |
| 产品简报 | `docs/product-brief/glucoease-product-brief.md` | 用户画像、问题验证、功能范围 |
| 市场调研 | `docs/research/market-research.md` | 市场规模 200 亿、竞品分析 |
| 技术可行性 | `docs/research/technical-feasibility.md` | 技术架构、风险评估 |
| 用户故事 | `docs/user-stories/user-stories.md` | 5 Epic、18 用户故事 |
| 技术需求 | `docs/requirements/technical-requirements.md` | API 设计、数据库设计 |
| **技术实现方案** | `docs/technical-implementation-plan.md` | 详细代码实现、Docker 部署 |

---

## 3. 项目核心决策

### 3.1 技术选型

| 层级 | 选型 | 理由 |
|------|------|------|
| 前端 | Vue3 + Vite + Element Plus + uni-app | 响应式、中老年大字版适配 |
| 后端 | FastAPI | Python AI 集成便捷 |
| 数据库 | PostgreSQL | JSON 支持好 |
| 缓存 | Redis | 会话缓存 |
| 向量库 | Milvus | RAG 向量检索 |
| LLM | DeepSeek-V3 | 成本低、中文理解好 |
| 语音 | 火山引擎 | 方言支持好 |

### 3.2 MVP 迭代计划

| Sprint | 时长 | 交付内容 | 故事点 |
|--------|------|----------|--------|
| Sprint 1 | 2 周 | 用户注册登录 + 个人信息设置 | 5 |
| Sprint 2 | 2 周 | 文字对话录入血糖 + 饮食 | 8 |
| Sprint 3 | 2 周 | 语音录入 + 历史查询 | 10 |
| Sprint 4 | 2 周 | 食物查询 + 血糖曲线 | 8 |
| Sprint 5 | 2 周 | 集成测试 + MVP 交付 | - |

**总计：31 故事点，10 周**

---

## 4. 关键指标

### 4.1 产品指标

| 指标 | M1 目标 | M3 目标 |
|------|---------|---------|
| DAU | 1,000 | 50,000 |
| D7 留存 | 40% | 60% |
| D30 留存 | 20% | 40% |
| 单用户对话次数/周 | 10 | 25 |

### 4.2 业务指标

| 指标 | M3 目标 |
|------|---------|
| 付费转化率 | 5% |
| MPU | 5,000 |
| CAC | ¥50 |
| LTV | ¥300 |

---

## 5. 风险登记

| 风险 | 概率 | 影响 | 应对 |
|------|------|------|------|
| LLM 幻觉导致错误建议 | 中 | 高 | RAG 知识库约束 + 免责声明 |
| 中老年学习成本高 | 高 | 中 | 家庭共管、子女辅助 |
| 大厂入局 | 高 | 中 | 快速迭代、方言护城河 |
| 监管收紧 | 中 | 高 | 合规架构、定位健康助手 |

---

## 6. 待办事项

| 优先级 | 事项 | 状态 |
|--------|------|------|
| P0 | 启动后端项目初始化 | 待开始 |
| P0 | 启动前端项目初始化 | 待开始 |
| P1 | 接入 DeepSeek API | 待开始 |
| P1 | 接入火山引擎 ASR/TTS | 待开始 |
| P1 | 搭建 RAG 知识库 | 待开始 |
| P2 | Sprint 1 启动 | 待开始 |

---

## 7. 进度跟踪

> 文档位置：`docs/technical-implementation-plan.md` 第 10 节

| Sprint | 任务 | 完成度 | 状态 |
|--------|------|--------|------|
| Sprint 1 | 用户模块 | 0% | ⏳ 待开始 |
| Sprint 2 | 文字对话录入 | 0% | ⏳ 待开始 |
| Sprint 3 | 语音录入 + 历史查询 | 0% | ⏳ 待开始 |
| Sprint 4 | 食物查询 + 血糖曲线 | 0% | ⏳ 待开始 |
| Sprint 5 | 集成测试 + 优化 | 0% | ⏳ 待开始 |
| **MVP** | **总计** | **0%** | **⏳ 待开始** |

**更新方式：** 每次迭代完成后，在 `technical-implementation-plan.md` 中更新对应任务状态为 ✅

---

## 8. 会议纪要模板

### 对话记录模板

```
### 对话 N：[主题]

**日期：** YYYY-MM-DD
**对话时长：** X 分钟

#### 用户输入
[简要描述]

#### AI 输出
[简要描述]

#### 提炼重点
- 决策：
- 结论：
- 待办：
```

---

## 9. 备注

- 本文档由 AI 助手维护
- 每次对话结束后更新
- 重点提炼遵循"结论先行"原则
- 待办事项使用 TodoWrite 跟踪

---

**下次更新预计：** 用户下次对话后
