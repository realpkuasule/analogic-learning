/**
 * 尝试解析部分完整的 JSON 字符串
 * 主要用于流式传输场景，提取已生成的字段
 */
export function parsePartialJson(jsonString: string): { title: string; body: string } | null {
  if (!jsonString) return null

  // 1. 尝试直接解析（如果是完整的）
  try {
    const parsed = JSON.parse(jsonString)
    return {
      title: parsed.title || '',
      body: parsed.body || ''
    }
  } catch (e) {
    // 解析失败，尝试手动提取
  }

  // 2. 正则提取 title
  // 匹配 "title": "..." 或 "title": "
  let title = ''
  const titleMatch = jsonString.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)/)
  if (titleMatch) {
    title = titleMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n')
  }

  // 3. 正则提取 body
  // 匹配 "body": "..." 或 "body": "
  let body = ''
  const bodyMatch = jsonString.match(/"body"\s*:\s*"((?:[^"\\]|\\.)*)/)
  if (bodyMatch) {
    body = bodyMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n')
  }

  // 如果连 key 都没有，可能还是空
  if (!title && !body) {
    // 可能是刚开始生成 "{"
    return null
  }

  return { title, body }
}
