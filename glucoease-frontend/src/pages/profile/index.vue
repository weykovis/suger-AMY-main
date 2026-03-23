<template>
  <view class="profile-page">
    <view class="user-card">
      <view class="avatar">
        <text class="avatar-text">{{ avatarText }}</text>
      </view>
      <view class="user-info">
        <text class="nickname">{{ userInfo?.nickname || '用户' }}</text>
        <text class="phone">{{ maskedPhone }}</text>
      </view>
    </view>

    <view class="settings-card">
      <view class="card-title">健康设置</view>
      
      <view class="setting-item">
        <text class="setting-label">糖尿病类型</text>
        <picker 
          mode="selector" 
          :range="diabetesTypes" 
          range-key="label"
          :value="diabetesTypeIndex"
          @change="onDiabetesTypeChange"
        >
          <view class="setting-value">
            <text>{{ diabetesTypes[diabetesTypeIndex].label }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <view class="setting-item">
        <text class="setting-label">目标血糖范围</text>
        <view class="range-inputs">
          <input 
            class="range-input" 
            type="digit"
            v-model="targetLow"
            placeholder="下限"
          />
          <text class="range-separator">-</text>
          <input 
            class="range-input" 
            type="digit"
            v-model="targetHigh"
            placeholder="上限"
          />
          <text class="range-unit">mmol/L</text>
        </view>
      </view>

      <view class="setting-item">
        <text class="setting-label">语言偏好</text>
        <picker 
          mode="selector" 
          :range="dialects" 
          range-key="label"
          :value="dialectIndex"
          @change="onDialectChange"
        >
          <view class="setting-value">
            <text>{{ dialects[dialectIndex].label }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>
    </view>

    <view class="settings-card">
      <view class="card-title">个人信息</view>
      
      <view class="setting-item">
        <text class="setting-label">昵称</text>
        <input 
          class="setting-input" 
          v-model="nickname"
          placeholder="请输入昵称"
          maxlength="20"
        />
      </view>
    </view>

    <view class="save-btn" :class="{ disabled: !hasChanges || saving }" @tap="handleSave">
      <text v-if="!saving">保存</text>
      <text v-else>保存中...</text>
    </view>

    <view class="logout-btn" @tap="handleLogout">
      <text>退出登录</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)

const avatarText = computed(() => {
  const name = userInfo.value?.nickname || userInfo.value?.phone || '用'
  return name.charAt(0).toUpperCase()
})

const maskedPhone = computed(() => {
  const phone = userInfo.value?.phone || ''
  if (phone.length === 11) {
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
  }
  return phone
})

const diabetesTypes = [
  { value: 'type1', label: '1型糖尿病' },
  { value: 'type2', label: '2型糖尿病' },
  { value: 'gestational', label: '妊娠糖尿病' },
  { value: 'other', label: '其他类型' }
]

const dialects = [
  { value: 'mandarin', label: '普通话' },
  { value: 'cantonese', label: '粤语' },
  { value: 'sichuan', label: '四川话' }
]

const diabetesTypeIndex = ref(1)
const dialectIndex = ref(0)
const targetLow = ref('3.9')
const targetHigh = ref('7.0')
const nickname = ref('')
const saving = ref(false)

const originalData = ref({})

const hasChanges = computed(() => {
  return nickname.value !== (originalData.value.nickname || '') ||
         diabetesTypes[diabetesTypeIndex.value].value !== originalData.value.diabetes_type ||
         parseFloat(targetLow.value) !== originalData.value.target_low ||
         parseFloat(targetHigh.value) !== originalData.value.target_high ||
         dialects[dialectIndex.value].value !== originalData.value.dialect
})

const onDiabetesTypeChange = (e) => {
  diabetesTypeIndex.value = e.detail.value
}

const onDialectChange = (e) => {
  dialectIndex.value = e.detail.value
}

const loadUserInfo = async () => {
  try {
    const data = await userStore.getProfile()
    nickname.value = data.nickname || ''
    targetLow.value = String(data.target_low || 3.9)
    targetHigh.value = String(data.target_high || 7.0)
    
    const typeIndex = diabetesTypes.findIndex(t => t.value === data.diabetes_type)
    diabetesTypeIndex.value = typeIndex >= 0 ? typeIndex : 1
    
    const dialectIdx = dialects.findIndex(d => d.value === data.dialect)
    dialectIndex.value = dialectIdx >= 0 ? dialectIdx : 0
    
    originalData.value = {
      nickname: data.nickname || '',
      diabetes_type: data.diabetes_type,
      target_low: parseFloat(targetLow.value),
      target_high: parseFloat(targetHigh.value),
      dialect: data.dialect
    }
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

const handleSave = async () => {
  if (!hasChanges.value || saving.value) return
  
  const low = parseFloat(targetLow.value)
  const high = parseFloat(targetHigh.value)
  
  if (isNaN(low) || isNaN(high)) {
    uni.showToast({ title: '请输入有效的血糖值', icon: 'none' })
    return
  }
  
  if (low >= high) {
    uni.showToast({ title: '下限必须小于上限', icon: 'none' })
    return
  }
  
  saving.value = true
  
  try {
    await userStore.updateProfile({
      nickname: nickname.value,
      diabetes_type: diabetesTypes[diabetesTypeIndex.value].value,
      target_low: low,
      target_high: high,
      dialect: dialects[dialectIndex.value].value
    })
    
    uni.showToast({ title: '保存成功', icon: 'success' })
    
    originalData.value = {
      nickname: nickname.value,
      diabetes_type: diabetesTypes[diabetesTypeIndex.value].value,
      target_low: low,
      target_high: high,
      dialect: dialects[dialectIndex.value].value
    }
  } catch (error) {
    uni.showToast({ title: error.message || '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  
  .avatar {
    width: 120rpx;
    height: 120rpx;
    background: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 30rpx;
    
    .avatar-text {
      font-size: 48rpx;
      font-weight: bold;
      color: #667eea;
    }
  }
  
  .user-info {
    flex: 1;
    
    .nickname {
      font-size: 36rpx;
      font-weight: bold;
      color: white;
      display: block;
      margin-bottom: 10rpx;
    }
    
    .phone {
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

.settings-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #eee;
  }
  
  .setting-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .setting-label {
      font-size: 30rpx;
      color: #333;
      width: 200rpx;
    }
    
    .setting-value {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      
      text {
        font-size: 30rpx;
        color: #666;
      }
      
      .arrow {
        margin-left: 10rpx;
        color: #999;
        font-size: 32rpx;
      }
    }
    
    .setting-input {
      flex: 1;
      text-align: right;
      font-size: 30rpx;
      color: #333;
    }
    
    .range-inputs {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      
      .range-input {
        width: 120rpx;
        height: 60rpx;
        background: #f5f5f5;
        border-radius: 10rpx;
        text-align: center;
        font-size: 28rpx;
      }
      
      .range-separator {
        margin: 0 16rpx;
        color: #999;
      }
      
      .range-unit {
        margin-left: 16rpx;
        font-size: 26rpx;
        color: #999;
      }
    }
  }
}

.save-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  height: 100rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  font-weight: bold;
  margin-top: 40rpx;
  
  &.disabled {
    opacity: 0.5;
  }
}

.logout-btn {
  text-align: center;
  margin-top: 30rpx;
  padding: 30rpx;
  
  text {
    color: #ff4d4f;
    font-size: 30rpx;
  }
}
</style>
