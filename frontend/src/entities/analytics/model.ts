import { api } from '../../shared/api/client'

export type Metric = {
  key: string
  label: string
  value: number | null
  suffix?: string
}

export type RequestStat = {
  id: string
  intent: string | null
  requests: number
  confidence: number | null
  fallbackRate: number
}

export type FallbackMessage = {
  id: number
  dialogId: number
  message: string
  intent: string | null
  confidence: number | null
  scenario: string | null
}

export const dialogStatus = {
  completed: 'Завершён',
  abandoned: 'Прерван',
  fallback: 'Не обработан',
  operator: 'Переведён на оператора',
}

export type ScenarioStat = {
  id: number
  name: string
  dialogs: { id: number; label: string; status: keyof typeof dialogStatus }[]
  completionRate: number | null
  abandonedRate: number | null
  fallbackRate: number | null
  operatorRate: number | null
}

export type DayStat = { date: string; requests: number; fallbacks: number }

export type ProjectAnalytics = {
  metrics: Metric[]
  requests: RequestStat[]
  fallbackMessages: FallbackMessage[]
  fallbackRate: number | null
  scenarios: ScenarioStat[]
  daily: DayStat[]
}

export type Message = { id: number; role: 'user' | 'bot' | 'operator'; text: string; sent_at: string }

export const fetchAnalytics = (projectId: string, signal: AbortSignal) =>
  api<ProjectAnalytics>(`/projects/${encodeURIComponent(projectId)}/analytics`, { signal })
export const fetchMessages = (projectId: string, dialogId: string, signal: AbortSignal) =>
  api<Message[]>(`/projects/${encodeURIComponent(projectId)}/dialogs/${dialogId}/messages`, { signal })
