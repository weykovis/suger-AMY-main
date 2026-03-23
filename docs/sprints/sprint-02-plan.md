# 蓝诺 (GlucoEase) Sprint 2 详细计划

**Sprint 编号：** Sprint 2
**Sprint 名称：** 文字对话录入
**计划周期：** 2026-03-20 至 2026-04-03（2 周）
**Sprint 目标：** 完成文字对话录入血糖和饮食的核心功能

---

## 1. Sprint 目标

**Sprint Goal：** 用户能够通过文字对话方式录入血糖和饮食数据

**成功标准：**
- 用户能够通过对话录入血糖数据
- 用户能够通过对话录入饮食数据
- AI 能够识别用户意图并提取实体
- AI 能够给出温暖、有帮助的回复
- 前端对话页面正常工作

---

## 2. Sprint 2 故事清单

### 2.1 故事汇总

| 故事编号 | 故事名称 | Epic | 故事点 | 优先级 | 状态 |
|----------|----------|------|--------|--------|------|
| STORY-201 | 血糖数据模型 | EPIC-1 | 3 | P0 | 待开始 |
| STORY-202 | 饮食数据模型 | EPIC-2 | 3 | P0 | 待开始 |
| STORY-203 | 血糖录入 API | EPIC-1 | 3 | P0 | 待开始 |
| STORY-204 | 饮食录入 API | EPIC-2 | 3 | P0 | 待开始 |
| STORY-205 | AI 服务核心 | EPIC-3 | 8 | P0 | 待开始 |
| STORY-206 | AI 对话 API | EPIC-3 | 5 | P0 | 待开始 |
| STORY-207 | 前端对话页 | EPIC-3 | 8 | P0 | 待开始 |

**Sprint 2 总计：** 7 个故事，33 故事点

---

## 3. 技术实现要点

### 3.1 数据模型

**BloodSugar 表：**
- id, user_id, value, unit, record_type, recorded_at, source, meal_id

**Meal 表：**
- id, user_id, meal_type, recorded_at, total_carbs

**MealFood 表：**
- id, meal_id, food_name, amount, carbs

### 3.2 AI 服务

- 意图识别：record_blood_sugar, record_meal, query_blood_sugar, query_nutrition, etc.
- 实体提取：blood_sugar_value, food_name, food_amount, time_reference
- RAG 检索：食物 GI 值、饮食建议、血糖控制知识

### 3.3 API 设计

```
POST /api/blood-sugar      # 录入血糖
GET  /api/blood-sugar      # 查询血糖记录
POST /api/meal             # 录入饮食
GET  /api/meal             # 查询饮食记录
POST /api/ai/chat          # AI 对话
```

---

## 4. 完成标准

- [ ] 血糖数据能够正确存储和查询
- [ ] 饮食数据能够正确存储和查询
- [ ] AI 能够正确识别录入意图
- [ ] AI 能够正确提取血糖值和食物名称
- [ ] 前端对话页面能够正常发送消息和显示回复
