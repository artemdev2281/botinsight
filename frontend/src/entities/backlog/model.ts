import { api, jsonBody } from '../../shared/api/client'

export const priorityLabels = { low: 'Низкий', medium: 'Средний', high: 'Высокий' }
export const statusLabels = { open: 'Открыта', in_progress: 'В работе', done: 'Выполнена' }
export const sourceLabels = { requests: 'Обращения', fallbacks: 'Fallback', scenarios: 'Сценарии', manual: 'Вручную' }
export const priorityColors = { low: 'blue', medium: 'orange', high: 'red' }

export type BacklogPriority = keyof typeof priorityLabels
export type BacklogStatus = keyof typeof statusLabels
export type BacklogSource = keyof typeof sourceLabels

export type BacklogFields = {
  title: string
  description: string
  priority: BacklogPriority
  status: BacklogStatus
  source: BacklogSource
}

export type BacklogItem = BacklogFields & {
  id: number
  project_id: number
  created_at: string
}

const backlogPath = (projectId: string) => `/projects/${encodeURIComponent(projectId)}/backlog`

export const fetchBacklog = (projectId: string, signal: AbortSignal) =>
  api<BacklogItem[]>(backlogPath(projectId), { signal })
export const createBacklogItem = (projectId: string, data: BacklogFields) =>
  api<BacklogItem>(backlogPath(projectId), jsonBody('POST', data))
export const updateBacklogItem = (projectId: string, id: number, data: BacklogFields) =>
  api<BacklogItem>(`${backlogPath(projectId)}/${id}`, jsonBody('PUT', data))
export const deleteBacklogItem = (projectId: string, id: number) =>
  api<void>(`${backlogPath(projectId)}/${id}`, { method: 'DELETE' })
