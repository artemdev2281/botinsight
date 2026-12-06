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

export class AuthApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`HTTP ${status}`)
    this.status = status
  }
}

async function request(path: string, options: RequestInit) {
  const response = await fetch(`/api/auth/${path}`, options)
  if (!response.ok) {
    throw new AuthApiError(response.status)
  }
  return response
}

function post(path: string, data: object, signal?: AbortSignal) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
}

export async function registerUser(data: Credentials & { name: string }): Promise<void> {
  await post('register', data)
}

export async function loginUser(data: Credentials): Promise<TokenPair> {
  const response = await post('login', data)
  return response.json()
}

export async function refreshAccessToken(refreshToken: string, signal: AbortSignal): Promise<AccessToken> {
  const response = await post('refresh', { refresh_token: refreshToken }, signal)
  return response.json()
}

export async function getCurrentUser(accessToken: string, signal?: AbortSignal): Promise<User> {
  const response = await request('me', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })
  return response.json()
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await post('logout', { refresh_token: refreshToken })
}
