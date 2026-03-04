<script setup lang="ts">
import { Send } from 'lucide-vue-next';
import { CONTEXT_COLOR_MAP, DEFAULT_THEME } from '../utils/prompt';

defineProps<{
  query: string;
  context: string
}>()

const emit = defineEmits<{
  (e: 'update:query', value: string): void
  (e: 'update:context', value: string): void
  (e: 'submit'): void
}>()

const contexts = [
  { id: 'talkshow', label: '脱口秀' },
  { id: 'family', label: '亲子生活' },
  { id: 'campus', label: '大学生活' },
  { id: 'work', label: '职场生存' },
  { id: 'west', label: '西游记' },
  { id: 'three', label: '三国演义' },
  { id: 'khan', label: '小约翰' },
  { id: 'rigorous', label: '严谨模式' },
];

const getTheme = (id: string) => CONTEXT_COLOR_MAP[id] || DEFAULT_THEME;
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <!-- Input Field -->
    <div class="relative">
      <input
        type="text"
        :value="query"
        @input="emit('update:query', ($event.target as HTMLInputElement).value)"
        @keydown.enter="emit('submit')"
        class="w-full h-14 pl-6 pr-14 text-lg border-2 border-slate-200 dark:border-slate-700 rounded-full focus:border-violet-500 dark:focus:border-violet-400 focus:ring-0 transition-colors bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 shadow-sm"
        placeholder="输入您想了解的概念，例如：什么是量子纠缠？"
      />
      
      <!-- Submit Button -->
      <button
        @click="emit('submit')"
        class="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-full shadow-md transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        :disabled="!query.trim()"
      >
        <Send class="w-5 h-5" />
      </button>
    </div>

    <!-- Controls -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
      <!-- Context Selector -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
        <span class="text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">语境:</span>
        <div class="flex gap-2">
          <button
            v-for="ctx in contexts"
            :key="ctx.id"
            @click="emit('update:context', ctx.id)"
            class="px-3 py-1.5 text-sm rounded-full transition-colors border whitespace-nowrap cursor-pointer"
            :class="[
              context === ctx.id
                ? [getTheme(ctx.id).bg, getTheme(ctx.id).text, getTheme(ctx.id).border, 'dark:bg-opacity-30']
                : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
            ]"
          >
            {{ ctx.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
