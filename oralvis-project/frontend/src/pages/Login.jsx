import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE } from '../api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setErr('')
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!res.ok) {
        const t = await res.json().catch(() => null)
        throw new Error(t?.message || 'Login failed')
      }
      const data = await res.json()
      localStorage.setItem('oralvis_token', data.token)
      localStorage.setItem('oralvis_role', data.role)

      if (data.role === 'technician') navigate('/upload')
      else navigate('/viewer')
    } catch (err) {
      setErr(err.message)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Login</h2>
        <form onSubmit={submit}>
          <div className="form-row">
            <label>Email</label>
            <input
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="email"
            />
          </div>
          <div className="form-row">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="password"
            />
          </div>
          <div className="form-row">
            <button type="submit">Login</button>
          </div>
          {err && <div style={{color:'red'}}>{err}</div>}
        </form>
        <p style={{marginTop:12}}>
          Seed accounts: <br />
          <strong>technician@example.com / tech123</strong> <br />
          <strong>dentist@example.com / dentist123</strong>
        </p>
      </div>
    </div>
  )
}
