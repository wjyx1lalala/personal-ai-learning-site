import db from './database.js'
import type { LearningUnitLevel, LearningUnitStatus, LearningUnitPriority } from '../types/index.js'

const now = () => new Date().toISOString()

interface UnitInput {
  id: string
  parentId?: string | null
  title: string
  code: string
  level: LearningUnitLevel
  category: string
  priority?: LearningUnitPriority
  status?: LearningUnitStatus
  estHoursMin?: number
  estHoursMax?: number
  description?: string
  sortOrder?: number
}

interface Unit extends UnitInput {
  createdAt: string
  updatedAt: string
}

interface Dependency {
  id: string
  unitId: string
  dependsOnUnitId: string
}

function createUnit({
  id,
  parentId = null,
  title,
  code,
  level,
  category,
  priority = 'normal',
  status = 'not_started',
  estHoursMin = 0,
  estHoursMax = 0,
  description = '',
  sortOrder = 0,
}: UnitInput): Unit {
  return {
    id,
    parentId,
    title,
    code,
    level,
    category,
    priority,
    status,
    estHoursMin,
    estHoursMax,
    description,
    sortOrder,
    createdAt: now(),
    updatedAt: now(),
  }
}

function buildLearningSeed(): { units: Unit[]; dependencies: Dependency[] } {
  const units: Unit[] = []
  const dependencies: Dependency[] = []

  const addDependency = (unitId: string, dependsOnUnitId: string): void => {
    dependencies.push({
      id: `${unitId}__depends_on__${dependsOnUnitId}`,
      unitId,
      dependsOnUnitId,
    })
  }

  const addModule = (module: {
    id: string
    code: string
    title: string
    category: string
    priority: LearningUnitPriority
    estHoursMin: number
    estHoursMax: number
    sortOrder: number
    description: string
    submodules: Array<{
      id: string
      code: string
      title: string
      estHoursMin: number
      estHoursMax: number
      description: string
      priority?: LearningUnitPriority
      dependsOn?: string[]
      topics: Array<{
        id: string
        code: string
        title: string
        estHoursMin: number
        estHoursMax: number
        description: string
        priority?: LearningUnitPriority
        dependsOn?: string[]
      }>
    }>
  }): void => {
    units.push(
      createUnit({
        id: module.id,
        title: module.title,
        code: module.code,
        level: 'module',
        category: module.category,
        priority: module.priority,
        estHoursMin: module.estHoursMin,
        estHoursMax: module.estHoursMax,
        description: module.description,
        sortOrder: module.sortOrder,
      }),
    )

    module.submodules.forEach((submodule, subIndex) => {
      units.push(
        createUnit({
          id: submodule.id,
          parentId: module.id,
          title: submodule.title,
          code: submodule.code,
          level: 'submodule',
          category: module.category,
          priority: submodule.priority ?? module.priority,
          estHoursMin: submodule.estHoursMin,
          estHoursMax: submodule.estHoursMax,
          description: submodule.description,
          sortOrder: subIndex + 1,
        }),
      )

      if (submodule.dependsOn) {
        submodule.dependsOn.forEach((dependencyId) => addDependency(submodule.id, dependencyId))
      }

      submodule.topics.forEach((topic, topicIndex) => {
        units.push(
          createUnit({
            id: topic.id,
            parentId: submodule.id,
            title: topic.title,
            code: topic.code,
            level: 'topic',
            category: module.category,
            priority: topic.priority ?? submodule.priority ?? module.priority,
            estHoursMin: topic.estHoursMin,
            estHoursMax: topic.estHoursMax,
            description: topic.description,
            sortOrder: topicIndex + 1,
          }),
        )

        if (topic.dependsOn) {
          topic.dependsOn.forEach((dependencyId) => addDependency(topic.id, dependencyId))
        }
      })
    })
  }

  addModule({
    id: 'm1',
    code: 'M1',
    title: 'AI 与机器学习基础认知',
    category: '基础理论',
    priority: 'high',
    estHoursMin: 15,
    estHoursMax: 20,
    sortOrder: 1,
    description: '建立 AI、机器学习与大模型的整体认知，补齐后续所有模块都会用到的基础概念和直觉。',
    submodules: [
      {
        id: 'm1-1',
        code: 'M1.1',
        title: 'AI 世界地图',
        estHoursMin: 4,
        estHoursMax: 5,
        description: '先搞清楚 AI、ML、DL、LLM 分别是什么，知道自己要学的东西位于整个版图的哪一层。',
        topics: [
          {
            id: 'm1-1-1',
            code: 'M1.1.1',
            title: '区分 AI、机器学习、深度学习、大模型',
            estHoursMin: 1,
            estHoursMax: 1.5,
            description: '建立最基础的术语边界，避免后续把几个概念混为一谈。',
          },
          {
            id: 'm1-1-2',
            code: 'M1.1.2',
            title: '传统编程、机器学习和大模型应用的差异',
            estHoursMin: 1,
            estHoursMax: 1.5,
            description: '理解“写规则”和“让模型学规律”在工程上的区别。',
            dependsOn: ['m1-1-1'],
          },
          {
            id: 'm1-1-3',
            code: 'M1.1.3',
            title: '认识主流 AI 应用形态与使用场景',
            estHoursMin: 2,
            estHoursMax: 2,
            description: '从聊天、搜索、代码助手到工作流自动化，形成应用层全局视角。',
            dependsOn: ['m1-1-2'],
          },
        ],
      },
      {
        id: 'm1-2',
        code: 'M1.2',
        title: '机器学习核心概念',
        estHoursMin: 6,
        estHoursMax: 7,
        description: '掌握监督学习、数据集、损失函数等最常见概念，避免看资料时出现连续卡壳。',
        dependsOn: ['m1-1'],
        topics: [
          {
            id: 'm1-2-1',
            code: 'M1.2.1',
            title: '监督学习、无监督学习、强化学习直觉',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '知道不同学习范式在做什么，以及和大模型之间的关系。',
            dependsOn: ['m1-1-3'],
          },
          {
            id: 'm1-2-2',
            code: 'M1.2.2',
            title: '数据集、特征、标签、损失函数',
            estHoursMin: 2,
            estHoursMax: 2,
            description: '建立训练过程的最小概念集。',
            dependsOn: ['m1-2-1'],
          },
          {
            id: 'm1-2-3',
            code: 'M1.2.3',
            title: '训练集、验证集、测试集与过拟合',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '理解模型为什么会“学会题目但不会做新题”。',
            dependsOn: ['m1-2-2'],
          },
        ],
      },
      {
        id: 'm1-3',
        code: 'M1.3',
        title: '面向应用开发的数学直觉',
        estHoursMin: 5,
        estHoursMax: 8,
        description: '不追求推公式，但要建立向量、概率和相似度的直觉，为 embedding 与 RAG 做准备。',
        dependsOn: ['m1-2'],
        topics: [
          {
            id: 'm1-3-1',
            code: 'M1.3.1',
            title: '向量、矩阵与高维空间的直觉',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '理解文本为什么可以被表示成“坐标”。',
            dependsOn: ['m1-2-2'],
          },
          {
            id: 'm1-3-2',
            code: 'M1.3.2',
            title: '相似度、距离、余弦相似度',
            estHoursMin: 1.5,
            estHoursMax: 2.5,
            description: '这是理解 embedding 与检索排序的关键基础。',
            dependsOn: ['m1-3-1'],
          },
          {
            id: 'm1-3-3',
            code: 'M1.3.3',
            title: '概率和分布的最小直觉',
            estHoursMin: 1.5,
            estHoursMax: 2.5,
            description: '帮助理解“模型在预测下一个 token 的概率分布”。',
            dependsOn: ['m1-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm2',
    code: 'M2',
    title: '大语言模型原理与能力边界',
    category: 'LLM 原理',
    priority: 'high',
    estHoursMin: 18,
    estHoursMax: 24,
    sortOrder: 2,
    description: '理解 LLM 的工作方式、能力来源和局限性，避免把模型当成黑盒魔法。',
    submodules: [
      {
        id: 'm2-1',
        code: 'M2.1',
        title: '语言模型与 token 基础',
        estHoursMin: 5,
        estHoursMax: 7,
        description: '从“预测下一个 token”出发建立 LLM 的最小认知闭环。',
        dependsOn: ['m1-3'],
        topics: [
          {
            id: 'm2-1-1',
            code: 'M2.1.1',
            title: '语言模型到底在预测什么',
            estHoursMin: 1.5,
            estHoursMax: 2,
            description: '理解 next-token prediction 是什么，以及为什么能表现出复杂能力。',
            dependsOn: ['m1-3-3'],
          },
          {
            id: 'm2-1-2',
            code: 'M2.1.2',
            title: 'token、分词与上下文窗口',
            estHoursMin: 1.5,
            estHoursMax: 2.5,
            description: '知道 token 不是“字数”，上下文窗口不是“无限记忆”。',
            dependsOn: ['m2-1-1'],
          },
          {
            id: 'm2-1-3',
            code: 'M2.1.3',
            title: '为什么模型会产生幻觉',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '建立对幻觉、知识时效性和可信度的现实预期。',
            dependsOn: ['m2-1-2'],
          },
        ],
      },
      {
        id: 'm2-2',
        code: 'M2.2',
        title: 'Transformer 与注意力机制',
        estHoursMin: 7,
        estHoursMax: 9,
        description: '对注意力机制形成工程可用直觉，知道为什么上下文能被“关注”和组合。',
        dependsOn: ['m2-1'],
        topics: [
          {
            id: 'm2-2-1',
            code: 'M2.2.1',
            title: '注意力机制与 Query / Key / Value 的直觉',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '只要能解释成“怎么决定该看哪些上下文”就够了。',
            dependsOn: ['m2-1-2'],
          },
          {
            id: 'm2-2-2',
            code: 'M2.2.2',
            title: '位置编码与长上下文限制',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '理解模型如何知道词序，以及为什么长文本会变贵。',
            dependsOn: ['m2-2-1'],
          },
          {
            id: 'm2-2-3',
            code: 'M2.2.3',
            title: '从 Transformer 到 GPT 类模型',
            estHoursMin: 3,
            estHoursMax: 3,
            description: '建立“模型架构 -> 训练方式 -> 应用能力”的整体链路。',
            dependsOn: ['m2-2-2'],
          },
        ],
      },
      {
        id: 'm2-3',
        code: 'M2.3',
        title: '训练范式、对齐与能力边界',
        estHoursMin: 6,
        estHoursMax: 8,
        description: '知道预训练、指令微调、RLHF 等术语的意义，以及它们为什么影响使用体验。',
        dependsOn: ['m2-2'],
        topics: [
          {
            id: 'm2-3-1',
            code: 'M2.3.1',
            title: '预训练、指令微调、对齐的关系',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '理解“模型学知识”和“模型学会听话”是两回事。',
            dependsOn: ['m2-2-3'],
          },
          {
            id: 'm2-3-2',
            code: 'M2.3.2',
            title: '模型能力、偏见与安全约束',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '帮助你在产品设计中正确评估模型风险。',
            dependsOn: ['m2-3-1'],
          },
          {
            id: 'm2-3-3',
            code: 'M2.3.3',
            title: '开源模型、闭源模型与选型标准',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '从成本、效果、可控性、部署形态上建立选型框架。',
            dependsOn: ['m2-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm3',
    code: 'M3',
    title: 'Prompt 工程与任务设计',
    category: 'Prompt',
    priority: 'high',
    estHoursMin: 16,
    estHoursMax: 22,
    sortOrder: 3,
    description: '系统掌握提示词设计、任务拆解和基本评估方法，形成应用层的核心控制能力。',
    submodules: [
      {
        id: 'm3-1',
        code: 'M3.1',
        title: 'Prompt 基础结构',
        estHoursMin: 5,
        estHoursMax: 7,
        description: '熟悉 role、instruction、context、example、output format 等基础构件。',
        dependsOn: ['m2-1'],
        topics: [
          {
            id: 'm3-1-1',
            code: 'M3.1.1',
            title: 'Prompt 的常见组成部分与写法',
            estHoursMin: 1.5,
            estHoursMax: 2,
            description: '建立最常用的提示词心智模板。',
            dependsOn: ['m2-1-1'],
          },
          {
            id: 'm3-1-2',
            code: 'M3.1.2',
            title: 'few-shot、zero-shot 与格式约束',
            estHoursMin: 1.5,
            estHoursMax: 2.5,
            description: '理解示例和输出格式对稳定性的影响。',
            dependsOn: ['m3-1-1'],
          },
          {
            id: 'm3-1-3',
            code: 'M3.1.3',
            title: 'temperature、top_p、max_tokens 参数实验',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '通过动手实验掌握常见参数的真实效果。',
            dependsOn: ['m3-1-2'],
          },
        ],
      },
      {
        id: 'm3-2',
        code: 'M3.2',
        title: '面向场景的 Prompt 模板',
        estHoursMin: 5,
        estHoursMax: 7,
        description: '把提示词从单次对话提升为可复用的任务模板。',
        dependsOn: ['m3-1'],
        topics: [
          {
            id: 'm3-2-1',
            code: 'M3.2.1',
            title: '总结、改写、分类、抽取类任务模板',
            estHoursMin: 1.5,
            estHoursMax: 2,
            description: '掌握最常见文本处理任务的 Prompt 套路。',
            dependsOn: ['m3-1-3'],
          },
          {
            id: 'm3-2-2',
            code: 'M3.2.2',
            title: '问答与多轮对话 Prompt 设计',
            estHoursMin: 1.5,
            estHoursMax: 2.5,
            description: '关注上下文组织、角色约束和回复风格控制。',
            dependsOn: ['m3-2-1'],
          },
          {
            id: 'm3-2-3',
            code: 'M3.2.3',
            title: '代码辅助与前端开发场景 Prompt',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '把 Prompt 工程真正落到你的本职工作场景中。',
            dependsOn: ['m3-2-2'],
          },
        ],
      },
      {
        id: 'm3-3',
        code: 'M3.3',
        title: 'Prompt 评估、迭代与防御',
        estHoursMin: 6,
        estHoursMax: 8,
        description: '建立“Prompt 不是玄学，需要迭代和评估”的工程意识。',
        dependsOn: ['m3-2'],
        topics: [
          {
            id: 'm3-3-1',
            code: 'M3.3.1',
            title: '设计 Prompt 对照实验与评估样例',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '用少量高质量样例来验证 Prompt 的稳定性。',
            dependsOn: ['m3-2-3'],
          },
          {
            id: 'm3-3-2',
            code: 'M3.3.2',
            title: 'Prompt 注入与输出越界的基本防护',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '初步了解提示词安全与输入隔离。',
            dependsOn: ['m3-3-1'],
          },
          {
            id: 'm3-3-3',
            code: 'M3.3.3',
            title: '把 Prompt 从文本提升为代码资产',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '形成版本管理、模板管理和迭代记录的习惯。',
            dependsOn: ['m3-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm4',
    code: 'M4',
    title: '模型 API 集成与前端应用开发',
    category: '应用开发',
    priority: 'high',
    estHoursMin: 24,
    estHoursMax: 32,
    sortOrder: 4,
    description: '把 LLM 能力接入真实前端应用，形成最小 AI 产品开发闭环。',
    submodules: [
      {
        id: 'm4-1',
        code: 'M4.1',
        title: '模型 API 调用基础',
        estHoursMin: 7,
        estHoursMax: 9,
        description: '掌握认证、请求结构、返回数据、错误处理和调用封装。',
        dependsOn: ['m3-1'],
        topics: [
          {
            id: 'm4-1-1',
            code: 'M4.1.1',
            title: 'REST、认证、错误码与重试机制复盘',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '站在 AI API 调用的视角重学一次接口工程基础。',
            dependsOn: ['m3-1-3'],
          },
          {
            id: 'm4-1-2',
            code: 'M4.1.2',
            title: 'Chat Completion / Responses 接口实践',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '用脚本和 Postman/前端页面真正跑通模型调用。',
            dependsOn: ['m4-1-1'],
          },
          {
            id: 'm4-1-3',
            code: 'M4.1.3',
            title: '封装一个可复用的前端模型请求层',
            estHoursMin: 3,
            estHoursMax: 3.5,
            description: '把模型调用抽象成可复用 hooks / service，而不是散落在组件里。',
            dependsOn: ['m4-1-2'],
          },
        ],
      },
      {
        id: 'm4-2',
        code: 'M4.2',
        title: 'React 聊天与问答类界面',
        estHoursMin: 8,
        estHoursMax: 11,
        description: '完成消息列表、输入框、流式返回、错误提示等常见 AI 交互。',
        dependsOn: ['m4-1'],
        topics: [
          {
            id: 'm4-2-1',
            code: 'M4.2.1',
            title: '消息列表、输入区与对话状态组织',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '设计清晰的数据结构来管理多轮对话。',
            dependsOn: ['m4-1-3'],
          },
          {
            id: 'm4-2-2',
            code: 'M4.2.2',
            title: '流式响应 UI 与打字机效果',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '处理 streaming、取消请求和消息增量更新。',
            dependsOn: ['m4-2-1'],
          },
          {
            id: 'm4-2-3',
            code: 'M4.2.3',
            title: '错误、空状态、重试与会话体验打磨',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '让 AI 页面真正具备产品可用性，而不是只会“跑通”。',
            dependsOn: ['m4-2-2'],
          },
        ],
      },
      {
        id: 'm4-3',
        code: 'M4.3',
        title: 'Node 代理层与服务端整合',
        estHoursMin: 9,
        estHoursMax: 12,
        description: '通过后端隐藏密钥、统一日志和业务逻辑，让前端接入更安全可维护。',
        dependsOn: ['m4-2'],
        topics: [
          {
            id: 'm4-3-1',
            code: 'M4.3.1',
            title: '用 Express 建一个最小模型代理服务',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '把模型调用从浏览器迁移到后端。',
            dependsOn: ['m4-1-2'],
          },
          {
            id: 'm4-3-2',
            code: 'M4.3.2',
            title: '服务端日志、错误透传与统一响应结构',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '让前后端之间的故障定位更直接。',
            dependsOn: ['m4-3-1'],
          },
          {
            id: 'm4-3-3',
            code: 'M4.3.3',
            title: '为后续 RAG 和业务扩展预留服务层结构',
            estHoursMin: 4,
            estHoursMax: 5,
            description: '建立 controller / model / service 分层意识。',
            dependsOn: ['m4-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm5',
    code: 'M5',
    title: 'Embedding、向量检索与语义搜索',
    category: '向量检索',
    priority: 'high',
    estHoursMin: 20,
    estHoursMax: 27,
    sortOrder: 5,
    description: '建立 embedding 与语义检索的完整认知，为 RAG 打地基。',
    submodules: [
      {
        id: 'm5-1',
        code: 'M5.1',
        title: 'Embedding 基础与相似度',
        estHoursMin: 6,
        estHoursMax: 8,
        description: '知道文本如何映射成向量，以及相似度是如何计算出来的。',
        dependsOn: ['m1-3', 'm2-1'],
        topics: [
          {
            id: 'm5-1-1',
            code: 'M5.1.1',
            title: '理解 embedding 的输入、输出和使用场景',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '明白 embedding 不是“摘要”，而是便于语义比较的向量表示。',
            dependsOn: ['m1-3-2', 'm2-1-2'],
          },
          {
            id: 'm5-1-2',
            code: 'M5.1.2',
            title: '动手比较余弦相似度与语义匹配效果',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '通过几个实际例子理解为什么“相近意思”会靠得更近。',
            dependsOn: ['m5-1-1'],
          },
          {
            id: 'm5-1-3',
            code: 'M5.1.3',
            title: '不同 embedding 模型与成本效果对比',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '为后续选型建立经验标准。',
            dependsOn: ['m5-1-2'],
          },
        ],
      },
      {
        id: 'm5-2',
        code: 'M5.2',
        title: '向量数据库与检索索引',
        estHoursMin: 7,
        estHoursMax: 9,
        description: '理解向量索引和近似搜索，不再把向量库当成神秘黑盒。',
        dependsOn: ['m5-1'],
        topics: [
          {
            id: 'm5-2-1',
            code: 'M5.2.1',
            title: '为什么需要向量数据库和 ANN',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '知道规模上来后为什么不能直接全量暴力比对。',
            dependsOn: ['m5-1-2'],
          },
          {
            id: 'm5-2-2',
            code: 'M5.2.2',
            title: '选择并接入一个向量存储方案',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '根据你的本地学习场景建立最低成本的接入能力。',
            dependsOn: ['m5-2-1'],
          },
          {
            id: 'm5-2-3',
            code: 'M5.2.3',
            title: '实现一个语义搜索小 demo',
            estHoursMin: 3,
            estHoursMax: 3,
            description: '把 embedding、存储、搜索真正串起来。',
            dependsOn: ['m5-2-2'],
          },
        ],
      },
      {
        id: 'm5-3',
        code: 'M5.3',
        title: '文档切分与索引策略',
        estHoursMin: 7,
        estHoursMax: 10,
        description: '理解 chunking、元数据和召回策略，这是 RAG 效果的核心变量之一。',
        dependsOn: ['m5-2'],
        topics: [
          {
            id: 'm5-3-1',
            code: 'M5.3.1',
            title: 'chunking 策略与文档切分粒度',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '过大过小都会影响召回和生成效果。',
            dependsOn: ['m5-2-3'],
          },
          {
            id: 'm5-3-2',
            code: 'M5.3.2',
            title: '为文档加元数据与过滤条件',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '让后续检索具备更强的可控性。',
            dependsOn: ['m5-3-1'],
          },
          {
            id: 'm5-3-3',
            code: 'M5.3.3',
            title: '构建个人笔记索引的最小工具链',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '把自己的 Markdown/文档真正变成可检索知识库。',
            dependsOn: ['m5-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm6',
    code: 'M6',
    title: 'RAG 系统设计与实战',
    category: 'RAG',
    priority: 'high',
    estHoursMin: 24,
    estHoursMax: 32,
    sortOrder: 6,
    description: '把检索、上下文拼装和生成串成一个完整系统，做出真正有知识边界的 AI 应用。',
    submodules: [
      {
        id: 'm6-1',
        code: 'M6.1',
        title: 'RAG 基础链路',
        estHoursMin: 7,
        estHoursMax: 9,
        description: '先把检索增强生成的完整链路拆清楚，再开始做代码实现。',
        dependsOn: ['m5-3', 'm4-3'],
        topics: [
          {
            id: 'm6-1-1',
            code: 'M6.1.1',
            title: '理解召回、重排、上下文拼装、生成',
            estHoursMin: 2,
            estHoursMax: 3,
            description: 'RAG 的每一步都要知道它在解决什么问题。',
            dependsOn: ['m5-3-3', 'm4-3-3'],
          },
          {
            id: 'm6-1-2',
            code: 'M6.1.2',
            title: '设计最小 RAG pipeline',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '从一组小文档开始，把整个流程先跑通。',
            dependsOn: ['m6-1-1'],
          },
          {
            id: 'm6-1-3',
            code: 'M6.1.3',
            title: '识别常见失败模式与排查顺序',
            estHoursMin: 3,
            estHoursMax: 3,
            description: '知道检索不准、上下文污染、答案跑偏分别该看哪里。',
            dependsOn: ['m6-1-2'],
          },
        ],
      },
      {
        id: 'm6-2',
        code: 'M6.2',
        title: '基于个人资料的问答系统',
        estHoursMin: 9,
        estHoursMax: 12,
        description: '围绕你的本地资料，做一个真正能回答问题并显示来源的知识助手。',
        dependsOn: ['m6-1'],
        topics: [
          {
            id: 'm6-2-1',
            code: 'M6.2.1',
            title: '导入 Markdown / 文本资料并建立索引',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '完成资料导入、清洗、切分和索引存储。',
            dependsOn: ['m6-1-2'],
          },
          {
            id: 'm6-2-2',
            code: 'M6.2.2',
            title: '实现带引用来源的问答接口',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '回答之外还要返回依据，降低幻觉风险。',
            dependsOn: ['m6-2-1'],
          },
          {
            id: 'm6-2-3',
            code: 'M6.2.3',
            title: '前端展示答案、来源片段与召回信息',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '形成更像产品而不是 demo 的 RAG 体验。',
            dependsOn: ['m6-2-2'],
          },
        ],
      },
      {
        id: 'm6-3',
        code: 'M6.3',
        title: 'RAG 评估与调优',
        estHoursMin: 8,
        estHoursMax: 11,
        description: '用工程视角持续提升效果，而不是靠感觉调参数。',
        dependsOn: ['m6-2'],
        topics: [
          {
            id: 'm6-3-1',
            code: 'M6.3.1',
            title: '设计测试问题集与效果评估标准',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '为调优建立稳定的比较基线。',
            dependsOn: ['m6-2-3'],
          },
          {
            id: 'm6-3-2',
            code: 'M6.3.2',
            title: '调优 chunking、召回数量与上下文拼装',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '优先解决召回质量和上下文利用率问题。',
            dependsOn: ['m6-3-1'],
          },
          {
            id: 'm6-3-3',
            code: 'M6.3.3',
            title: '记录调参过程并沉淀自己的 RAG 方法论',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '把踩坑经验写成可复用原则，而不是一次性试验。',
            dependsOn: ['m6-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm7',
    code: 'M7',
    title: 'AI 应用工程化与产品化能力',
    category: '工程实践',
    priority: 'normal',
    estHoursMin: 20,
    estHoursMax: 27,
    sortOrder: 7,
    description: '把 demo 进化为稳定可维护的产品雏形，补上成本、稳定性、可观测性和测试能力。',
    submodules: [
      {
        id: 'm7-1',
        code: 'M7.1',
        title: '稳定性、成本与安全',
        estHoursMin: 6,
        estHoursMax: 8,
        description: '理解真实 AI 产品最常见的线上问题和资源约束。',
        dependsOn: ['m4-3', 'm6-1'],
        topics: [
          {
            id: 'm7-1-1',
            code: 'M7.1.1',
            title: '限流、重试、超时与幂等',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '解决高频调用场景里的基本稳定性问题。',
            dependsOn: ['m4-3-2'],
          },
          {
            id: 'm7-1-2',
            code: 'M7.1.2',
            title: 'token 成本、缓存与模型选型策略',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '从产品成本角度建立对模型调用的敏感度。',
            dependsOn: ['m7-1-1'],
          },
          {
            id: 'm7-1-3',
            code: 'M7.1.3',
            title: 'Prompt 注入、数据泄露与基础安全防护',
            estHoursMin: 2,
            estHoursMax: 2.5,
            description: '初步识别 AI 产品在安全上的独特风险。',
            dependsOn: ['m7-1-2', 'm3-3-2'],
          },
        ],
      },
      {
        id: 'm7-2',
        code: 'M7.2',
        title: '可观测性与质量评估',
        estHoursMin: 7,
        estHoursMax: 9,
        description: '建立日志、埋点、反馈和评估机制，让问题能被看见和追踪。',
        dependsOn: ['m7-1'],
        topics: [
          {
            id: 'm7-2-1',
            code: 'M7.2.1',
            title: '日志、链路追踪与关键指标',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '知道线上要看哪些数据，才能定位 AI 功能问题。',
            dependsOn: ['m7-1-1'],
          },
          {
            id: 'm7-2-2',
            code: 'M7.2.2',
            title: '人工评审、用户反馈与回归样例',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '把主观体验转成可重复验证的质量资产。',
            dependsOn: ['m7-2-1'],
          },
          {
            id: 'm7-2-3',
            code: 'M7.2.3',
            title: '建立 AI 功能的基础测试思路',
            estHoursMin: 3,
            estHoursMax: 3,
            description: '知道哪些逻辑可以自动测试，哪些需要样例评估。',
            dependsOn: ['m7-2-2'],
          },
        ],
      },
      {
        id: 'm7-3',
        code: 'M7.3',
        title: '前后端架构整理与可维护性',
        estHoursMin: 7,
        estHoursMax: 10,
        description: '沉淀适合 AI 应用的前后端工程结构，提升长期演进能力。',
        priority: 'low',
        dependsOn: ['m7-2'],
        topics: [
          {
            id: 'm7-3-1',
            code: 'M7.3.1',
            title: '前端组件、hooks、services 分层',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '形成 AI 页面和普通业务页面都适用的代码组织习惯。',
            dependsOn: ['m4-2-3'],
          },
          {
            id: 'm7-3-2',
            code: 'M7.3.2',
            title: '后端 routes、controllers、models、services 分层',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '避免 AI 项目越做越乱，后面难以增加新能力。',
            dependsOn: ['m4-3-3'],
          },
          {
            id: 'm7-3-3',
            code: 'M7.3.3',
            title: '重构自己的项目结构并写维护文档',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '把前面学到的工程意识真正落到自己的项目里。',
            dependsOn: ['m7-3-1', 'm7-3-2'],
          },
        ],
      },
    ],
  })

  addModule({
    id: 'm8',
    code: 'M8',
    title: '实战项目：个人 AI 学习助手',
    category: '项目实战',
    priority: 'high',
    estHoursMin: 34,
    estHoursMax: 48,
    sortOrder: 8,
    description: '把整条学习路径最终收束到一个完整项目里，包含学习路径管理、术语词云、RAG 问答与工程化打磨。',
    submodules: [
      {
        id: 'm8-1',
        code: 'M8.1',
        title: '需求、架构与数据设计',
        estHoursMin: 8,
        estHoursMax: 11,
        description: '先设计再编码，确保项目不是功能堆砌而是系统化实现。',
        dependsOn: ['m4-3', 'm6-1', 'm7-3'],
        topics: [
          {
            id: 'm8-1-1',
            code: 'M8.1.1',
            title: '梳理功能清单与用户流程',
            estHoursMin: 2,
            estHoursMax: 3,
            description: '明确学习路径、进度、词云、资料管理和问答的关系。',
            dependsOn: ['m7-3-3'],
          },
          {
            id: 'm8-1-2',
            code: 'M8.1.2',
            title: '设计数据库表、接口与前端状态模型',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '沉淀一个可扩展的数据层方案。',
            dependsOn: ['m8-1-1'],
          },
          {
            id: 'm8-1-3',
            code: 'M8.1.3',
            title: '规划里程碑与高低优先级功能',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '避免项目一上来就变得过大而难以推进。',
            dependsOn: ['m8-1-2'],
          },
        ],
      },
      {
        id: 'm8-2',
        code: 'M8.2',
        title: '核心功能实现',
        estHoursMin: 17,
        estHoursMax: 24,
        description: '完成学习地图、术语词云、进度和资料管理等核心页面与接口。',
        dependsOn: ['m8-1'],
        topics: [
          {
            id: 'm8-2-1',
            code: 'M8.2.1',
            title: '实现学习路径、依赖关系与状态管理',
            estHoursMin: 5,
            estHoursMax: 7,
            description: '先把最核心的学习地图模块做完整。',
            dependsOn: ['m8-1-3'],
          },
          {
            id: 'm8-2-2',
            code: 'M8.2.2',
            title: '实现术语词云、全局悬浮录入与历史管理',
            estHoursMin: 4,
            estHoursMax: 6,
            description: '兼顾随时记录与集中回顾两个场景。',
            dependsOn: ['m8-2-1'],
          },
          {
            id: 'm8-2-3',
            code: 'M8.2.3',
            title: '实现学习总结、资源关联与进度统计',
            estHoursMin: 8,
            estHoursMax: 11,
            description: '让站点真正成为你的学习操作系统，而不是静态任务板。',
            dependsOn: ['m8-2-2'],
          },
        ],
      },
      {
        id: 'm8-3',
        code: 'M8.3',
        title: '知识问答与项目打磨',
        estHoursMin: 9,
        estHoursMax: 13,
        description: '把 RAG 能力和整体产品体验整合起来，形成一版真正可长期使用的个人工具。',
        dependsOn: ['m8-2', 'm6-3'],
        topics: [
          {
            id: 'm8-3-1',
            code: 'M8.3.1',
            title: '接入个人资料问答能力',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '让学习站点具备知识回顾和资料问答能力。',
            dependsOn: ['m8-2-3', 'm6-2-3'],
          },
          {
            id: 'm8-3-2',
            code: 'M8.3.2',
            title: '做一轮交互、性能与稳定性打磨',
            estHoursMin: 3,
            estHoursMax: 4,
            description: '修小问题、补状态、优化体验，让它真的愿意被你长期使用。',
            dependsOn: ['m8-3-1'],
          },
          {
            id: 'm8-3-3',
            code: 'M8.3.3',
            title: '写项目复盘，总结自己的 AI 应用开发方法论',
            estHoursMin: 3,
            estHoursMax: 5,
            description: '把项目经验转成之后能复用的能力与文档。',
            dependsOn: ['m8-3-2'],
          },
        ],
      },
    ],
  })

  return { units, dependencies }
}

export function seedLearningPath(): void {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM learning_units').get() as { count: number }
  if (existing.count > 0) {
    console.log('ℹ️ 学习地图已存在，跳过初始化种子数据')
    return
  }

  const { units, dependencies } = buildLearningSeed()
  const insertUnit = db.prepare(`
    INSERT INTO learning_units (
      id, parent_id, title, code, level, category, priority, status,
      est_hours_min, est_hours_max, description, progress_percent,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
  `)

  const insertDependency = db.prepare(`
    INSERT INTO learning_unit_dependencies (id, unit_id, depends_on_unit_id)
    VALUES (?, ?, ?)
  `)

  db.exec('BEGIN')
  try {
    units.forEach((unit) => insertUnit.run(
      unit.id,
      unit.parentId || null,
      unit.title,
      unit.code,
      unit.level,
      unit.category,
      unit.priority || 'normal',
      unit.status || 'not_started',
      unit.estHoursMin || 0,
      unit.estHoursMax || 0,
      unit.description || '',
      unit.sortOrder || 0,
      unit.createdAt,
      unit.updatedAt
    ))
    dependencies.forEach((dependency) => insertDependency.run(
      dependency.id,
      dependency.unitId,
      dependency.dependsOnUnitId
    ))
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error as Error
  }
  console.log(`✅ 已初始化默认学习地图：${units.length} 个学习单元，${dependencies.length} 条依赖关系`)
}
