<script setup lang="ts">
import { marked } from 'marked'
import { computed, ref } from 'vue'
import { Copy, Check, RotateCw } from 'lucide-vue-next'
import { CONTEXT_MAP, CONTEXT_COLOR_MAP, DEFAULT_THEME } from '../utils/prompt'

const props = defineProps<{
  result: {
    title: string
    body: string
  } | null
  isGenerating?: boolean
  context?: string
}>()

const emit = defineEmits<{
  (e: 'regenerate'): void
  (e: 'edit'): void
}>()

const isCopied = ref(false)

const contextLabel = computed(() => {
  if (!props.context) return ''
  return CONTEXT_MAP[props.context] || props.context
})

const theme = computed(() => {
  return (props.context && CONTEXT_COLOR_MAP[props.context]) || DEFAULT_THEME
})

const copyContent = async () => {
  if (!props.result) return
  const text = `${props.result.title}\n\n${props.result.body}`
  try {
    await navigator.clipboard.writeText(text)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

const renderedDetail = computed(() => {
  if (!props.result?.body) return ''
  return marked(props.result.body)
})
</script>

<template>
  <div class="w-full max-w-3xl mx-auto mt-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700 animate-fade-in-up transition-all hover:shadow-xl">
    
    <!-- Skeleton Loading -->
    <div v-if="!result" class="animate-pulse">
      <div class="mb-6">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-violet-600 uppercase tracking-wide">一句话解释</h3>
        </div>
        <p class="text-xl md:text-2xl font-medium text-slate-400 dark:text-slate-500 leading-relaxed">
          生成中，请稍候<span class="animate-bounce inline-block ml-1">.</span><span class="animate-bounce inline-block ml-0.5 delay-100">.</span><span class="animate-bounce inline-block ml-0.5 delay-200">.</span>
        </p>
      </div>
      <div class="border-t border-slate-100 dark:border-slate-700 pt-6 space-y-4">
        <h3 class="text-sm font-bold text-violet-600 uppercase tracking-wide mb-3">详细展开</h3>
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
      </div>
    </div>

    <!-- Content -->
    <div v-else>
      <div class="mb-6">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold text-violet-600 uppercase tracking-wide">一句话解释</h3>
            <span v-if="contextLabel" class="text-xs px-2 py-0.5 rounded-full font-medium border dark:bg-opacity-30" :class="[theme.bg, theme.text, theme.border]">
              {{ contextLabel }}
            </span>
          </div>
          <button 
            @click="copyContent"
            class="text-slate-400 transition-colors p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700" 
            :class="`hover:${theme.text}`"
            title="复制全部内容"
          >
            <Check v-if="isCopied" class="w-4 h-4 text-green-500" />
            <Copy v-else class="w-4 h-4" />
          </button>
        </div>
        <p class="text-xl md:text-2xl font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{{ result.title }}</p>
      </div>
      
      <div class="border-t border-slate-100 dark:border-slate-700 pt-6">
        <h3 class="text-sm font-bold text-violet-600 uppercase tracking-wide mb-3">详细展开</h3>
        <div 
          class="prose prose-slate dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-semibold" 
          v-html="renderedDetail"
        ></div>
      </div>

      <!-- Actions Footer -->
      <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
        <button 
          @click="emit('edit')"
          :disabled="isGenerating"
          class="flex items-center gap-1.5 text-xs font-medium text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50"
          :class="`hover:${theme.text}`"
        >
          <span class="text-sm">✏️</span>
          <span>编辑重试</span>
        </button>
        <button 
          @click="emit('regenerate')"
          :disabled="isGenerating"
          class="flex items-center gap-1.5 text-xs font-medium text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50"
          :class="`hover:${theme.text}`"
        >
          <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isGenerating }" />
          <span>重新生成</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 动态颜色绑定 */
:deep(.prose strong) {
  color: v-bind('theme.text.replace("text-", "var(--color-").replace("-700", "-600")'); /* Fallback logic needed or exact color */
  color: v-bind('theme.marker'); /* Use marker color for strong text in light mode for consistency? Or hardcode? */
  font-weight: 700;
}

/* 重新定义 strong 颜色策略：使用 theme.marker 作为强调色（通常是 400-500 级，比较亮） */
:deep(.prose strong) {
  color: v-bind('theme.marker');
  filter: brightness(0.8); /* 在亮色模式下稍微调暗一点 */
}

/* Dark mode handling */
:global(.dark) :deep(.prose strong) {
  color: v-bind('theme.highlight') !important;
  filter: none;
}

/* 强制增加段落间距 */
:deep(.prose p) {
  margin-top: 0.75em;
  margin-bottom: 0.75em;
  line-height: 1.8;
}

/* 列表样式优化 */
:deep(.prose ul), :deep(.prose ol) {
  margin-top: 1em;
  margin-bottom: 1em;
  padding-left: 0;
}

:deep(.prose li) {
  margin-top: 0.5em;
  margin-bottom: 0.5em;
  position: relative;
  padding-left: 1.2em;
  list-style: none;
}

/* 使用伪元素强制显示 "-" */
:deep(.prose li::before) {
  content: "-";
  position: absolute;
  left: 0;
  color: v-bind('theme.marker');
  font-weight: bold;
}

/* Dark mode handling for list marker */
:global(.dark) :deep(.prose li::before) {
  color: v-bind('theme.highlight');
}
</style>

<style>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  animation: fade-in-up 0.5s ease-out forwards;
}
</style>
