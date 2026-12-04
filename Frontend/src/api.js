// Backend address comes from the .env file (VITE_API_URL)
export const API = import.meta.env.VITE_API_URL || 'https://localhost:8080'

// One place for fetch + error handling so every page stays short.
// Returns the JSON body, or throws an Error with a message we can show.
export async function request(path, options) {
  let res
  try {
    res = await fetch(API + path, options)
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  if (res.status === 204) return null // DELETE returns no body

  const data = await res.json()
  if (!res.ok) {
    // validation errors come with a details object
    const detail = data.details ? Object.values(data.details)[0] : data.message
    throw new Error(detail)
  }
  return data
}

// POST/PUT helper: sends a JS object as JSON
export function jsonBody(method, body) {
  return {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}