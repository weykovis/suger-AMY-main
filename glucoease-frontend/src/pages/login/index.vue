<template>
  <view class="login-page">
    <view class="login-header">
      <view class="logo">
        <text class="logo-text">蓝诺</text>
      </view>
      <text class="slogan">您的糖尿病管理助手</text>
    </view>

    <view class="login-form">
      <view class="form-item">
        <view class="input-wrapper">
          <text class="input-icon">📱</text>
          <input 
            class="input-field" 
            type="number"
            v-model="phone"
            placeholder="请输入手机号"
            maxlength="11"
          />
        </view>
      </view>

      <view class="form-item" v-if="loginMode === 'code'">
        <view class="input-wrapper code-wrapper">
          <text class="input-icon">🔐</text>
          <input 
            class="input-field code-input" 
            type="number"
            v-model="code"
            placeholder="请输入验证码"
            maxlength="6"
          />
          <view 
            class="code-btn" 
            :class="{ disabled: countdown > 0 || !isPhoneValid }"
            @tap="handleSendCode"
          >
            <text>{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}</text>
          </view>
        </view>
      </view>

      <view class="form-item" v-if="loginMode === 'password'">
        <view class="input-wrapper">
          <text class="input-icon">🔑</text>
          <input 
            class="input-field" 
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            placeholder="请输入密码"
            maxlength="20"
          />
          <view class="toggle-password" @tap="showPassword = !showPassword">
            <text>{{ showPassword ? '🙈' : '👁️' }}</text>
          </view>
        </view>
      </view>

      <view class="login-btn" :class="{ disabled: !canLogin }" @tap="handleLogin">
        <text v-if="!loading">登录</text>
        <text v-else>登录中...</text>
      </view>

      <view class="switch-mode" @tap="switchLoginMode">
        <text>{{ loginMode === 'code' ? '密码登录' : '验证码登录' }}</text>
      </view>
    </view>

    <view class="login-footer">
      <text class="agreement">登录即表示同意《用户协议》和《隐私政策》</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const phone = ref('')
const code = ref('')
const password = ref('')
const loginMode = ref('code')
const countdown = ref(0)
const loading = ref(false)
const showPassword = ref(false)

const isPhoneValid = computed(() => /^1[3-9]\d{9}$/.test(phone.value))

const canLogin = computed(() => {
  if (!isPhoneValid.value) return false
  if (loginMode.value === 'code') {
    return /^\d{6}$/.test(code.value)
  } else {
    return password.value.length >= 6
  }
})

let timer = null

const handleSendCode = async () => {
  if (countdown.value > 0 || !isPhoneValid.value) return
  
  try {
    await userStore.sendCode(phone.value)
    uni.showToast({ title: '验证码已发送', icon: 'success' })
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    uni.showToast({ title: error.message || '发送失败', icon: 'none' })
  }
}

const handleLogin = async () => {
  if (!canLogin.value || loading.value) return
  
  loading.value = true
  
  try {
    let res
    if (loginMode.value === 'code') {
      res = await userStore.loginWithCode(phone.value, code.value)
    } else {
      res = await userStore.loginWithPassword(phone.value, password.value)
    }
    
    if (res.success) {
      uni.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' })
      }, 1000)
    } else {
      uni.showToast({ title: res.error || '登录失败', icon: 'none' })
    }
  } catch (error) {
    uni.showToast({ title: error.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const switchLoginMode = () => {
  loginMode.value = loginMode.value === 'code' ? 'password' : 'code'
  code.value = ''
  password.value = ''
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 0 40rpx;
}

.login-header {
  padding-top: 120rpx;
  text-align: center;
  margin-bottom: 80rpx;
  
  .logo {
    width: 160rpx;
    height: 160rpx;
    background: white;
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 30rpx;
    box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
    
    .logo-text {
      font-size: 48rpx;
      font-weight: bold;
      color: #667eea;
    }
  }
  
  .slogan {
    font-size: 32rpx;
    color: rgba(255, 255, 255, 0.9);
  }
}

.login-form {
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
    
    .code-wrapper {
      .code-input {
        flex: 1;
      }
      
      .code-btn {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16rpx 24rpx;
        border-radius: 12rpx;
        font-size: 26rpx;
        white-space: nowrap;
        
        &.disabled {
          opacity: 0.5;
        }
      }
    }
  }
  
  .login-btn {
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
  
  .switch-mode {
    text-align: center;
    margin-top: 30rpx;
    color: #667eea;
    font-size: 28rpx;
  }
}

.login-footer {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 60rpx;
  
  .agreement {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.7);
  }
}
</style>
