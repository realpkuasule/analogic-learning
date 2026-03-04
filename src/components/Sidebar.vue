<script setup lang="ts">
import { ref } from 'vue'
import { useChatStore } from '../stores/chat'
import { useConfigStore } from '../stores/settings'
import { Download, Upload } from 'lucide-vue-next'

const chatStore = useChatStore()
const configStore = useConfigStore()
const sidebarWidth = ref(260)
const isResizing = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const startResize = () => {
  isResizing.value = true
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', stopResize)
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isResizing.value) return
  // 限制宽度范围：200px - 480px
  const newWidth = Math.max(200, Math.min(480, e.clientX))
  sidebarWidth.value = newWidth
}

const stopResize = () => {
  isResizing.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', stopResize)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

const handleImportClick = () => {
  fileInput.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    try {
      await chatStore.importHistory(target.files[0])
      // Reset input
      target.value = ''
    } catch (e) {
      alert('导入失败：文件格式错误')
    }
  }
}

const handleSelectSession = (id: string) => {
  chatStore.selectSession(id)
  // Close sidebar on mobile after selection
  configStore.closeSidebar()
}
</script>

<template>
  <!-- Mobile Overlay Backdrop -->
  <div 
    v-if="configStore.isSidebarOpen"
    class="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm transition-opacity"
    @click="configStore.closeSidebar()"
  ></div>

  <!-- Sidebar Container -->
  <div 
    class="fixed md:relative inset-y-0 left-0 z-40 h-full flex flex-col bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out md:translate-x-0"
    :class="configStore.isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    :style="{ width: `${sidebarWidth}px` }"
  >
    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4 flex flex-col h-full">
      <button @click="chatStore.createSession()" class="w-full bg-violet-600 text-white py-2 rounded-lg mb-4 hover:bg-violet-700 transition-colors font-medium shadow-sm flex items-center justify-center gap-2">
        <span>+ 新会话</span>
      </button>
      
      <div class="space-y-2 flex-1 overflow-y-auto">
        <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">History</div>
        <div v-if="chatStore.history.length === 0" class="text-sm text-slate-500 px-2 italic text-center py-4">暂无历史记录</div>
        <div 
          v-for="session in chatStore.history" 
          :key="session.id"
          @click="handleSelectSession(session.id)"
          class="group flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-sm text-slate-700 dark:text-slate-300 border border-transparent"
          :class="{ 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700': chatStore.currentSessionId === session.id }"
        >
          <span class="truncate flex-1">{{ session.title }}</span>
          <button 
            @click.stop="chatStore.deleteSession(session.id)"
            class="md:opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all rounded hover:bg-slate-300 dark:hover:bg-slate-700"
            title="删除会话"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>

      <!-- Import/Export Actions -->
      <div class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
        <button 
          @click="chatStore.exportHistory()" 
          class="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          title="导出记录"
        >
          <Download class="w-3 h-3" />
          导出
        </button>
        <button 
          @click="handleImportClick" 
          class="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          title="导入记录"
        >
          <Upload class="w-3 h-3" />
          导入
        </button>
        <input 
          type="file" 
          ref="fileInput" 
          accept=".json" 
          class="hidden" 
          @change="handleFileChange"
        />
      </div>
    </div>

    <!-- Resizer Handle -->
    <div 
      class="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-violet-500 transition-colors z-10"
      :class="{ 'bg-violet-500': isResizing }"
      @mousedown="startResize"
    ></div>
  </div>
</template>
