# 《生物进化》（竞生岛）1–9 人在线联机版

基于纯 Node.js（零第三方依赖）构建的服务器端权威实时联机桌游，完整实现《游戏规则（最高解释）.docx》全部演化规则、跨设备音频系统与移动端适配界面。

## 核心特性

- **1–9 人跨设备实时联机**：基于 HTTP + SSE（Server-Sent Events）实现低延迟状态同步，支持创建房间、6 位房间号加入及一键复制邀请链接（`?room=XXXXXX`）。
- **AI 自动补位与托管**：不足 9 人的空位由服务器 AI 自动接管；支持房主调节 AI 思考速度，离线玩家可由房主一键切换 AI 托管，重连后自动恢复原席位。
- **服务器权威防作弊**：地质年代推进、瘟疫、14 项地质事件、骰子与概率判定、AI 决策及胜利条件均在服务端运行；其他玩家的隐藏状态不会下发至浏览器。
- **双引擎跨平台音频系统（v2.1）**：
  - **24 项核心技能 + 14 项地质事件合成音效**：基于 Web Audio API 实时合成，支持事件自动闪避（Ducking）与大厅试听室。
  - **6 首原创场景动态 BGM**：`The River of Life`（大厅/等待）、`Natural Selection`（常规对局）、`Predatory Pulse`（存活 ≤ 4 人或食物链崩溃）、`Echoes of Life`（联机结算界面单次播放）、`Cambian Depths`（寒武纪剧情循环）、`Reefs of Memory`（奥陶纪剧情循环），支持平滑交叉淡化（Crossfade）。
  - **全平台兼容策略**：鸿蒙（HarmonyOS / 华为浏览器 / ArkWeb）、Android、桌面端采用原生 `<audio>` 配合服务端 HTTP Range（`206`）流式秒开播放；iOS / iPadOS 采用 Web Audio `AudioBufferSourceNode` 引擎，兼顾音量调节与淡入淡出。
- **断线重连与实时聊天**：刷新页面或手机切后台断线后可自动/一键重连恢复席位，内置房间文字聊天频道。

## 项目结构

```text
jingshengdao/
├── package.json                  # 项目元信息（Node.js >= 18，零第三方依赖）
├── render.yaml                   # Render 一键部署配置
├── server.js                     # HTTP 服务与房间 API / SSE 入口
├── server/
│   ├── ai.js                     # AI 玩家决策逻辑
│   ├── constants.js              # 游戏常量、物种、技能与事件定义
│   ├── engine.js                 # 服务器权威游戏状态机与规则引擎
│   ├── rooms.js                  # 房间管理、成员心跳与 SSE 广播
│   └── static.js                 # 静态资源缓存、Gzip 压缩与音频 Range 分发
├── public/
│   ├── index.html                # 主页面与试听室/规则弹窗界面
│   ├── audio-engine.js           # Web Audio 音效合成 + 双引擎 BGM 管理器
│   ├── css/                      # 主题与工具样式
│   ├── js/                       # 前端主控、UI 渲染、特效、聊天与网络同步
│   └── assets/                   # 物种插画与 6 首背景音乐（M4A / MP3）
└── 游戏规则（最高解释）.docx      # 完整游戏规则文档
```

## 本地运行

需要 **Node.js 18+**，无需安装任何 `npm` 依赖：

```bash
node server.js
```

或使用：

```bash
npm start
```

启动后在浏览器访问 `http://localhost:3000`（默认端口可通过环境变量 `PORT` 修改）。

## 公网部署（Render）

项目已内置 `render.yaml`：

1. 将本项目上传至 GitHub 仓库。
2. 在 [Render](https://render.com) 新建 **Web Service** 并关联该仓库（或使用 Blueprint 自动读取 `render.yaml`）。
3. 部署完成后即可获得公网 HTTPS 访问地址，健康检查接口为 `/api/health`。
