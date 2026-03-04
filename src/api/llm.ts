/**
 * LLM API 服务层
 * 封装 DeepSeek 聊天补全接口调用
 */

/**
 * 聊天消息接口
 */
export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * 聊天补全请求选项
 */
export interface ChatCompletionOptions {
  apiKey: string;
  model?: string;
  temperature?: number;
  onUpdate: (content: string) => void;
  onError?: (error: Error) => void;
  onFinish?: () => void;
}

/**
 * 聊天补全请求体接口 (DeepSeek API 规范)
 */
interface ChatCompletionRequest {
  model: string;
  messages: Message[];
  stream: boolean;
  temperature?: number;
  [key: string]: any;
}

/**
 * API 错误类
 */
export class ApiError extends Error {
  status: number;
  
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * 调用 DeepSeek 聊天补全接口 (流式响应)
 * @param messages 消息列表
 * @param options 配置选项
 * @returns Promise<void>
 */
export async function chatCompletion(
  messages: Message[],
  options: ChatCompletionOptions
): Promise<void> {
  const {
    apiKey,
    model = 'deepseek-chat',
    temperature = 0.7,
    onUpdate,
    onError,
    onFinish
  } = options;

  const url = 'https://api.deepseek.com/chat/completions';
  
  const requestBody: ChatCompletionRequest = {
    model,
    messages,
    stream: true,
    temperature
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ApiError(`API request failed with status ${response.status}: ${errorText}`, response.status);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;
      
      const lines = buffer.split('\n');
      // 保留最后一个可能不完整的行
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine || !trimmedLine.startsWith('data: ')) {
          continue;
        }

        const data = trimmedLine.slice(6);
        
        if (data === '[DONE]') {
          continue;
        }

        try {
          const json = JSON.parse(data);
          const content = json.choices?.[0]?.delta?.content || '';
          if (content) {
            onUpdate(content);
          }
        } catch (e) {
          console.warn('Failed to parse SSE message:', data, e);
        }
      }
    }
    
    // 处理剩余的 buffer（如果有）
    if (buffer.trim().startsWith('data: ') && buffer.trim() !== 'data: [DONE]') {
        try {
            const data = buffer.trim().slice(6);
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content || '';
            if (content) {
                onUpdate(content);
            }
        } catch (e) {
             console.warn('Failed to parse remaining SSE message:', buffer, e);
        }
    }

    if (onFinish) {
      onFinish();
    }
  } catch (error) {
    console.error('Chat completion error:', error);
    if (onError) {
      onError(error instanceof Error ? error : new Error(String(error)));
    } else {
      throw error;
    }
  }
}
