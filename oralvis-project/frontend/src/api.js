export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function apiFetch(path, { method = 'GET', body, token, headers = {} } = {}) {
  const opts = { method, headers: { ...headers } }
  if (token) opts.headers['Authorization'] = `Bearer ${token}`
  if (body && !(body instanceof FormData)) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  } else if (body instanceof FormData) {
    opts.body = body
  }
  const res = await fetch(`${API_BASE}${path}`, opts)
  if (!res.ok) throw new Error(`API error ${res.status}`)
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) return res.json()
  return res
}
