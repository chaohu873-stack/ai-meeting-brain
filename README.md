# AI Meeting Brain — 小团队会议助手

> 不是又一个视频会议工具。腾讯会议管「开会过程」，我们管「会前准备 + 会后跟进」。

专为 5-20 人小团队设计的 AI 会议大脑，聚焦解决会议信息分散、纪要整理耗时、待办遗漏、决策追溯困难等痛点。

## 核心差异点

| 能力 | 普通会议软件 | AI Meeting Brain |
|------|-------------|-----------------|
| 跨会议决策追踪 | ❌ | ✅ 同一议题在多次会议中的演变链路 |
| AI 关联推荐 | ❌ | ✅ 自动识别会议间主题关联 |
| 风险雷达 | ❌ | ✅ 主动发现逾期待办、停滞议题 |
| 转录 → AI 一键处理 | 部分 | ✅ 摘要 + 待办 + 决策一键提取 |

## 功能一览

- **仪表盘** — 风险雷达 · 今日会议 · 待办跟进 · 决策动态
- **会议管理** — CRUD · 状态切换 · 转录文本 · AI 摘要
- **决策追踪** — 按议题聚合 · 时间线视图 · 状态演变（提出 → 讨论 → 定论）
- **待办事项** — 按时间/优先级排序 · 关联会议来源
- **日历视图** — 月/周切换 · 会议密度一目了然
- **全局搜索** — `⌘K` 跨会议、笔记、待办全文检索
- **AI 能力** — 摘要生成 · 待办提取 · 决策提取（支持 DeepSeek / OpenAI 兼容接口）

## 技术栈

```
Frontend:  Vite + React 19 + TypeScript + Tailwind CSS 4 + Phosphor Icons
Backend:   Express 5 + TypeScript + Drizzle ORM + SQLite
AI:        OpenAI-compatible API (DeepSeek V4 by default)
```

## 项目结构

```
├── frontend/                # 前端应用
│   ├── src/
│   │   ├── components/      # 通用组件 (Layout, SearchDialog)
│   │   ├── pages/           # 页面组件 (Dashboard, Meetings, Todos...)
│   │   ├── lib/             # 工具函数 & API 客户端
│   │   └── index.css        # 全局样式 & 主题
│   ├── index.html
│   └── vite.config.ts
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── db/              # 数据库 (schema, seed, connection)
│   │   ├── routes/          # API 路由 (meetings, todos, ai...)
│   │   └── index.ts         # 入口
│   └── drizzle.config.ts
└── README.md
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装 & 启动

```bash
# 1. 克隆项目
git clone https://github.com/<your-username>/ai-meeting-brain.git
cd ai-meeting-brain

# 2. 启动后端
cd backend
npm install
npm run dev        # http://localhost:3001

# 3. 启动前端（新终端）
cd frontend
npm install
npm run dev        # http://localhost:5173
```

首次启动后端会自动创建 SQLite 数据库并填充 demo 数据。

### 配置 AI 服务

进入「设置」页面，填写：

| 配置项 | 默认值 |
|--------|--------|
| API Base URL | `https://api.deepseek.com` |
| API Key | (需自行填写) |
| 模型 | `deepseek-v4-pro` |

也支持 OpenAI、智谱、通义千问等兼容接口，修改 Base URL 和模型名即可。

## Demo 数据

项目内置了 3 周、10 场会议的真实场景 demo 数据，包含：

- 跨 6 场会议的用户体系方案从提出到定论的完整决策链
- 前端框架 Vue2→React 迁移的多轮争议与最终决策
- 会员系统、国际化等并行议题的进展追踪
- 逾期待办和停滞议题的风险信号

## License

MIT
