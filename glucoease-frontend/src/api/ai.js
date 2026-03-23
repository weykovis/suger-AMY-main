import { api } from '../utils/request'

export const aiApi = {
  chat(message, options = {}) {
    return api.post('/api/ai/chat', {
      message,
      dialect: options.dialect || 'mandarin',
      diabetes_type: options.diabetes_type,
      target_low: options.target_low,
      target_high: options.target_high,
      conversation_history: options.conversation_history || []
    })
  }
}

export default aiApi
