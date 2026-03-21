import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Lock } from 'lucide-react'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gcia-dark flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gcia-green flex items-center justify-center text-black font-bold text-xl mx-auto mb-4">G</div>
          <h1 className="text-xl font-bold text-white">GCIA Admin</h1>
          <p className="text-sm text-neutral-500 mt-1">Calculation Rules Engine Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gcia-card border border-gcia-border rounded-xl p-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm text-neutral-400 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gcia-green"
              placeholder="admin@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gcia-green"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gcia-green text-black font-semibold py-2.5 rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Lock size={16} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-4">
          <a href="/" className="text-xs text-neutral-500 hover:text-gcia-green transition-colors">
            ← Back to Developer Portal
          </a>
        </div>
      </div>
    </div>
  )
}
