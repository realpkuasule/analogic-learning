# 开发实施计划 (Development Plan)

本计划基于 v1.0 静态原型和最新 PRD 制定，旨在将项目从原型阶段推进至生产就绪状态。

## Phase 1: 工程化重构 (Infrastructure)
**目标**：建立健壮的前端架构，分离数据层与视图层。

- [ ] **项目初始化与迁移**
    - [ ] 将 `prototype` 目录下的代码重构为正式项目结构（或直接在 `prototype` 基础上升级，建议重命名为 `app`）。
    - [ ] 安装必要依赖：`pinia` (状态管理), `pinia-plugin-persistedstate` (持久化), `@vueuse/core` (工具库), `marked` (Markdown 渲染)。
- [ ] **状态管理 (Store)**
    - [ ] 创建 `useConfigStore`：管理 API Key、模型选择、主题设置。
    - [ ] 创建 `useChatStore`：管理当前会话、历史记录列表、流式接收状态。
- [ ] **服务层封装 (Services)**
    - [ ] `llm.service.ts`: 封装 DeepSeek API 调用。
        - [ ] 实现 SSE (Server-Sent Events) 流式解析器。
        - [ ] 实现 Prompt 构造器（注入语境、严谨模式、格式要求）。
    - [ ] `storage.service.ts`: 封装 localStorage 操作（备份/恢复）。

## Phase 2: 核心功能开发 (Core Features)
**目标**：实现真实的业务逻辑与数据交互。

- [ ] **配置模块**
    - [ ] 完善 `SettingsModal`：绑定 `useConfigStore`，实现 Key 的保存与验证。
- [ ] **LLM 交互实现**
    - [ ] **Prompt Engineering**：调试 System Prompt，确保稳定输出 "Title" 和 "Body" 结构。
    - [ ] **流式渲染**：在 `ResultCard` 中实现打字机效果，并实时解析结构化数据。
- [ ] **会话管理**
    - [ ] 完善 `Sidebar`：绑定 `useChatStore`。
    - [ ] 实现“新会话”逻辑：清空当前状态，生成新 UUID。
    - [ ] 实现“删除会话”逻辑。
    - [ ] 实现“切换会话”逻辑：从 Store 恢复上下文。
- [ ] **数据导入/导出**
    - [ ] 实现 JSON 格式的导出功能。
    - [ ] 实现 JSON 文件的读取与校验逻辑。

## Phase 3: Docker 化与部署 (Dockerization)
**目标**：交付可部署的容器镜像。

- [ ] **Nginx 配置**
    - [ ] 编写 `nginx.conf`：
        - [ ] 配置 SPA 路由重定向 (`try_files $uri /index.html`)。
        - [ ] 配置反向代理 `/api/deepseek` -> `https://api.deepseek.com` (解决 CORS)。
- [ ] **Dockerfile 编写**
    - [ ] 使用 Multi-stage 构建：
        - [ ] Stage 1: Node 环境构建前端资源。
        - [ ] Stage 2: Nginx Alpine 托管静态文件。
- [ ] **验证**
    - [ ] 本地构建镜像并运行容器。
    - [ ] 验证 API 代理是否正常工作。

## Phase 4: 优化与验收 (Polishing)
**目标**：提升用户体验与代码质量。

- [ ] **UI/UX 细节**
    - [ ] 增加 Markdown 渲染支持（针对 Body 部分）。
    - [ ] 优化移动端侧边栏交互（点击遮罩关闭）。
    - [ ] 添加错误处理（Toast 提示）。
- [ ] **代码清理**
    - [ ] 移除硬编码的模拟数据。
    - [ ] 添加必要的代码注释。

## 执行顺序建议
建议按顺序执行：Phase 1 -> Phase 2 -> Phase 3 -> Phase 4。
目前优先开始 **Phase 1**。
