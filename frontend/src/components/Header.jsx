import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/useAuth'

function Header() {
  const { user, signIn, register, signOut } = useAuth()
  const [mode, setMode] = useState('sign-in')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      if (mode === 'register') await register(displayName, email, password)
      else await signIn(email, password)
      setPassword('')
      setMessage('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <header>
      <h2>Movie Review</h2>

      <nav>
        <Link to="/">Movies</Link>
        {user?.role === 'ADMIN' && <Link to="/admin/reports">Moderation</Link>}
      </nav>

      <div className="account-area">
        {user ? (
          <div className="account-signed-in">
            <span>Hi, {user.displayName}</span>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && (
              <input aria-label="Display name" autoComplete="name" value={displayName}
                onChange={(event) => setDisplayName(event.target.value)} placeholder="Name" required />
            )}
            <input aria-label="Email" type="email" autoComplete="email" value={email}
              onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
            <input aria-label="Password" type="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              minLength={mode === 'register' ? 10 : undefined} value={password}
              onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
            <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
            <button type="button" className="auth-mode-toggle"
              onClick={() => setMode(mode === 'register' ? 'sign-in' : 'register')}>
              {mode === 'register' ? 'I have an account' : 'Create account'}
            </button>
          </form>
        )}
        {message && <span className="auth-message" role="status">{message}</span>}
      </div>
    </header>
  )
}

export default Header
