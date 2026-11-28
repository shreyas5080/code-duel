const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export function startGithubOAuth() {
  window.location.assign(`${apiBaseUrl}/api/auth/github/login`)
}

async function authRequest(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}/api/auth${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = payload?.detail
    throw new Error(typeof detail === 'string' ? detail : 'Authentication request failed. Please try again.')
  }

  return payload
}

export async function getCurrentUser() {
  try {
    const response = await authRequest('/me', { method: 'GET' })
    return response.user
  } catch (error) {
    if (error.message === 'Not authenticated.') return null
    throw error
  }
}

export async function login(credentials) {
  const response = await authRequest('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  return response.user
}

export async function signup(details) {
  return authRequest('/signup', {
    method: 'POST',
    body: JSON.stringify(details),
  })
}

export async function logout() {
  await authRequest('/logout', { method: 'POST' })
}
