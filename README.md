# 个人 AI 学习站点

一个面向前端开发者的本地 AI 学习系统，包含系统化学习路径、学习进度管理、Markdown 学习总结、资料关联，以及独立的术语词云模块。

## 功能概览

- 系统化学习地图：按 `模块 -> 子模块 -> 知识点` 三层结构组织 AI 学习内容
- 学习状态管理：支持 `未开始`、`进行中`、`已完成`
- 优先级管理：支持 `高优先级`、`正常`、`低优先级`
- 时间预估：每个学习单元带预计学习时长
- 依赖关系：展示当前知识点需要先完成哪些前置模块
- Markdown 总结：为每个学习单元记录个人学习笔记
- 学习日志：为每个学习单元记录单次学习时间和当次摘要
- 每周回顾：按周复盘学习收获、卡点和下周聚焦
- 资料关联：给每个学习单元挂接文章、视频、课程、书籍、笔记
- 知识库 / RAG：支持录入学习资料、语义检索、重建索引，再调用模型生成带引用的答案
- 全局术语悬浮球：在任意页面快速记录术语
- 术语历史页：集中管理定义、比喻、用途、相关概念和困惑
- 学习统计：查看整体完成率、总学习时长和分层级统计

## 技术栈

- 前端：`React 18`、`React Router`、`Ant Design 5`、`CSS Module`
- 后端：`Node.js`、`Express`
- 数据库：`SQLite`（基于 `node:sqlite`，本机文件存储）
- 其他：`axios`、`react-markdown`

## 项目结构

```text
note/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.module.css
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── index.js
│       │   ├── GlossaryCard/
│       │   │   ├── index.jsx
│       │   │   └── index.module.css
│       │   ├── GlossaryForm/
│       │   │   ├── index.jsx
│       │   │   └── index.module.css
│       │   ├── GlossaryManager/
│       │   │   ├── index.jsx
│       │   │   ├── index.module.css
│       │   │   ├── utils.js
│       │   │   └── components/
│       │   └── GlossaryFloatingBall/
│       │       ├── index.jsx
│       │       └── index.module.css
│       ├── constants/
│       ├── hooks/
│       ├── pages/
│       │   ├── index.js
│       │   ├── LearningPathPage/
│       │   │   ├── index.jsx
│       │   │   ├── index.module.css
│       │   │   ├── constants.js
│       │   │   ├── utils.js
│       │   │   └── components/
│       │   ├── ProgressPage/
│       │   │   ├── index.jsx
│       │   │   ├── index.module.css
│       │   │   ├── constants.js
│       │   │   └── components/
│       │   ├── KnowledgeBasePage/
│       │   │   ├── index.jsx
│       │   │   ├── index.module.css
│       │   │   ├── constants.js
│       │   │   └── components/
│       │   └── GlossaryPage/
│       │       ├── index.jsx
│       │       └── index.module.css
│       └── services/
├── backend/
│   ├── database.db
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── controllers/
│       ├── db/
│       ├── models/
│       └── routes/
├── package.json
├── package-lock.json
├── README.md
└── AI学习计划-React版.md
```

## 启动方式

先在项目根目录安装依赖：

```bash
npm install
```

启动前后端联调：

```bash
npm run dev
```

