# Analogic Learning (类比学习助手)

一个基于 DeepSeek LLM 的智能学习助手，擅长将复杂、抽象的概念通过用户熟悉的语境（如西游记、三国演义、亲子生活、职场等）进行类比解释，让知识变得通俗易懂。

## 🌟 功能特性

- **多语境支持**：内置西游记、三国演义、亲子生活、大学生活、职场生存、小约翰、脱口秀等多种风格语境。
- **角色扮演**：AI 会根据选择的语境化身为评书先生、资深家长、职场老油条等角色。
- **流式响应**：实时流式输出，配合骨架屏加载动画，体验流畅。
- **历史记录**：自动保存会话历史，支持查看和管理。
- **深色模式**：完美支持 Light/Dark 主题切换。
- **移动端适配**：响应式设计，手机/桌面端均可完美使用。

## 🛠️ 技术栈

- **Frontend**: Vue 3, TypeScript, Tailwind CSS
- **State Management**: Pinia (with Persistence)
- **Build Tool**: Vite
- **AI Integration**: DeepSeek API (Server-Sent Events)

## 🚀 快速开始

### 本地开发

1. **安装依赖**
   ```bash
   npm install
   ```

2. **启动开发服务器**
   ```bash
   npm run dev
   ```

3. **配置 API Key**
   打开应用后，点击右上角设置图标，输入您的 DeepSeek API Key 即可开始使用。

### Docker 部署

本项目支持 Docker 容器化部署，内置 Nginx 服务器。

1. **构建并启动**
   ```bash
   docker-compose up -d --build
   ```

2. **访问应用**
   打开浏览器访问 `http://localhost:40817` (或您配置的端口)。

3. **停止服务**
   ```bash
   docker-compose down
   ```

## 📝 许可证

MIT License
