import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'
export type Model = 'deepseek-chat' | 'deepseek-reasoner'

export const useConfigStore = defineStore('config', () => {
  const apiKey = ref('')
  const model = ref<Model>('deepseek-chat')
  const theme = ref<Theme>('light')
  const isSettingsOpen = ref(false)
  const isSidebarOpen = ref(false)

  // 初始化或状态改变时应用主题
  const applyTheme = (newTheme: Theme) => {
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // 监听主题变化
  watch(theme, (newTheme) => {
    applyTheme(newTheme)
  }, { immediate: true })

  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  const openSettings = () => {
    isSettingsOpen.value = true
  }

  const closeSettings = () => {
    isSettingsOpen.value = false
  }

  const toggleSidebar = () => {
    isSidebarOpen.value = !isSidebarOpen.value
  }

  const closeSidebar = () => {
    isSidebarOpen.value = false
  }

  return { 
    apiKey, 
    model, 
    theme,
    isSettingsOpen,
    isSidebarOpen,
    toggleTheme,
    openSettings,
    closeSettings,
    toggleSidebar,
    closeSidebar
  }
}, {
  persist: true
})
