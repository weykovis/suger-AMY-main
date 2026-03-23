<template>
  <view class="trend-page">
    <view class="period-tabs">
      <view 
        v-for="period in periods" 
        :key="period.value"
        :class="['period-tab', selectedPeriod === period.value ? 'active' : '']"
        @tap="selectedPeriod = period.value"
      >
        <text>{{ period.label }}</text>
      </view>
    </view>

    <view v-if="loading" class="loading">
      <text>加载中...</text>
    </view>

    <view v-else class="content">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-value">{{ stats.avg_value || '--' }}</text>
          <text class="stat-label">平均值</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.in_range_rate || 0 }}%</text>
          <text class="stat-label">达标率</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.total_count || 0 }}</text>
          <text class="stat-label">记录次数</text>
        </view>
      </view>

      <view class="range-card">
        <view class="range-item">
          <text class="range-label">最低值</text>
          <text class="range-value low">{{ stats.min_value || '--' }}</text>
        </view>
        <view class="range-item">
          <text class="range-label">最高值</text>
          <text class="range-value high">{{ stats.max_value || '--' }}</text>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">血糖趋势</text>
        <view class="chart-container">
          <canvas 
            type="2d"
            id="trendChart"
            canvas-id="trendChart"
            class="chart-canvas"
            @ready="onCanvasReady"
          ></canvas>
        </view>
      </view>

      <view class="tips-card">
        <text class="tips-title">💡 健康提示</text>
        <view class="tips-content">
          <text v-if="stats.in_range_rate >= 70">您的血糖控制良好，继续保持！</text>
          <text v-else-if="stats.in_range_rate >= 50">血糖控制还有提升空间，建议注意饮食和运动。</text>
          <text v-else>血糖波动较大，建议咨询医生调整方案。</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import { api } from '@/utils/request'

const periods = [
  { label: '7天', value: 7 },
  { label: '14天', value: 14 },
  { label: '30天', value: 30 }
]

const selectedPeriod = ref(7)
const loading = ref(false)
const trendData = ref(null)
const stats = ref({})
const canvasNode = ref(null)

const loadTrendData = async () => {
  loading.value = true
  try {
    const res = await api.get('/api/blood-sugar/trend/overview', {
      days: selectedPeriod.value
    })
    trendData.value = res
    stats.value = res.stats || {}
    
    await nextTick()
    if (canvasNode.value) {
      drawChart(res.points || [])
    }
  } catch (error) {
    console.error('Load trend data error:', error)
  } finally {
    loading.value = false
  }
}

const onCanvasReady = (e) => {
  canvasNode.value = e.detail.node
  if (trendData.value && trendData.value.points) {
    drawChart(trendData.value.points)
  }
}

const drawChart = (points) => {
  if (!canvasNode.value) return
  
  const canvas = canvasNode.value
  const ctx = canvas.getContext('2d')
  
  const dpr = uni.getSystemInfoSync().pixelRatio || 1
  const width = uni.getSystemInfoSync().windowWidth - 80
  const height = 200
  
  canvas.width = width * dpr
  canvas.height = height * dpr
  ctx.scale(dpr, dpr)
  
  ctx.clearRect(0, 0, width, height)
  
  const validPoints = points.filter(p => p.count > 0)
  if (validPoints.length === 0) {
    ctx.font = '14px sans-serif'
    ctx.fillStyle = '#999'
    ctx.textAlign = 'center'
    ctx.fillText('暂无数据', width / 2, height / 2)
    return
  }
  
  const maxVal = Math.max(...validPoints.map(p => p.max_value), 10)
  const minVal = Math.min(...validPoints.map(p => p.min_value), 4)
  const range = maxVal - minVal || 1
  
  const padding = 30
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 1
  
  for (let i = 0; i <= 4; i++) {
    const y = padding + (chartHeight / 4) * i
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(width - padding, y)
    ctx.stroke()
  }
  
  const gradient = ctx.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, '#667eea')
  gradient.addColorStop(1, '#764ba2')
  
  ctx.strokeStyle = gradient
  ctx.lineWidth = 2
  ctx.beginPath()
  
  validPoints.forEach((point, index) => {
    const x = padding + (chartWidth / (points.length - 1 || 1)) * points.indexOf(point)
    const y = padding + chartHeight - ((point.avg_value - minVal) / range) * chartHeight
    
    if (index === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })
  
  ctx.stroke()
  
  validPoints.forEach((point, index) => {
    const x = padding + (chartWidth / (points.length - 1 || 1)) * points.indexOf(point)
    const y = padding + chartHeight - ((point.avg_value - minVal) / range) * chartHeight
    
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, 2 * Math.PI)
    ctx.fillStyle = '#667eea'
    ctx.fill()
  })
}

onMounted(() => {
  loadTrendData()
})

watch(selectedPeriod, () => {
  loadTrendData()
})
</script>

<style lang="scss" scoped>
.trend-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.period-tabs {
  display: flex;
  background: white;
  padding: 20rpx;
  gap: 20rpx;
  
  .period-tab {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    border-radius: 40rpx;
    background: #f5f5f5;
    
    text {
      font-size: 26rpx;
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

.loading {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
}

.stats-card {
  display: flex;
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .stat-item {
    flex: 1;
    text-align: center;
    
    .stat-value {
      font-size: 40rpx;
      font-weight: bold;
      color: #333;
      display: block;
    }
    
    .stat-label {
      font-size: 24rpx;
      color: #999;
      display: block;
      margin-top: 8rpx;
    }
  }
  
  .stat-divider {
    width: 1rpx;
    background: #f0f0f0;
    margin: 0 20rpx;
  }
}

.range-card {
  display: flex;
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .range-item {
    flex: 1;
    text-align: center;
    
    .range-label {
      font-size: 24rpx;
      color: #999;
      display: block;
    }
    
    .range-value {
      font-size: 36rpx;
      font-weight: bold;
      display: block;
      margin-top: 8rpx;
      
      &.low {
        color: #67c23a;
      }
      
      &.high {
        color: #f56c6c;
      }
    }
  }
}

.chart-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .chart-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 20rpx;
  }
  
  .chart-container {
    width: 100%;
    height: 400rpx;
    
    .chart-canvas {
      width: 100%;
      height: 100%;
    }
  }
}

.tips-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  
  .tips-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 16rpx;
  }
  
  .tips-content {
    text {
      font-size: 26rpx;
      color: #666;
      line-height: 1.6;
    }
  }
}
</style>
