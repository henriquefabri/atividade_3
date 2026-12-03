import { useEffect, useState } from 'react'

export function useFetch<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    setData(null)
    setError('')
    if (!url) { setLoading(false); return }
    const controller = new AbortController()
    setLoading(true)
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Não foi possível consultar o IBGE.')
        return response.json() as Promise<T>
      })
      .then(result => { if (!controller.signal.aborted) setData(result) })
      .catch(() => { if (!controller.signal.aborted) setError('Falha na consulta. Verifique sua conexão.') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [url, attempt])
  return { data, loading, error, retry: () => setAttempt(n => n + 1) }
}
