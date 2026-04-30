const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export async function getPersonas() {
  const resp = await fetch(`${API_BASE_URL}/api/personas`)
  if (!resp.ok) throw new Error('Failed to load personas')
  const data = await resp.json()
  return data?.personas || []
}

export async function sendChat({ personaId, messages }) {
  const resp = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ personaId, messages }),
  })

  if (!resp.ok) {
    const data = await resp.json().catch(() => null)
    throw new Error(data?.error || 'API error. Please try again.')
  }

  const data = await resp.json()
  if (!data?.reply) throw new Error('Empty response from server')
  return data.reply
}

