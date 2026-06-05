/**
 * Centralized API helper.
 * Auto-attaches Supabase JWT to Authorization header.
 */
import { supabase } from './supabase'

const BACKEND = 'http://localhost:8000'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return session ? { Authorization: `Bearer ${session.access_token}` } : {}
}

async function handle(res) {
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const err = await res.json()
      msg = err.detail || err.message || msg
    } catch {}
    throw new Error(msg)
  }
  return res.json()
}

export const api = {
  async get(path) {
    const headers = await authHeaders()
    return handle(await fetch(`${BACKEND}${path}`, { headers }))
  },

  async post(path, body) {
    const headers = await authHeaders()
    return handle(await fetch(`${BACKEND}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body || {}),
    }))
  },

  async put(path, body) {
    const headers = await authHeaders()
    return handle(await fetch(`${BACKEND}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body || {}),
    }))
  },

  // For public (no auth) endpoints
  async postPublic(path, body) {
    return handle(await fetch(`${BACKEND}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    }))
  },

  async getPublic(path) {
    return handle(await fetch(`${BACKEND}${path}`))
  },
}

export { BACKEND }
