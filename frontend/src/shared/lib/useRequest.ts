import { useEffect, useState } from 'react'

type Result<T> = {
  key: string
  version: number
  data: T | null
  error: string | null
}

export function useRequest<T>(request: (key: string, signal: AbortSignal) => Promise<T>, key = '') {
  const [result, setResult] = useState<Result<T> | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    request(key, signal)
      .then((data) => {
        if (!signal.aborted) setResult({ key, version, data, error: null })
      })
      .catch((error: Error) => {
        if (!signal.aborted) setResult({ key, version, data: null, error: error.message })
      })
    return () => controller.abort()
  }, [key, request, version])

  const current = result?.key === key && result.version === version ? result : null
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    reload: () => setVersion((value) => value + 1),
  }
}
