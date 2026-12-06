import { api, jsonBody } from '../../shared/api/client'

export type Project = {
  id: number
  name: string
  description: string
  created_at: string
}

// Данные, которые пользователь вводит в форме создания проекта.
export type NewProject = {
  name: string
  description: string
}

export const fetchProjects = (_key: string, signal: AbortSignal) =>
  api<Project[]>('/projects', { signal })
export const fetchProject = (id: string, signal: AbortSignal) =>
  api<Project>(`/projects/${encodeURIComponent(id)}`, { signal })
export const createProject = (data: NewProject) =>
  api<Project>('/projects', jsonBody('POST', data))
export const updateProject = (id: number, data: NewProject) =>
  api<Project>(`/projects/${id}`, jsonBody('PUT', data))
export const deleteProject = (id: number) =>
  api<void>(`/projects/${id}`, { method: 'DELETE' })
