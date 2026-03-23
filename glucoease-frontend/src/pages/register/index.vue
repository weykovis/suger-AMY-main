<template>
  <view class="register-page">
    <view class="register-header">
      <text class="title">设置密码</text>
      <text class="subtitle">设置密码后可使用密码登录</text>
    </view>

    <view class="register-form">
      <view class="form-item">
        <view class="input-wrapper">
          <text class="input-icon">🔑</text>
          <input 
            class="input-field" 
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            placeholder="请输入密码（至少6位）"
            maxlength="20"
            @input="checkPasswordStrength"
          />
          <view class="toggle-password" @tap="showPassword = !showPassword">
            <text>{{ showPassword ? '🙈' : '👁️' }}</text>
          </view>
        </view>
        <view class="strength-tip" v-if="password">
          <view class="strength-bar">
            <view 
              class="strength-fill" 
              :class="strengthClass"
              :style="{ width: strengthWidth }"
            ></view>
          </view>
          <text class="strength-text" :class="strengthClass">{{ strengthText }}</text>
        </view>
      </view>

      <view class="form-item">
        <view class="input-wrapper">
          <text class="input-icon">🔐</text>
          <input 
            class="input-field" 
            :type="showConfirmPassword ? 'text' : 'password'"
            v-model="confirmPassword"
            placeholder="请再次输入密码"
            maxlength="20"
          />
          <view class="toggle-password" @tap="showConfirmPassword = !showConfirmPassword">
            <text>{{ showConfirmPassword ? '🙈' : '👁️' }}</text>
          </view>
        </view>
        <text class="error-tip" v-if="confirmPassword && password !== confirmPassword">
          两次密码输入不一致
        </text>
      </view>

      <view class="register-btn" 
        :class="{ disabled: !canSubmit }" 
        @tap="handleSubmit"
      >
        <text v-if="!loading">完成</text>
        <text v-else>设置中...</text>
      </view>

      <view class="skip-btn" @tap="handleSkip">
        <text>跳过</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const loading = ref(false)
const strength = ref(0)

const checkPasswordStrength = () => {
  let score = 0
  if (password.value.length >= 6) score++
  if (password.value.length >= 10) score++
  if (/[A-Z]/.test(password.value)) score++
  if (/[0-9]/.test(password.value)) score++
  if (/[^A-Za-z0-9]/.test(password.value)) score++
  strength.value = Math.min(score, 3)
}

const strengthClass = computed(() => {
  if (strength.value === 0) return 'weak'
  if (strength.value === 1) return 'weak'
  if (strength.value === 2) return 'medium'
  return 'strong'
})

const strengthWidth = computed(() => {
  return `${(strength.value / 3) * 100}%`
})

const strengthText = computed(() => {
  if (strength.value === 0) return '弱'
  if (strength.value === 1) return '弱'
  if (strength.value === 2) return '中'
  return '强'
})

const canSubmit = computed(() => {
  return password.value.length >= 6 && 
         password.value === confirmPassword.value &&
         !loading.value
})

const handleSubmit = async () => {
  if (!canSubmit.value) return
  
  loading.value = true
  
  try {
    await userStore.setPassword(password.value)
    uni.showToast({ title: '密码设置成功', icon: 'success' })
    setTimeout(() => {
      uni.switchTab({ url: '/pages/index/index' })
    }, 1000)
  } catch (error) {
    uni.showToast({ title: error.message || '设置失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSkip = () => {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0 40rpx;
}

.register-header {
  padding-top: 120rpx;
  text-align: center;
  margin-bottom: 60rpx;
  
  .title {
    font-size: 48rpx;
    font-weight: bold;
    color: white;
    display: block;
    margin-bottom: 20rpx;
  }
  
  .subtitle {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.register-form {
  background: white;
  border-radius: 30rpx;
  padding: 50rpx 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
  
  .form-item {
    margin-bottom: 30rpx;
    
    .input-wrapper {
      display: flex;
      align-items: center;
      background: #f5f5f5;
      border-radius: 20rpx;
      padding: 0 30rpx;
      height: 100rpx;
      
      .input-icon {
        font-size: 40rpx;
        margin-right: 20rpx;
      }
      
      .input-field {
        flex: 1;
        font-size: 32rpx;
        height: 100%;
      }
      
      .toggle-password {
        padding: 10rpx;
      }
    }
    
    .strength-tip {
      display: flex;
      align-items: center;
      margin-top: 16rpx;
      
      .strength-bar {
        flex: 1;
        height: 8rpx;
        background: #eee;
        border-radius: 4rpx;
        overflow: hidden;
        
        .strength-fill {
          height: 100%;
          transition: width 0.3s;
          
          &.weak { background: #ff4d4f; }
          &.medium { background: #faad14; }
          &.strong { background: #52c41a; }
        }
      }
      
      .strength-text {
        margin-left: 16rpx;
        font-size: 24rpx;
        
        &.weak { color: #ff4d4f; }
        &.medium { color: #faad14; }
        &.strong { color: #52c41a; }
      }
    }
    
    .error-tip {
      color: #ff4d4f;
      font-size: 24rpx;
      margin-top: 10rpx;
    }
  }
  
  .register-btn {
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
  
  .skip-btn {
    text-align: center;
    margin-top: 30rpx;
    color: #999;
    font-size: 28rpx;
    padding: 20rpx;
  }
}
</style>
