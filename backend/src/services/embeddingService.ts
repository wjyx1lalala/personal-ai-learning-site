interface EmbeddingConfig {
  apiKey: string | undefined
  baseUrl: string
  model: string | undefined
}

function getEmbeddingConfig(): EmbeddingConfig {
  return {
    apiKey: process.env.EMBEDDING_API_KEY || process.env.LLM_API_KEY,
    baseUrl: process.env.EMBEDDING_BASE_URL || process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.EMBEDDING_MODEL,
  }
}

export function isEmbeddingConfigured(): boolean {
  const config = getEmbeddingConfig()
  return Boolean(config.apiKey && config.baseUrl && config.model)
}

export async function createEmbedding(input: string | string[]): Promise<{ embedding: number[]; model: string }> {
  const config = getEmbeddingConfig()

  if (!isEmbeddingConfigured()) {
    throw new Error('未配置 embedding 服务')
  }

  const response = await fetch(`${config.baseUrl.replace(/\/$/, '')}/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      input,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Embedding API 请求失败: ${response.status} ${errorText}`)
  }

  const data = (await response.json()) as { data?: Array<{ embedding?: number[] }> }
  const embedding = data?.data?.[0]?.embedding

  if (!Array.isArray(embedding)) {
    throw new Error('Embedding API 没有返回有效向量')
  }

  return {
    embedding,
    model: config.model!,
  }
}

export function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
  if (!vectorA?.length || !vectorB?.length || vectorA.length !== vectorB.length) {
    return 0
  }

  let dot = 0
  let normA = 0
  let normB = 0

  for (let index = 0; index < vectorA.length; index += 1) {
    dot += vectorA[index] * vectorB[index]
    normA += vectorA[index] * vectorA[index]
    normB += vectorB[index] * vectorB[index]
  }

  if (!normA || !normB) return 0

  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}
