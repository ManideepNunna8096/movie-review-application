import { useState } from 'react'
import { apiFetch, readApiError } from '../lib/api'
import { AuthContext } from './authStore'

export function AuthProvider({ children }) {
  const [credentials, setCredentials] = useState(null)
  const [user, setUser] = useState(null)

  const signIn = async (email, password) => {
    const nextCredentials = { email: email.trim().toLowerCase(), password }
    const response = await apiFetch('/api/v1/auth/me', {}, nextCredentials)
    if (!response.ok) throw new Error('Email or password was not accepted.')
    setUser(await response.json())
    setCredentials(nextCredentials)
  }

  const register = async (displayName, email, password) => {
    const response = await apiFetch('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName, email, password }),
    })
    if (!response.ok) throw new Error(await readApiError(response, 'Could not create account.'))
    await signIn(email, password)
  }

  const signOut = () => {
    setCredentials(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ credentials, user, signIn, register, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

