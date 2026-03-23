<template>
  <view class="chat-page">
    <view class="chat-area" :scroll-top="scrollTop" scroll-y>
      <view v-if="chatStore.messages.length === 0" class="welcome-card">
        <view class="welcome-header">
          <text class="welcome-title">👋 你好！我是蓝诺</text>
          <text class="welcome-subtitle">你的糖尿病管理助手</text>
        </view>
        
        <view class="welcome-tips">
          <text class="tips-title">你可以这样跟我说：</text>
          <view class="tip-item" v-for="(tip, index) in tips" :key="index" @tap="handleTipTap(tip)">
            <text>{{ tip }}</text>
          </view>
        </view>
      </view>

      <view 
        v-for="(msg, index) in chatStore.messages" 
        :key="index"
        :class="['message-item', msg.role]"
      >
        <view v-if="msg.role === 'assistant'" class="avatar assistant-avatar">
          <text>蓝</text>
        </view>
        <view class="message-bubble">
          <text class="message-text">{{ msg.content }}</text>
          <view v-if="msg.action" class="action-tag">
            <text>{{ getActionText(msg.action) }}</text>
          </view>
        </view>
        <view v-if="msg.role === 'user'" class="avatar user-avatar">
          <text>{{ avatarText }}</text>
        </view>
      </view>

      <view v-if="chatStore.loading" class="loading">
        <text>蓝诺正在思考...</text>
      </view>
    </view>

    <view class="input-area">
      <view class="voice-btn" :class="{ recording: isRecording }" @touchstart="startRecording" @touchend="stopRecording">
        <text>{{ isRecording ? '🎤' : '🎤' }}</text>
      </view>
      
      <input 
        class="text-input"
        v-model="inputText"
        placeholder="输入消息..."
        confirm-type="send"
        @confirm="sendMessage"
      />
      
      <view 
        class="send-btn" 
        :class="{ active: inputText.trim() && !chatStore.loading }"
        @tap="sendMessage"
      >
        <text>发送</text>
      </view>
    </view>
    
    <view v-if="isRecording" class="recording-overlay">
      <view class="recording-modal">
        <view class="recording-animation">
          <view class="wave"></view>
          <view class="wave"></view>
          <view class="wave"></view>
        </view>
        <text class="recording-text">正在录音...</text>
        <text class="recording-hint">松开发送，上滑取消</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'

const chatStore = useChatStore()
const userStore = useUserStore()

const inputText = ref('')
const scrollTop = ref(0)
const isRecording = ref(false)
const recorderManager = ref(null)
const startY = ref(0)

const tips = [
  '刚才吃了二两面条，现在血糖 8.5',
  '上周血糖怎么样',
  '苹果的血糖生成指数是多少'
]

const avatarText = computed(() => {
  const name = userStore.userInfo?.nickname || userStore.userInfo?.phone || '用'
  return name.charAt(0).toUpperCase()
})

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || chatStore.loading) return

  inputText.value = ''
  scrollToBottom()

  try {
    await chatStore.sendMessage(text)
  } catch (error) {
    console.error('Send message error:', error)
  }
  
  scrollToBottom()
}