默认地址：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:4000`

也可以单独启动：

```bash
npm run dev:frontend
npm run dev:backend
```

## 当前内置学习地图

系统已经预置了一套适合前端开发者学习 AI 大模型应用开发的路径，包含：

- `8` 个一级模块
- `104` 个学习单元
- `105` 条前置依赖关系
- 总学习量约 `170+` 小时

覆盖范围包括：

- AI 与机器学习基础认知
- 大语言模型原理与能力边界
- Prompt 工程
- 模型 API 集成与前端应用开发
- Embedding 与向量检索
- RAG 系统设计与调优
- AI 应用工程化能力
- 实战项目：个人 AI 学习助手

## 页面说明

前端页面目录现在统一采用以下约定：

- `pages/index.js` 负责页面统一导出，供 `App.jsx` 统一引用
- 每个页面目录中的 `index.jsx` 直接作为页面主体文件
- 仅当前页面使用的常量、工具函数和局部组件，放到各自页面目录内，避免继续堆积到单文件

这样拆分后，页面级代码会更容易继续演进，例如 `LearningPathPage` 内部已经拆成概览、树面板、详情面板和弹窗几个局部模块，但页面入口本身仍然保持直观。

组件层也采用类似约定：

- `components/index.js` 负责统一导出组件
- 每个组件默认使用独立目录，`index.jsx` 放组件主体
- 组件私有样式放在 `index.module.css`
- 只有该组件内部会复用的逻辑，再继续拆到自己的 `components/` 或 `utils.js`

### 学习路径

- 左侧树形结构展示完整学习地图
- 右侧查看当前学习单元详情
- 可设置状态、优先级和进度
- 可查看前置依赖
- 可为当前学习单元记录每次学习时间与简要摘要
- 可编写 Markdown 总结
- 可挂接个人学习资料

### 学习进度

- 查看一级模块总数、完成数、完成率
- 查看推荐总学习时长和已完成时长
- 查看真实累计学习时长、本周学习时长、学习记录数
- 查看按层级和按优先级的统计结果
- 编写本周回顾，记录收获、阻碍和下周重点
- 查看最近的学习记录流

### 术语词云

- 查看历史术语
- 搜索与标签筛选
- 编辑、删除术语
- 记录定义、比喻、用途、相关概念和困惑

### 知识库 / RAG

- 录入本地学习资料、文章摘录或个人笔记
- 自动切分成多个知识片段存入本地数据库
- 针对问题做本地相关片段检索
- 支持一键“生成答案”
- 优先基于检索片段回答，并展示引用来源
- 没有配置模型时，会自动降级为检索摘要模式
- 配置 embedding 后可启用语义检索，并手动重建索引

### 全局悬浮球

- 所有页面右侧都有可拖拽悬浮球
- 点击即可快速添加术语

## 数据存储说明

- 学习路径、学习总结、学习资料、术语数据、知识库文档都保存在本机 `SQLite` 文件中
- 数据库文件位置：`backend/database.db`
- 不依赖云端部署，适合个人本机长期使用

## 模型与 Embedding 配置

知识库页面现在已经支持：

- 检索片段
- 生成答案
- embedding 语义检索
- 索引重建

后端统一使用 **OpenAI 兼容接口**。  
这意味着你可以接：

- OpenAI
- 兼容 OpenAI 接口的国内/第三方模型服务
- 自己本地部署并暴露兼容接口的模型网关

在 `backend` 目录下创建环境变量文件，参考：

```bash
cp backend/ENV.example backend/.env
```

然后填写：

```bash
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4.1-mini
LLM_TEMPERATURE=0.2
EMBEDDING_API_KEY=
EMBEDDING_BASE_URL=
EMBEDDING_MODEL=text-embedding-3-small
```

字段说明：

- `LLM_API_KEY`：模型服务的 API Key
- `LLM_BASE_URL`：兼容 OpenAI 的服务地址
- `LLM_MODEL`：要使用的模型名
- `LLM_TEMPERATURE`：生成随机性，推荐先用 `0.2`
- `EMBEDDING_API_KEY`：embedding 服务 API Key，不填时默认复用 `LLM_API_KEY`
- `EMBEDDING_BASE_URL`：embedding 服务地址，不填时默认复用 `LLM_BASE_URL`
- `EMBEDDING_MODEL`：embedding 模型名，例如 `text-embedding-3-small`

推荐配置方式：

- 如果你的服务同时支持聊天和 embedding：只额外填写 `EMBEDDING_MODEL`
- 如果聊天模型和 embedding 来自不同供应商：分别填写 `EMBEDDING_API_KEY`、`EMBEDDING_BASE_URL`、`EMBEDDING_MODEL`

如果没有配置这些环境变量：

- 知识库页仍然可以正常做资料录入和片段检索
- 点击“生成答案”时会自动降级为“检索摘要模式”
- 不会影响站点其它功能

如果没有配置 embedding：

- 检索会默认走关键词模式
- 页面中会提示当前检索模式
- 点击“重建索引”时会提示你先配置 embedding

## 当前注意事项

- 后端使用的是 Node 自带的 `node:sqlite`
- 在较新的 Node 版本下，终端可能看到 `SQLite is an experimental feature` 提示
- 该提示不会影响当前本地学习站点正常使用
- `KnowledgeBasePage.module.css` 如果 IDE 偶尔报找不到，通常是编辑器诊断缓存问题；文件实际存在，刷新 IDE 诊断即可

## 后续可继续扩展

- 对接真正的向量数据库，替换当前本地 SQLite 中的向量缓存方案
- 术语关系图谱
- 学习日历与时间回顾
- 导出 Markdown / JSON
- 自定义学习地图编辑能力
