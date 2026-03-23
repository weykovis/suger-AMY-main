<template>
  <view class="history-page">
    <view class="tabs">
      <view 
        :class="['tab', activeTab === 'blood' ? 'active' : '']" 
        @tap="activeTab = 'blood'"
      >
        <text>血糖记录</text>
      </view>
      <view 
        :class="['tab', activeTab === 'meal' ? 'active' : '']" 
        @tap="activeTab = 'meal'"
      >
        <text>饮食记录</text>
      </view>
    </view>

    <view v-if="activeTab === 'blood'" class="content">
      <view v-if="bloodLoading" class="loading">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="bloodRecords.length === 0" class="empty">
        <text>暂无血糖记录</text>
      </view>
      
      <view v-else class="record-list">
        <view 
          v-for="record in bloodRecords" 
          :key="record.id" 
          class="record-item"
          :class="getValueClass(record.value)"
        >
          <view class="record-main">
            <view class="record-value">
              <text class="value">{{ record.value }}</text>
              <text class="unit">{{ record.unit }}</text>
            </view>
            <view class="record-info">
              <text class="type">{{ getTypeText(record.record_type) }}</text>
              <text class="time">{{ formatTime(record.recorded_at) }}</text>
            </view>
          </view>
          <view class="record-status">
            <text>{{ getStatusText(record.value) }}</text>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="content">
      <view v-if="mealLoading" class="loading">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="mealRecords.length === 0" class="empty">
        <text>暂无饮食记录</text>
      </view>
      
      <view v-else class="record-list">
        <view 
          v-for="record in mealRecords" 
          :key="record.id" 
          class="record-item meal-item"
        >
          <view class="record-main">
            <view class="meal-type">
              <text>{{ getMealTypeText(record.meal_type) }}</text>
            </view>
            <view class="record-info">
              <text class="time">{{ formatTime(record.recorded_at) }}</text>
              <text v-if="record.total_carbs" class="carbs">
                碳水: {{ record.total_carbs }}g
              </text>
            </view>
          </view>
          <view v-if="record.foods && record.foods.length > 0" class="food-list">
            <view v-for="food in record.foods" :key="food.id" class="food-item">
              <text>{{ food.food_name }}</text>
              <text v-if="food.amount" class="amount">{{ food.amount }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { api } from '@/utils/request'

const activeTab = ref('blood')
const bloodRecords = ref([])
const mealRecords = ref([])
const bloodLoading = ref(false)
const mealLoading = ref(false)

const loadBloodRecords = async () => {
  bloodLoading.value = true
  try {
    const res = await api.get('/api/blood-sugar', { params: { page: 1, page_size: 50 } })
    bloodRecords.value = res.items || []
  } catch (error) {
    console.error('Load blood records error:', error)
  } finally {
    bloodLoading.value = false
  }
}

const loadMealRecords = async () => {
  mealLoading.value = true
  try {
    const res = await api.get('/api/meal', { params: { page: 1, page_size: 50 } })
    mealRecords.value = res.items || []
  } catch (error) {
    console.error('Load meal records error:', error)
  } finally {
    mealLoading.value = false
  }
}

const getValueClass = (value) => {
  const v = parseFloat(value)
  if (v < 3.9) return 'low'
  if (v > 10.0) return 'high'
  return 'normal'
}

const getStatusText = (value) => {
  const v = parseFloat(value)
  if (v < 3.9) return '偏低'
  if (v > 10.0) return '偏高'
  return '正常'
}

const getTypeText = (type) => {
  const map = {
    fasting: '空腹',
    breakfast_after: '早餐后',
    lunch_after: '午餐后',
    dinner_after: '晚餐后',
    bedtime: '睡前',
    other: '其他'
  }
  return map[type] || type
}

const getMealTypeText = (type) => {
  const map = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '零食',
    other: '其他'
  }
  return map[type] || type
}

const formatTime = (timeStr) => {
  const date = new Date(timeStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${month}月${day}日 ${hour}:${minute}`
}

onMounted(() => {
  loadBloodRecords()
})

watch(activeTab, (newVal) => {
  if (newVal === 'blood' && bloodRecords.value.length === 0) {
    loadBloodRecords()
  } else if (newVal === 'meal' && mealRecords.value.length === 0) {
    loadMealRecords()
  }
})
</script>

<style lang="scss" scoped>
.history-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.tabs {
  display: flex;
  background: white;
  padding: 20rpx;
  
  .tab {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    border-radius: 40rpx;
    
    text {
      font-size: 28rpx;
      color: #666;
    }
    
    &.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      
      text {
        color: white;
      }
    }
  }
}

.content {
  padding: 20rpx;
}

.loading, .empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
}

.record-list {
  .record-item {
    background: white;
    border-radius: 20rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    
    &.low {
      border-left: 6rpx solid #f56c6c;
    }
    
    &.high {
      border-left: 6rpx solid #e6a23c;
    }
    
    &.normal {
      border-left: 6rpx solid #67c23a;
    }
    
    .record-main {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .record-value {
        .value {
          font-size: 48rpx;
          font-weight: bold;
          color: #333;
        }
        
        .unit {
          font-size: 24rpx;
          color: #999;
          margin-left: 8rpx;
        }
      }
      
      .record-info {
        text-align: right;
        
        .type {
          font-size: 28rpx;
          color: #333;
          display: block;
        }
        
        .time {
          font-size: 24rpx;
          color: #999;
          display: block;
          margin-top: 8rpx;
        }
        
        .carbs {
          font-size: 24rpx;
          color: #667eea;
          display: block;
          margin-top: 8rpx;
        }
      }
    }
    
    .record-status {
      margin-top: 16rpx;
      padding-top: 16rpx;
      border-top: 1rpx solid #f0f0f0;
      
      text {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .meal-type {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
    
    .food-list {
      margin-top: 20rpx;
      padding-top: 20rpx;
      border-top: 1rpx solid #f0f0f0;
      
      .food-item {
        display: flex;
        justify-content: space-between;
        padding: 10rpx 0;
        
        text {
          font-size: 26rpx;
          color: #666;
        }
        
        .amount {
          color: #999;
        }
      }
    }
  }
}
</style>
