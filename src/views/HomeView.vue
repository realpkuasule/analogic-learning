<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useChatStore } from '../stores/chat'
import { useConfigStore } from '../stores/settings'
import { useToastStore } from '../stores/toast'
import Header from '../components/Header.vue'
import Sidebar from '../components/Sidebar.vue'
import InputArea from '../components/InputArea.vue'
import ResultCard from '../components/ResultCard.vue'
import SettingsModal from '../components/SettingsModal.vue'
import { chatCompletion, ApiError } from '../api/llm'
import { buildPrompt } from '../utils/prompt'
import { parsePartialJson } from '../utils/json'
import { Trash2 } from 'lucide-vue-next'

const chatStore = useChatStore()
const configStore = useConfigStore()
const toastStore = useToastStore()
const isLoading = ref(false)
const generatingIndex = ref<number | null>(null)
const deletingIndex = ref<number | null>(null)
const scrollContainer = ref<HTMLElement | null>(null)

// Input State
const query = ref('')
const context = ref('talkshow')

// 自动滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

watch(() => chatStore.messages.length, () => {
  scrollToBottom()
})

const handleDeletePair = (index: number) => {
  if (deletingIndex.value === index) {
    chatStore.deleteMessagePair(index)
    deletingIndex.value = null
  } else {
    deletingIndex.value = index
    // 3秒后自动取消确认状态
    setTimeout(() => {
      if (deletingIndex.value === index) {
        deletingIndex.value = null
      }
    }, 3000)
  }
}

const handleEditRetry = (index: number) => {
  // index is assistant message index
  const userMsg = chatStore.messages[index - 1]
  if (!userMsg || userMsg.role !== 'user') return

  // Populate query and focus input
  query.value = userMsg.content
  const input = document.querySelector('input[type="text"]') as HTMLInputElement
  if (input) {
    input.focus()
  }
}

const handleRegenerate = async (index: number) => {
  if (isLoading.value) return
  
  // index is assistant message index
  const userMsg = chatStore.messages[index - 1]
  if (!userMsg || userMsg.role !== 'user') return

  isLoading.value = true
  generatingIndex.value = index
  chatStore.updateMessage(index, '', context.value) // Clear content
  
  const messages = buildPrompt({
    query: userMsg.content,
    context: context.value,
    isRigorous: context.value === 'rigorous'
  })

  try {
    let fullContent = ''
    await chatCompletion(messages, {
      apiKey: configStore.apiKey,
      model: configStore.model,
      onUpdate: (content) => {
        fullContent += content
        chatStore.updateMessage(index, fullContent)
        scrollToBottom()
      },
      onFinish: () => {
        isLoading.value = false
        generatingIndex.value = null
        scrollToBottom()
      },
      onError: (error) => {
        isLoading.value = false
        generatingIndex.value = null
        toastStore.add(error.message, 'error')
        chatStore.updateMessage(index, `Error: ${error.message}`)
      }
    })
  } catch (error) {
    isLoading.value = false
    generatingIndex.value = null
    toastStore.add(error instanceof Error ? error.message : String(error), 'error')
  }
}

const handleSearch = async () => {
  if (!query.value.trim()) return

  // 检查 API Key
  if (!configStore.apiKey) {
    configStore.openSettings()
    return
  }

  isLoading.value = true
  const currentQuery = query.value
  query.value = ''
  
  // 添加用户消息
  chatStore.addMessage('user', currentQuery, context.value)
  
  // 添加 assistant 占位消息
  chatStore.addMessage('assistant', '', context.value)
  const assistantIndex = chatStore.messages.length - 1
  generatingIndex.value = assistantIndex
  
  const messages = buildPrompt({
    query: currentQuery,
    context: context.value,
    isRigorous: context.value === 'rigorous'
  })

  let fullContent = ''

  try {
    await chatCompletion(messages, {
      apiKey: configStore.apiKey,
      model: configStore.model,
      onUpdate: (content) => {
        fullContent += content
        chatStore.updateMessage(assistantIndex, fullContent)
        scrollToBottom()
      },
      onFinish: () => {
        isLoading.value = false
        generatingIndex.value = null
        scrollToBottom()
      },
      onError: (error) => {
        console.error('Chat error:', error)
        isLoading.value = false
        generatingIndex.value = null
        chatStore.updateMessage(assistantIndex, `Error: ${error.message}`)
      }
    })
  } catch (error) {
    console.error('Request error:', error)
    isLoading.value = false
    generatingIndex.value = null
    
    if (error instanceof ApiError && error.status === 401) {
      toastStore.add('API Key 无效或过期，请检查设置', 'error')
      configStore.openSettings()
      chatStore.updateMessage(assistantIndex, '<span class="text-red-500">认证失败，请检查 API Key 设置</span>')
    } else {
      const errorMessage = error instanceof Error ? error.message : String(error)
      chatStore.updateMessage(assistantIndex, `<span class="text-red-500">Error: ${errorMessage}</span>`)
    }
  }
}

