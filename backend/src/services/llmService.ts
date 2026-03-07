interface LlmConfig {
  apiKey: string | undefined
  baseUrl: string
  model: string | undefined
  temperature: number
}

interface Chunk {
  id: string
  document_id: string
  document_title?: string
  document_source?: string
  chunk_index: number
  content: string
  score?: number
}

interface Reference {
  refId: number
  chunkId: string
  documentId: string
  title?: string
  source?: string
  chunkIndex: number
  score?: number
}

interface RagAnswerResult {
  mode: 'llm' | 'fallback'
  answer: string
  warning: string | null
  references: Reference[]
}

function getLlmConfig(): LlmConfig {
  return {
    apiKey: process.env.LLM_API_KEY,
    baseUrl: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.LLM_MODEL,
    temperature: Number(process.env.LLM_TEMPERATURE || 0.2),
  }
}

export function isLlmConfigured(): boolean {
  const config = getLlmConfig()
  return Boolean(config.apiKey && config.baseUrl && config.model)
}

export async function generateRagAnswer({
  query,
  chunks,
}: {
  query: string
  chunks: Chunk[]
}): Promise<RagAnswerResult> {
  const config = getLlmConfig()
  const references: Reference[] = chunks.slice(0, 5).map((chunk, index) => ({
    refId: index + 1,
    chunkId: chunk.id,
    documentId: chunk.document_id,
    title: chunk.document_title,
    source: chunk.document_source,
    chunkIndex: chunk.chunk_index,
    score: chunk.score,
  }))

  if (!isLlmConfigured()) {
    return {
      mode: 'fallback',
      answer: [
        '当前还没有配置模型 API，所以系统先给你返回了基于检索片段整理的摘要草稿。',
        '你可以先根据下面的引用片段继续学习；如果要启用完整 RAG 生成，请配置 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`。',
        '',
        ...chunks.slice(0, 3).map((chunk, index) => `要点 ${index + 1} [资料${index + 1}]：${chunk.content.trim()}`),
      ].join('\n'),
      warning: '未检测到模型配置，当前使用检索摘要代替模型生成答案。',
      references,
    }
  }

  const context = chunks
    .slice(0, 5)
    .map((chunk, index) => {
      const source = [chunk.document_title, chunk.document_source].filter(Boolean).join(' / ')
      return `【资料 ${index + 1}】\n来源：${source}\n片段：${chunk.content}`
    })
    .join('\n\n')

  const systemPrompt = [
    '你是一个帮助前端开发者学习 AI 大模型应用开发的助手。',
    '请严格基于提供的资料片段回答问题。',
    '如果资料不足以回答，请明确指出"根据当前资料无法完整回答"。',
    '回答要求：',
    '1. 先给出简洁结论',
    '2. 再用 2-4 个要点展开',
    '3. 尽量使用中文',
    '4. 不要编造资料中没有出现的事实',
    '5. 在关键结论后用 [资料1]、[资料2] 这种形式标注引用来源',
  ].join('\n')

  const userPrompt = [
    `用户问题：${query}`,
    '',
    '请参考以下资料片段：',
    context,
    '',
    '请输出一段结构清晰的回答，并尽量指出你的判断依据来自哪些资料片段。',
  ].join('\n')

  const response = await fetch(`${config.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: config.temperature,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`LLM API 请求失败: ${response.status} ${errorText}`)
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string
      }
    }>
  }
  const answer = data?.choices?.[0]?.message?.content?.trim()

  if (!answer) {
    throw new Error('LLM API 没有返回有效答案')
  }

  return {
    mode: 'llm',
    answer,
    warning: null,
    references,
  }
}