const handleTipTap = (tip) => {
  inputText.value = tip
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

const startRecording = (e) => {
  startY.value = e.touches[0].clientY
  isRecording.value = true
  
  if (!recorderManager.value) {
    recorderManager.value = uni.getRecorderManager()
    recorderManager.value.onStop((res) => {
      if (res.duration < 1000) {
        uni.showToast({ title: '录音时间太短', icon: 'none' })
        return
      }
      uploadAndRecognize(res.tempFilePath)
    })
    recorderManager.value.onError((err) => {
      console.error('Recording error:', err)
      uni.showToast({ title: '录音失败', icon: 'none' })
    })
  }
  
  recorderManager.value.start({
    format: 'mp3',
    duration: 60000
  })
}

const stopRecording = (e) => {
  if (!isRecording.value) return
  
  const endY = e.changedTouches[0].clientY
  const moveDistance = startY.value - endY
  
  isRecording.value = false
  
  if (moveDistance > 50) {
    if (recorderManager.value) {
      recorderManager.value.stop()
    }
    uni.showToast({ title: '已取消', icon: 'none' })
    return
  }
  
  if (recorderManager.value) {
    recorderManager.value.stop()
  }
}

const uploadAndRecognize = (filePath) => {
  uni.showLoading({ title: '识别中...' })
  
  uni.uploadFile({
    url: 'http://localhost:8000/api/ai/asr',
    filePath: filePath,
    name: 'audio',
    header: {
      'Authorization': `Bearer ${uni.getStorageSync('token')}`
    },
    formData: {
      dialect: userStore.userInfo?.dialect || 'mandarin'
    },
    success: (res) => {
      uni.hideLoading()
      const data = JSON.parse(res.data)
      if (data.success && data.text) {
        inputText.value = data.text
        sendMessage()
      } else {
        uni.showToast({ title: '识别失败', icon: 'none' })
      }
    },
    fail: (err) => {
      uni.hideLoading()
      console.error('ASR upload error:', err)
      uni.showToast({ title: '上传失败', icon: 'none' })
    }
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

.chat-area {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.welcome-card {
  background: white;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 20rpx;
  
  .welcome-header {
    text-align: center;
    margin-bottom: 40rpx;
    
    .welcome-title {
      font-size: 40rpx;
      font-weight: bold;
      color: #333;
      display: block;
      margin-bottom: 16rpx;
    }
    
    .welcome-subtitle {
      font-size: 28rpx;
      color: #999;
    }
  }
  
  .welcome-tips {
    .tips-title {
      font-size: 28rpx;
      color: #666;
      display: block;
      margin-bottom: 20rpx;
    }
    
    .tip-item {
      background: #f5f5f5;
      padding: 24rpx;
      border-radius: 16rpx;
      margin-bottom: 16rpx;
      
      text {
        font-size: 28rpx;
        color: #667eea;
      }
    }
  }
}

.message-item {
  display: flex;
  margin-bottom: 30rpx;
  align-items: flex-start;

  &.user {
    flex-direction: row-reverse;

    .message-bubble {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: bold;
    flex-shrink: 0;
    
    &.assistant-avatar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    &.user-avatar {
      background: #e0e0e0;
      color: #666;
    }
  }

  .message-bubble {
    max-width: 70%;
    padding: 24rpx;
    border-radius: 20rpx;
    font-size: 30rpx;
    line-height: 1.5;

    .message-text {
      word-break: break-all;
    }

    .action-tag {
      margin-top: 16rpx;
      padding-top: 16rpx;
      border-top: 1rpx solid rgba(255,255,255,0.2);
      font-size: 24rpx;
      opacity: 0.9;
    }
  }
}

.input-area {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: white;
  border-top: 1rpx solid #eee;

  .voice-btn {
    width: 80rpx;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40rpx;
    margin-right: 10rpx;
    
    &.recording {
      animation: pulse 0.5s infinite;
    }
  }

  .text-input {
    flex: 1;
    height: 80rpx;
    background: #f5f5f5;
    border-radius: 40rpx;
    padding: 0 30rpx;
    font-size: 30rpx;
  }

  .send-btn {
    margin-left: 20rpx;
    padding: 20rpx 40rpx;
    background: #ccc;
    border-radius: 40rpx;
    
    text {
      font-size: 28rpx;
      color: white;
    }
    
    &.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
  }
}

.recording-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.recording-modal {
  background: white;
  border-radius: 30rpx;
  padding: 60rpx;
  text-align: center;
  
  .recording-animation {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100rpx;
    margin-bottom: 30rpx;
    
    .wave {
      width: 10rpx;
      height: 40rpx;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 10rpx;
      margin: 0 8rpx;
      animation: wave 0.5s infinite ease-in-out;
      
      &:nth-child(1) { animation-delay: 0s; }
      &:nth-child(2) { animation-delay: 0.1s; }
      &:nth-child(3) { animation-delay: 0.2s; }
    }
  }
  
  .recording-text {
    font-size: 32rpx;
    color: #333;
    display: block;
    margin-bottom: 16rpx;
  }
  
  .recording-hint {
    font-size: 26rpx;
    color: #999;
  }
}

.loading {
  text-align: center;
  padding: 20rpx;
  color: #999;
  font-size: 26rpx;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

@keyframes wave {
  0%, 100% { height: 40rpx; }
  50% { height: 80rpx; }
}
</style>
