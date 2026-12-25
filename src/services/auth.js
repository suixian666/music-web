import { request } from './http'

export function loginRequest({ username, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  })
}

export function registerRequest({ username, password, nickname }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: { username, password, nickname },
  })
}
