const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

let tokenProvider = () => ''

export function setTokenProvider(provider) {
  tokenProvider = provider
}

export class ApiError extends Error {
  constructor(message, code = null, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export async function request(path, options = {}) {
  const { method = 'GET', body, auth = false, timeout = 12000 } = options
  const headers = { Accept: 'application/json' }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth) {
    const token = tokenProvider()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError('请求超时，请稍后重试')
    }
    throw new ApiError('无法连接登录服务，请确认后端已启动后重试')
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    // 代理或网关异常时，响应体可能不是 JSON
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok || payload?.code !== 200) {
    throw new ApiError(
      payload?.message || `请求失败（${response.status}）`,
      payload?.code ?? null,
      response.status,
    )
  }

  return payload.data
}
