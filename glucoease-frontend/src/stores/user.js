import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import userApi from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref(null)
  const isLoggedIn = computed(() => !!token.value)

  async function sendCode(phone) {
    const res = await userApi.sendCode(phone)
    return res
  }

  async function loginWithCode(phone, code) {
    const res = await userApi.loginWithCode(phone, code)
    if (res.success && res.data) {
      token.value = res.data.token
      userInfo.value = res.data.user
      uni.setStorageSync('token', res.data.token)
      uni.setStorageSync('userInfo', res.data.user)
    }
    return res
  }

  async function loginWithPassword(phone, password) {
    const res = await userApi.loginWithPassword(phone, password)
    if (res.success && res.data) {
      token.value = res.data.token
      userInfo.value = res.data.user
      uni.setStorageSync('token', res.data.token)
      uni.setStorageSync('userInfo', res.data.user)
    }
    return res
  }

  async function getProfile() {
    const res = await userApi.getProfile()
    userInfo.value = res
    return res
  }

  async function updateProfile(data) {
    const res = await userApi.updateProfile(data)
    userInfo.value = res
    return res
  }

  async function setPassword(password) {
    const res = await userApi.setPassword(password)
    return res
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    uni.reLaunch({ url: '/pages/login/index' })
  }

  function initFromStorage() {
    const storedToken = uni.getStorageSync('token')
    const storedUserInfo = uni.getStorageSync('userInfo')
    if (storedToken) {
      token.value = storedToken
      userInfo.value = storedUserInfo
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    sendCode,
    loginWithCode,
    loginWithPassword,
    getProfile,
    updateProfile,
    setPassword,
    logout,
    initFromStorage
  }
}, {
  persist: {
    key: 'glucoease-user',
    paths: ['token', 'userInfo']
  }
})
