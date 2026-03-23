<template>
  <view class="food-page">
    <view class="search-area">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input 
          v-model="searchFood" 
          placeholder="输入食物名称，如：米饭、苹果"
          placeholder-class="placeholder"
          @confirm="searchFoodInfo"
        />
        <view v-if="searchFood" class="clear-btn" @tap="clearSearch">
          <text>✕</text>
        </view>
      </view>
      <view class="search-btn" @tap="searchFoodInfo">
        <text>查询</text>
      </view>
    </view>

    <view v-if="loading" class="loading">
      <text>查询中...</text>
    </view>

    <view v-else-if="foodInfo" class="food-info-card">
      <view class="food-header">
        <text class="food-name">{{ foodInfo.food }}</text>
        <view class="gi-tag" :class="getGiClass(foodInfo.gi)">
          <text>{{ foodInfo.gi }}</text>
        </view>
      </view>
      
      <view class="food-details">
        <view class="detail-item">
          <text class="detail-label">碳水化合物：</text>
          <text class="detail-value">{{ foodInfo.carbs }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">食物分类：</text>
          <text class="detail-value">{{ foodInfo.category }}</text>
        </view>
        <view class="detail-item suggestion">
          <text class="detail-label">饮食建议：</text>
          <text class="detail-value">{{ foodInfo.suggestion }}</text>
        </view>
      </view>
    </view>

    <view v-else-if="error" class="error-card">
      <text class="error-text">{{ error }}</text>
    </view>

    <view v-else class="welcome-card">
      <text class="welcome-title">食物营养查询</text>
      <text class="welcome-subtitle">输入食物名称，查询 GI 值和营养信息</text>
      <view class="food-suggestions">
        <view 
          v-for="(food, index) in suggestionFoods" 
          :key="index"
          class="suggestion-item"
          @tap="selectFood(food)"
        >
          <text>{{ food }}</text>
        </view>
      </view>
    </view>

    <view class="history-section">
      <text class="section-title">最近查询</text>
      <view v-if="searchHistory.length > 0" class="history-list">
        <view 
          v-for="(item, index) in searchHistory" 
          :key="index"
          class="history-item"
          @tap="selectFood(item)"
        >
          <text>{{ item }}</text>
          <text class="delete-btn" @tap.stop="deleteHistory(index)">✕</text>
        </view>
      </view>
      <text v-else class="empty-text">暂无查询历史</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/request'

const searchFood = ref('')
const foodInfo = ref(null)
const loading = ref(false)
const error = ref('')
const searchHistory = ref([])

const suggestionFoods = [
  '米饭', '面条', '馒头', '苹果', '香蕉', 
  '西瓜', '牛奶', '鸡蛋', '鸡肉', '鱼肉'
]

onMounted(() => {
  loadSearchHistory()
})

const loadSearchHistory = () => {
  const history = uni.getStorageSync('foodSearchHistory') || []
  searchHistory.value = history
}

const saveSearchHistory = (food) => {
  let history = uni.getStorageSync('foodSearchHistory') || []
  history = history.filter(item => item !== food)
  history.unshift(food)
  history = history.slice(0, 10)
  uni.setStorageSync('foodSearchHistory', history)
  searchHistory.value = history
}

const deleteHistory = (index) => {
  searchHistory.value.splice(index, 1)
  uni.setStorageSync('foodSearchHistory', searchHistory.value)
}

const selectFood = (food) => {
  searchFood.value = food
  searchFoodInfo()
}

const clearSearch = () => {
  searchFood.value = ''
  foodInfo.value = null
  error.value = ''
}

const getGiClass = (gi) => {
  if (gi < 55) return 'low-gi'
  if (gi < 70) return 'medium-gi'
  return 'high-gi'
}

const searchFoodInfo = async () => {
  const food = searchFood.value.trim()
  if (!food) {
    error.value = '请输入食物名称'
    return
  }

  loading.value = true
  error.value = ''
  
  try {
    const response = await api.get('/food/gi', { food })
    foodInfo.value = response
    saveSearchHistory(response.food)
  } catch (err) {
    error.value = err.message || '查询失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.food-page {
  padding: 20rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.search-area {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;

  .search-input {
    flex: 1;
    display: flex;
    align-items: center;
    background: white;
    border-radius: 40rpx;
    padding: 0 30rpx;
    height: 80rpx;
    margin-right: 20rpx;

    .search-icon {
      font-size: 32rpx;
      margin-right: 15rpx;
      color: #999;
    }

    input {
      flex: 1;
      font-size: 30rpx;
      height: 100%;
    }

    .placeholder {
      color: #ccc;
    }

    .clear-btn {
      margin-left: 15rpx;
      color: #999;
      font-size: 28rpx;
    }
  }

  .search-btn {
    padding: 0 40rpx;
    height: 80rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    text {
      color: white;
      font-size: 30rpx;
      font-weight: bold;
    }
  }
}

.loading {
  text-align: center;
  padding: 50rpx;
  color: #999;
  font-size: 28rpx;
}

.food-info-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;

  .food-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;

    .food-name {
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
    }

    .gi-tag {
      padding: 8rpx 20rpx;
      border-radius: 20rpx;
      font-size: 24rpx;
      font-weight: bold;

      &.low-gi {
        background: #e6f7ee;
        color: #13c2c2;
      }

      &.medium-gi {
        background: #fff7e6;
        color: #fa8c16;
      }

      &.high-gi {
        background: #fff1f0;
        color: #f5222d;
      }
    }
  }

  .food-details {
    .detail-item {
      display: flex;
      margin-bottom: 20rpx;

      .detail-label {
        font-size: 28rpx;
        color: #666;
        width: 180rpx;
      }

      .detail-value {
        flex: 1;
        font-size: 28rpx;
        color: #333;
      }

      &.suggestion {
        .detail-value {
          line-height: 1.5;
        }
      }
    }
  }
}

.error-card {
  background: #fff1f0;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;

  .error-text {
    color: #f5222d;
    font-size: 28rpx;
    text-align: center;
  }
}

.welcome-card {
  background: white;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  text-align: center;

  .welcome-title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 15rpx;
    display: block;
  }

  .welcome-subtitle {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 40rpx;
    display: block;
  }

  .food-suggestions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;

    .suggestion-item {
      background: #f5f5f5;
      padding: 15rpx 30rpx;
      border-radius: 20rpx;
      margin: 10rpx;
      font-size: 26rpx;
      color: #667eea;
    }
  }
}

.history-section {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    display: block;
  }

  .history-list {
    .history-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      text {
        font-size: 28rpx;
        color: #666;
      }

      .delete-btn {
        color: #999;
        font-size: 24rpx;
      }
    }
  }

  .empty-text {
    text-align: center;
    color: #999;
    font-size: 26rpx;
    padding: 30rpx 0;
  }
}
</style>