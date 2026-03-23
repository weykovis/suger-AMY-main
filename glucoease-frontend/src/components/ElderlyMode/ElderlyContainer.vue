<template>
  <view 
    class="elderly-mode-container"
    :style="containerStyle"
  >
    <slot></slot>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUIMode } from '@/utils/uiMode'

const { isElderlyMode, colors, fontSize } = useUIMode()

const containerStyle = computed(() => {
  if (!isElderlyMode.value) return ''
  
  return `
    background-color: ${colors.value.background};
    min-height: 100vh;
  `
})
</script>

<style lang="scss" scoped>
.elderly-mode-container {
  transition: all 0.3s ease;
}
</style>