import { useState, useCallback } from 'react'

const STORAGE_KEY = 'portfolioai_integrations'

function loadFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveToStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useIntegrations() {
  const [integrations, setIntegrations] = useState(() => loadFromStorage())

  // Koi integration connect karo (OAuth callback se ya LinkedIn upload se)
  const connect = useCallback((name, data) => {
    setIntegrations(prev => {
      const updated = {
        ...prev,
        [name]: {
          connected: true,
          connectedAt: new Date().toISOString(),
          data,
        },
      }
      saveToStorage(updated)
      return updated
    })
  }, [])

  // Integration disconnect karo
  const disconnect = useCallback((name) => {
    setIntegrations(prev => {
      const updated = { ...prev }
      delete updated[name]
      saveToStorage(updated)
      return updated
    })
  }, [])

  // Check karo koi connected hai ya nahi
  const isConnected = useCallback(
    (name) => Boolean(integrations[name]?.connected),
    [integrations]
  )

  // Kisi integration ka data lo
  const getData = useCallback(
    (name) => integrations[name]?.data || null,
    [integrations]
  )

  return { integrations, connect, disconnect, isConnected, getData }
}
