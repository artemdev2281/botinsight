export const refreshTokenKey = 'botinsight.refreshToken'
export const sessionEnded = 'botinsight.sessionEnded'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const errorMessages: Record<number, string> = {
  401: 'Сеанс завершён. Войдите снова.',
  403: 'Доступ запрещён.',
  404: 'Запись не найдена или недоступна.',
  409: 'Такая запись уже существует.',
  422: 'Проверьте введённые данные.',
  503: 'Сервер временно недоступен.',
}

let accessToken: string | null = null
let renewing: { token: string; promise: Promise<string> } | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function clearSession() {
  setAccessToken(null)
  sessionStorage.removeItem(refreshTokenKey)
  window.dispatchEvent(new Event(sessionEnded))
}

export function jsonBody(method: string, data: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, options)
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new Error('Не удалось связаться с сервером.', { cause: error })
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail = body?.detail
    let message = errorMessages[response.status] ?? `Ошибка сервера (${response.status}).`
    if (response.status === 422 && typeof detail === 'string') {
      message = detail
    } else if (response.status === 422 && Array.isArray(detail) && detail.length) {
      const field = detail[0].loc.slice(1).join('.')
      if (field) message += ` Проверьте поле «${field}».`
    }
    if (response.status === 409 && detail === 'Dialog external_id already exists in this project') {
      message = 'Диалог с таким ID уже есть в этом проекте. Импорт отменён.'
    }
    throw new ApiError(response.status, message)
  }
  if (response.status === 204) return undefined as T
  return response.json()
}

export function refreshAccessToken(token: string, signal?: AbortSignal) {
  return request<{ access_token: string }>('/auth/refresh', {
    ...jsonBody('POST', { refresh_token: token }),
    signal,
  })
}

function renewAccess(token: string) {
  if (renewing?.token === token) return renewing.promise

  const promise = refreshAccessToken(token)
    .then(({ access_token }) => {
      if (sessionStorage.getItem(refreshTokenKey) !== token) {
        throw new ApiError(401, errorMessages[401])
      }
      setAccessToken(access_token)
      return access_token
    })
    .finally(() => {
      if (renewing?.promise === promise) renewing = null
    })
  renewing = { token, promise }
  return promise
}

export async function api<T>(path: string, options: RequestInit = {}) {
  const firstAccess = accessToken
  const refresh = sessionStorage.getItem(refreshTokenKey)

  function send(token: string | null) {
    options.signal?.throwIfAborted()
    const headers = new Headers(options.headers)
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return request<T>(path, { ...options, headers })
  }

  try {
    return await send(firstAccess)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || options.signal?.aborted) throw error
    if (sessionStorage.getItem(refreshTokenKey) !== refresh) throw error
    if (!refresh) {
      clearSession()
      throw error
    }

    try {
      const token = accessToken && accessToken !== firstAccess ? accessToken : await renewAccess(refresh)
      return await send(token)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 &&
          sessionStorage.getItem(refreshTokenKey) === refresh) {
        clearSession()
      }
      throw error
    }
  }
}