// 解析消息内容
const parseMessageContent = (content: string) => {
  if (!content) return null
  
  // 错误状态检测
  if (content.includes('Error:') || content.includes('text-red-500') || content.includes('认证失败')) {
    return { title: '生成失败', body: content }
  }

  // 尝试使用 partial parser
  const partial = parsePartialJson(content)
  if (partial) {
    return partial
  }
  
  // 实在解析不出来，返回 null (显示骨架屏) 或原始内容
  // 如果内容已经很长但还是无法解析（比如不是 JSON 格式），则直接显示
  if (content.length > 50 && !content.trim().startsWith('{')) {
    return { title: '非标准输出', body: content }
  }
  
  return null
}
</script>

<template>
  <div class="h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-300 overflow-hidden">
    <Header />
    <div class="flex flex-1 overflow-hidden h-full">
      <Sidebar />
      <main ref="scrollContainer" class="flex-1 overflow-y-auto p-4 md:p-8 relative scroll-smooth h-full">
        <div class="max-w-5xl mx-auto flex flex-col items-center min-h-full">
          <div class="flex-1 flex flex-col items-center justify-center w-full transition-all duration-500" 
               :class="{ 'justify-start mt-10': chatStore.messages.length > 0 }">
            
            <h1 class="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-8 text-center transition-all duration-500" 
                :class="{ 'text-2xl md:text-3xl mb-4': chatStore.messages.length > 0 }">
              让复杂的概念<br v-if="chatStore.messages.length === 0"/>
              <span class="text-violet-600">变得生动易懂</span>
            </h1>
            
            <InputArea
              v-model:query="query"
              v-model:context="context"
              @submit="handleSearch"
            />
            
            <!-- 消息列表 -->
            <div v-if="chatStore.messages.length > 0" class="w-full max-w-3xl mt-8 space-y-8 pb-8">
              <div v-for="(msg, index) in chatStore.messages" :key="index" class="relative group">
                <!-- 用户消息气泡 -->
                <div v-if="msg.role === 'user'" class="flex justify-end mb-4 group/msg">
                  <div class="relative max-w-[85%]">
                    <!-- Delete Button -->
                    <button 
                      @click="handleDeletePair(index)"
                      class="absolute top-1/2 -translate-y-1/2 p-2 transition-all duration-200 rounded-full shadow-sm border z-10 flex items-center gap-2"
                      :class="[
                        deletingIndex === index 
                          ? '-left-28 pr-3 bg-red-50 border-red-200 text-red-600 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400 opacity-100' 
                          : '-left-12 bg-white border-slate-100 text-slate-400 hover:text-red-500 dark:bg-slate-800 dark:border-slate-700 opacity-0 group-hover/msg:opacity-100'
                      ]"
                      :title="deletingIndex === index ? '点击确认删除' : '删除此问答'"
                    >
                      <Trash2 class="w-4 h-4 flex-shrink-0" />
                      <span v-if="deletingIndex === index" class="text-xs font-medium whitespace-nowrap">确认删除</span>
                    </button>
                    <div class="bg-violet-600 text-white px-5 py-3 rounded-2xl rounded-tr-sm shadow-md text-lg">
                      {{ msg.content }}
                    </div>
                  </div>
                </div>
                
                <!-- AI 回复卡片 -->
                <ResultCard 
                  v-else 
                  :result="parseMessageContent(msg.content)" 
                  :is-generating="isLoading && generatingIndex === index"
                  :context="msg.context"
                  @regenerate="handleRegenerate(index)"
                  @edit="handleEditRetry(index)"
                />
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
    <SettingsModal />
  </div>
</template>
