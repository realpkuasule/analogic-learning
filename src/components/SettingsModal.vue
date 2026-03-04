<script setup lang="ts">
import { ref } from 'vue'
import { useConfigStore } from '../stores/settings'
import { useToastStore } from '../stores/toast'

const config = useConfigStore()
const toastStore = useToastStore()
const isVerifying = ref(false)

const verifyKey = async () => {
  if (!config.apiKey) {
    toastStore.add('请输入 API Key', 'error')
    return
  }

  isVerifying.value = true
  try {
    const response = await fetch('https://api.deepseek.com/models', {
      headers: {
        'Authorization': `Bearer ${config.apiKey}`
      }
    })

    if (response.ok) {
      toastStore.add('API Key 验证成功', 'success')
    } else {
      if (response.status === 401) {
        throw new Error('API Key 无效')
      }
      throw new Error(`验证失败: ${response.status}`)
    }
  } catch (error) {
    toastStore.add(error instanceof Error ? error.message : String(error), 'error')
  } finally {
    isVerifying.value = false
  }
}
</script>

<template>
  <div v-if="config.isSettingsOpen" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity">
    <div class="bg-white dark:bg-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl transform transition-all scale-100">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white">设置</h2>
        <button @click="config.closeSettings()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      
      <div class="mb-6">
        <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">DeepSeek API Key</label>
        <div class="flex gap-2">
          <input 
            v-model="config.apiKey" 
            type="password" 
            placeholder="sk-..."
            class="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-shadow" 
          />
          <button 
            @click="verifyKey" 
            :disabled="isVerifying"
            class="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {{ isVerifying ? '验证中...' : '验证' }}
          </button>
        </div>
        <p class="text-xs text-slate-500 mt-1">Key 仅存储在本地，不会上传至服务器。</p>
      </div>

      <div class="mb-6">
        <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">模型选择</label>
        <select v-model="config.model" class="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white">
          <option value="deepseek-chat">deepseek-chat</option>
          <option value="deepseek-reasoner">deepseek-reasoner</option>
        </select>
      </div>
      
      <div class="flex justify-end gap-3">
        <button @click="config.closeSettings()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg dark:text-slate-300 dark:hover:bg-slate-700 transition-colors">取消</button>
        <button @click="config.closeSettings()" class="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 shadow-md transition-colors">保存</button>
      </div>
    </div>
  </div>
</template>
