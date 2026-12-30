import { useState } from 'react'
import { RESTAURANT_NAME } from '../brand'
import { signIn } from '../store/store'
import { useAction } from '../ui/shared'

export function SignIn() {
  const { run, notice, busy } = useAction()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return (
    <main className="door">
      <div className="door-card">
      <p className="brand">{RESTAURANT_NAME}</p>
      <h1>Owner sign in</h1>
      <form
        className="form sign-in"
        onSubmit={(e) => {
          e.preventDefault()
          run(() => signIn(email, password))
        }}
      >
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {notice}
        <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      </div>
    </main>
  )
}
