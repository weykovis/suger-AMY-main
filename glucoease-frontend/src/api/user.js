import { api } from '../utils/request'

export const userApi = {
  sendCode(phone) {
    return api.post('/api/user/send-code', { phone })
  },
  
  loginWithCode(phone, code) {
    return api.post('/api/user/login', { phone, code })
  },
  
  loginWithPassword(phone, password) {
    return api.post('/api/user/login-password', { phone, password })
  },
  
  getProfile() {
    return api.get('/api/user/profile')
  },
  
  updateProfile(data) {
    return api.put('/api/user/profile', data)
  },
  
  setPassword(password) {
    return api.put('/api/user/password', { password })
  }
}

export default userApi
