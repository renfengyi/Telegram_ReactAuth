# TG授权登录测试项目

这是一个用于测试Telegram授权登录功能的React应用。

## 功能特性

- 🔐 Telegram授权登录按钮
- 📱 响应式设计
- 🎨 现代化UI界面
- 📊 用户信息展示
- 🔄 登录状态管理

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `env.example` 文件为 `.env.local`，并修改以下配置：

```bash
# 将 your_bot_username 替换为您的实际bot用户名（不包含@符号）
REACT_APP_BOT_USERNAME=your_bot_username
```

### 3. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 4. 构建生产版本

```bash
npm run build
```

## 使用方法

1. 确保您有一个Telegram Bot（可以通过 @BotFather 创建）
2. 在环境变量中设置正确的bot用户名
3. 启动应用后，点击"使用Telegram登录"按钮
4. 在弹出的Telegram窗口中授权登录
5. 查看返回的用户信息

## 项目结构

```
src/
├── App.tsx          # 主应用组件
├── App.css          # 应用样式
├── main.tsx         # 应用入口
└── index.css        # 全局样式
```

## 技术栈

- React 18
- TypeScript
- Vite
- @telegram-auth/react
- CSS3

## 注意事项

- 确保您的Telegram Bot已启用登录功能
- 在生产环境中，应该实现真实的后端验证逻辑
- 当前版本使用模拟验证，仅用于测试目的

## 许可证

MIT 