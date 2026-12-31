const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '')

function basicAuthorization(credentials) {
  if (!credentials) return undefined
  const bytes = new TextEncoder().encode(`${credentials.email}:${credentials.password}`)
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return `Basic ${btoa(binary)}`
}

export async function apiFetch(path, options = {}, credentials = null) {
  const headers = new Headers(options.headers || {})
  const authorization = basicAuthorization(credentials)
  if (authorization) headers.set('Authorization', authorization)
  return fetch(`${API_BASE_URL}${path}`, { ...options, headers })
}

export async function readApiError(response, fallback = 'The request could not be completed.') {
  try {
    const problem = await response.json()
    return problem.detail || problem.message || fallback
  } catch {
    return fallback
  }
}
