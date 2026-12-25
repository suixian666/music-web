import { computed, ref } from 'vue'
import { loginRequest, registerRequest } from './services/auth'
import { setTokenProvider } from './services/http'

const STORAGE_KEY = 'music.auth.session'

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    return session?.token && session?.user ? session : null
  } catch {
    return null
  }
}

function removeStoredSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // 浏览器禁用缓存时，只保留当前页面会话
  }
}

function isExpired(token) {
  try {
    const encoded = token.split('.')[1]
    if (!encoded) return true
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const payload = JSON.parse(atob(padded))
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

const storedSession = readStoredSession()
const initialSession = storedSession && !isExpired(storedSession.token) ? storedSession : null
if (storedSession && !initialSession) {
  removeStoredSession()
}

export const authToken = ref(initialSession?.token || '')
export const authUser = ref(initialSession?.user || null)
export const isLoggedIn = computed(() => Boolean(authToken.value && authUser.value))
export const displayName = computed(() => authUser.value?.nickname || authUser.value?.username || '')
export const avatarInitial = computed(() => Array.from(displayName.value.trim())[0] || '音')

setTokenProvider(() => authToken.value)

function saveSession(data) {
  if (!data?.token) {
    throw new Error('登录响应缺少 token')
  }

  const user = {
    userId: data.userId,
    username: data.username,
    nickname: data.nickname,
    avatarUrl: data.avatarUrl || null,
  }

  authToken.value = data.token
  authUser.value = user
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token: data.token, user }))
  } catch {
    // 浏览器禁用 sessionStorage 时，仍可在当前页面内完成登录
  }
}

export function clearSession() {
  authToken.value = ''
  authUser.value = null
  removeStoredSession()
}

export async function login(credentials) {
  const data = await loginRequest(credentials)
  saveSession(data)
  return data
}

export function register(payload) {
  return registerRequest(payload)
}

export function logout() {
  clearSession()
}
