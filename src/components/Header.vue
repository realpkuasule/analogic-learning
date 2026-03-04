<script setup lang="ts">
import { useConfigStore } from '../stores/settings'
import { Sun, Moon, Settings, Menu } from 'lucide-vue-next'

const config = useConfigStore()
</script>

<template>
  <header class="w-full h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 md:px-8 z-20 relative">
    <div class="flex items-center gap-3">
      <!-- Mobile Menu Button -->
      <button 
        @click="config.toggleSidebar()"
        class="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
      >
        <Menu class="w-5 h-5" />
      </button>
      
      <div class="flex items-center gap-2">
        <span class="text-2xl">💡</span>
        <span class="text-lg font-bold text-slate-800 dark:text-white hidden sm:inline-block">懂了</span>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <button @click="config.toggleTheme()" class="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
        {{ config.theme === 'dark' ? '🌙' : '☀️' }}
      </button>
      <button @click="config.openSettings()" class="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full dark:text-white">⚙️</button>
    </div>
  </header>
</template>
