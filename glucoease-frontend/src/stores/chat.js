import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import aiApi from '@/api/ai'
import { useUserStore } from './user'

export const useChatStore = defineStore('chat', () => {
  const messages = ref([])
  const loading = ref(false)

  const history = computed(() => {
    return messages.value.map(m => ({
      role: m.role,
      content: m.content
    }))
  })

  const lastMessages = computed(() => {
    return messages.value.slice(-10)
  })

  async function sendMessage(text) {
    const userStore = useUserStore()
    
    messages.value.push({
      role: 'user',
      content: text,
      timestamp: Date.now()
    })
    
    loading.value = true

    try {
      const response = await aiApi.chat(text, {
        dialect: userStore.userInfo?.dialect || 'mandarin',
        diabetes_type: userStore.userInfo?.diabetes_type || 'type2',
        target_low: userStore.userInfo?.target_low || 3.9,
        target_high: userStore.userInfo?.target_high || 7.0,
        conversation_history: history.value.slice(-10)
      })

      messages.value.push({
        role: 'assistant',
        content: response.text,
        intent: response.intent,
        entities: response.entities,
        action: response.action,
        timestamp: Date.now()
      })

      return response
    } catch (error) {
      messages.value.push({
        role: 'assistant',
        content: '抱歉，我遇到了一点问题，请稍后再试。',
        timestamp: Date.now()
      })
      throw error
    } finally {
      loading.value = false
    }
  }

  function clearHistory() {
    messages.value = []
  }

  return {
    messages,
    loading,
    history,
    lastMessages,
    sendMessage,
    clearHistory
  }
}, {
  persist: {
    key: 'glucoease-chat',
    paths: ['messages']
  }
})
