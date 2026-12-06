import { jsonBody, request } from '../../shared/api/client'

export { ApiError as AuthApiError } from '../../shared/api/client'

export type Credentials = {
  email: string
  password: string
}

export type User = {
  id: number
  name: string
  email: string
}

type AccessToken = {
  access_token: string
}

type TokenPair = AccessToken & {
  refresh_token: string
}

export async function registerUser(data: Credentials & { name: string }): Promise<void> {
  await request('/auth/register', jsonBody('POST', data))
}

export function loginUser(data: Credentials) {
  return request<TokenPair>('/auth/login', jsonBody('POST', data))
}

export function getCurrentUser(accessToken: string, signal?: AbortSignal) {
  return request<User>('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await request('/auth/logout', jsonBody('POST', { refresh_token: refreshToken }))
}
