# UI 设计规范 (UI Design Spec)

本文档基于 PRD 定义了“生动解释助手”的视觉风格、布局结构及交互细节。当前版本已同步至 v1.0 原型实现。

## 1. 设计理念 (Design Philosophy)
*   **极简专业 (Minimalist Professional)**: 减少视觉噪音，聚焦内容。
*   **中性色彩 (Neutral Palette)**: 使用灰阶作为主色调，搭配紫色（Violet）作为品牌强调色。
*   **F型阅读模式 (F-Pattern)**: 优化信息层级，确保用户能快速扫描关键信息。
*   **响应式 (Responsive)**: 完美适配桌面端与移动端。

## 2. 全局样式 (Global Styles)

### 2.1 色彩系统 (Color System)
使用 Tailwind CSS 默认色板：
*   **主色 (Primary)**: `Slate-900` (深黑) / `White` (纯白)
*   **背景色 (Background)**:
    *   Light: `bg-slate-50` (整体), `bg-white` (卡片/Header/Sidebar)
    *   Dark: `bg-slate-900` (整体), `bg-slate-800` (卡片/Input), `bg-slate-900` (Header/Sidebar)
*   **文本色 (Text)**:
    *   Light: `text-slate-900` (主要), `text-slate-600` (次要)
    *   Dark: `text-slate-100` (主要), `text-slate-400` (次要)
*   **强调色 (Accent)**: `Violet-600` (Light), `Violet-400` (Dark)
*   **功能色**: `Green-500` (Success/Copy Feedback), `Red-500` (Error/Delete)

### 2.2 排版 (Typography)
*   **字体**: 系统默认无衬线字体栈。
*   **字号**:
    *   `text-xs`: 辅助标签 (UPPERCASE)
    *   `text-sm`: 按钮文本、侧边栏条目
    *   `text-base`: 正文
    *   `text-lg`: 输入框文本
    *   `text-xl`: 一句话解释内容
    *   `text-4xl/5xl`: 首页 Slogan

### 2.3 阴影与圆角 (Shadows & Radius)
*   **圆角**:
    *   `rounded-full`: 输入框、按钮、Logo 背景。
    *   `rounded-xl`: 结果卡片、模态框。
    *   `rounded-lg`: 侧边栏条目、小按钮。
*   **阴影**: `shadow-sm` (Input), `shadow-lg` (Card), `shadow-xl` (Hover Card).

## 3. 布局结构 (Layout)

### 3.1 整体框架
采用 **通栏 Header + 左右分栏** 结构：
*   **Header (Top)**:
    *   全宽 (`w-full`)，固定在顶部或随页面滚动（当前实现为 `sticky top-0`）。
    *   高度约 `64px` (`py-4`).
    *   内容：Logo ("💡 懂了") 左对齐；主题切换、设置按钮右对齐。
*   **Main Container (Bottom)**:
    *   **Sidebar (Left)**:
        *   Desktop: 相对定位，高度 `100%`，支持拖动调整宽度 (Min 220px)。
        *   Mobile: 绝对定位 (Overlay)，固定宽度 `w-64`，带阴影。
    *   **Content Area (Right)**:
        *   自适应宽度 (`flex-1`)，内部滚动 (`overflow-y-auto`)。
        *   最大内容宽 `max-w-5xl`。

## 4. 关键组件设计 (Component Specs)

### 4.1 输入操作区 (Input & Controls)
*   **输入框**:
    *   样式: 单行 (`h-14`)，全圆角 (`rounded-full`)。
    *   交互: 支持回车提交。
    *   提交按钮: 圆形图标按钮，绝对定位在输入框右侧内部。
*   **控制栏**:
    *   语境选择: Pill 形状单选组。
    *   严谨模式: Toggle 开关。

### 4.2 回答展示卡片 (Result Card)
*   **结构**:
    *   **Top Right**: 复制按钮 (Copy Icon -> Check Icon)。
    *   **Section 1**: "一句话解释" (Label + Content)。
    *   **Section 2**: "详细展开" (Label + Prose Content)。
    *   **Bottom**: 操作栏 (重试、编辑)。
*   **视觉**: 白色/深色背景，带边框和阴影，Hover 时阴影加深。

### 4.3 侧边栏 (Sidebar)
*   **配色**: Light (`bg-slate-50`), Dark (`bg-slate-900`)。
*   **条目**:
    *   Normal: `text-slate-700` / `text-slate-300`
    *   Active: `bg-slate-200` / `bg-slate-800` + `text-slate-900` / `text-white`
    *   Hover: `bg-slate-100` / `bg-slate-800/50`

### 4.4 设置模态框 (Settings Modal)
*   包含 API Key 输入 (Masked) 和模型选择 (Cards)。
*   Key 仅存储在本地。

## 5. 交互状态 (States)
*   **Loading**: 结果卡片显示骨架屏 (Pulse Animation)。
*   **Empty**: 首页显示 Slogan 和输入框。
*   **Copied**: 复制按钮变为绿色对号，2秒后恢复。
