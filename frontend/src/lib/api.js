let csrf = ''

export async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (response.status === 401 && !['login', 'register', 'me'].includes(path)) {
    window.dispatchEvent(new Event('session-expired'))
  }
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(result.error || 'Request failed. Refresh and try again.')
    error.status = response.status
    throw error
  }
  if (result.csrf) csrf = result.csrf
  return result
}
