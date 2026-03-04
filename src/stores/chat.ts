import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  context?: string
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: number
}

export const useChatStore = defineStore('chat', () => {
  // 历史会话列表
  const history = ref<ChatSession[]>([])
  // 当前选中的会话 ID
  const currentSessionId = ref<string | null>(null)

  // 获取当前会话
  const currentSession = computed(() => {
    return history.value.find(s => s.id === currentSessionId.value) || null
  })

  // 获取当前会话的消息列表
  const messages = computed(() => {
    return currentSession.value?.messages || []
  })

  // 创建新会话
  const createSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: '新对话',
      messages: [],
      createdAt: Date.now()
    }
    history.value.unshift(newSession)
    currentSessionId.value = newSession.id
    return newSession.id
  }

  // 切换会话
  const selectSession = (id: string) => {
    currentSessionId.value = id
  }

  // 添加消息
  const addMessage = (role: 'user' | 'assistant', content: string, context?: string) => {
    if (!currentSessionId.value) {
      createSession()
    }
    
    const session = history.value.find(s => s.id === currentSessionId.value)
    if (session) {
      session.messages.push({
        role,
        content,
        timestamp: Date.now(),
        context
      })
      
      // 如果是第一条用户消息，更新标题
      if (role === 'user' && session.messages.length === 1 && content) {
        session.title = content.slice(0, 20) + (content.length > 20 ? '...' : '')
      }
    }
  }

  // 更新指定索引的消息内容
  const updateMessage = (index: number, content: string, context?: string) => {
    const session = history.value.find(s => s.id === currentSessionId.value)
    if (session && session.messages[index]) {
      session.messages[index].content = content
      if (context) session.messages[index].context = context
    }
  }

  // 更新最后一条消息的内容（用于流式输出）
  const updateLastMessage = (content: string) => {
    const session = history.value.find(s => s.id === currentSessionId.value)
    if (session && session.messages.length > 0) {
      const lastMessage = session.messages[session.messages.length - 1]
      if (lastMessage.role === 'assistant') {
        lastMessage.content = content
      }
    }
  }

  // 删除会话
  const deleteSession = (id: string) => {
    const index = history.value.findIndex(s => s.id === id)
    if (index !== -1) {
      history.value.splice(index, 1)
      if (currentSessionId.value === id) {
        currentSessionId.value = null
      }
    }
  }

  // 删除消息对（从 userIndex 开始删除 User 及其回复）
  const deleteMessagePair = (userIndex: number) => {
    const session = history.value.find(s => s.id === currentSessionId.value)
    if (session) {
      if (session.messages[userIndex]?.role === 'user') {
         let deleteCount = 1;
         // 如果下一条是 assistant，一并删除
         if (session.messages[userIndex + 1]?.role === 'assistant') {
           deleteCount = 2;
         }
         session.messages.splice(userIndex, deleteCount);
      }
    }
  }

  // 清空历史
  const clearHistory = () => {
    history.value = []
    currentSessionId.value = null
  }

  // 导出聊天记录
  const exportHistory = () => {
    const data = JSON.stringify(history.value, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analogic-learning-history-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // 导入聊天记录
  const importHistory = async (file: File): Promise<boolean> => {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      
      // 简单验证数据结构
      if (!Array.isArray(data)) {
        throw new Error('无效的数据格式')
      }
      
      // 合并策略：根据 ID 合并，避免重复
      const existingIds = new Set(history.value.map(s => s.id))
      let addedCount = 0
      
      for (const session of data) {
        if (session.id && session.messages && !existingIds.has(session.id)) {
          history.value.push(session)
          existingIds.add(session.id)
          addedCount++
        }
      }
      
      // 按时间倒序排序
      history.value.sort((a, b) => b.createdAt - a.createdAt)
      
      return addedCount > 0
    } catch (error) {
      console.error('Import failed:', error)
      throw error
    }
  }

  return {
    history,
    currentSessionId,
    currentSession,
    messages,
    createSession,
    selectSession,
    addMessage,
    updateMessage,
    updateLastMessage,
    deleteSession,
    deleteMessagePair,
    clearHistory,
    exportHistory,
    importHistory
  }
}, {
  persist: true
})
