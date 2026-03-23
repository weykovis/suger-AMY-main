import { ref, computed, watch } from 'vue'

const UI_MODE_KEY = 'glucoease_ui_mode'
const FONT_SIZE_KEY = 'glucoease_font_size'

export const UI_MODES = {
  NORMAL: 'normal',
  ELDERLY: 'elderly'
}

export const FONT_SIZES = {
  normal: {
    base: 28,
    title: 36,
    large: 40,
    small: 24
  },
  elderly: {
    base: 36,
    title: 44,
    large: 52,
    small: 32
  }
}

export const CONTRAST_COLORS = {
  normal: {
    primary: '#667eea',
    secondary: '#764ba2',
    background: '#f5f5f5',
    text: '#333333',
    textSecondary: '#666666',
    border: '#e0e0e0',
    success: '#67c23a',
    warning: '#e6a23c',
    danger: '#f56c6c'
  },
  elderly: {
    primary: '#5a7df4',
    secondary: '#6a5acd',
    background: '#ffffff',
    text: '#1a1a1a',
    textSecondary: '#4a4a4a',
    border: '#d0d0d0',
    success: '#28a745',
    warning: '#ff9800',
    danger: '#dc3545'
  }
}

export function useUIMode() {
  const uiMode = ref(uni.getStorageSync(UI_MODE_KEY) || UI_MODES.NORMAL)
  const customFontSize = ref(uni.getStorageSync(FONT_SIZE_KEY) || 1)

  const isElderlyMode = computed(() => uiMode.value === UI_MODES.ELDERLY)

  const fontSize = computed(() => {
    const baseSize = FONT_SIZES[uiMode.value].base * customFontSize.value
    return {
      base: baseSize,
      title: FONT_SIZES[uiMode.value].title * customFontSize.value,
      large: FONT_SIZES[uiMode.value].large * customFontSize.value,
      small: FONT_SIZES[uiMode.value].small * customFontSize.value
    }
  })

  const colors = computed(() => CONTRAST_COLORS[uiMode.value])

  const setUIMode = (mode) => {
    uiMode.value = mode
    uni.setStorageSync(UI_MODE_KEY, mode)
  }

  const setFontSize = (scale) => {
    customFontSize.value = scale
    uni.setStorageSync(FONT_SIZE_KEY, scale)
  }

  const increaseFontSize = () => {
    if (customFontSize.value < 1.5) {
      customFontSize.value += 0.1
      uni.setStorageSync(FONT_SIZE_KEY, customFontSize.value)
    }
  }

  const decreaseFontSize = () => {
    if (customFontSize.value > 0.7) {
      customFontSize.value -= 0.1
      uni.setStorageSync(FONT_SIZE_KEY, customFontSize.value)
    }
  }

  const getFontSizeStyle = (type = 'base') => {
    return `font-size: ${fontSize.value[type]}rpx`
  }

  const getColor = (colorName) => {
    return colors.value[colorName] || colors.value.text
  }

  return {
    uiMode,
    isElderlyMode,
    fontSize,
    colors,
    setUIMode,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    getFontSizeStyle,
    getColor
  }
}

export function detectAgeFromUsage() {
  const stats = uni.getStorageSync('usage_stats') || {
    avgSessionDuration: 0,
    tapAccuracy: 0,
    errorRate: 0,
    totalSessions: 0
  }

  if (stats.totalSessions < 10) {
    return null
  }

  if (stats.errorRate > 0.3 || stats.tapAccuracy < 0.6) {
    return UI_MODES.ELDERLY
  }

  return UI_MODES.NORMAL
}

export function autoSwitchUIMode() {
  const suggestedMode = detectAgeFromUsage()
  if (suggestedMode) {
    const currentMode = uni.getStorageSync(UI_MODE_KEY)
    if (!currentMode) {
      uni.showModal({
        title: '界面模式建议',
        content: '根据您的使用习惯，建议切换到老年模式以获得更好的体验。是否切换？',
        success: (res) => {
          if (res.confirm) {
            uni.setStorageSync(UI_MODE_KEY, suggestedMode)
            uni.reLaunch({ url: '/pages/index/index' })
          }
        }
      })
    }
  }
}

export default {
  useUIMode,
  detectAgeFromUsage,
  autoSwitchUIMode,
  UI_MODES,
  FONT_SIZES,
  CONTRAST_COLORS
}