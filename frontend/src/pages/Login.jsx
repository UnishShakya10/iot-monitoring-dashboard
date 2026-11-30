
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, LockKeyhole, House } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const result = await login(email, password)

    setLoading(false)

    if (!result.success) {
      setMessage(result.message)
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <main className="min-h-screen bg-navy text-white flex items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        <section className="hidden lg:block">
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-blue-600 p-2.5 rounded-lg">
              <House size={24} />
            </div>
            <span className="text-4xl font-bold">Hilton</span>
          </div>

          <p className="text-blue-400 text-sm font-medium mb-3">
            SMART HOME MONITORING
          </p>

          <h1 className="text-4xl xl:text-5xl font-semibold leading-tight mb-5">
            Control your home,
            <span className="text-blue-400"> from anywhere.</span>
          </h1>

          <p className="text-gray-400 leading-7 max-w-md">
            Monitor your connected devices, check live conditions
            and manage your smart home from one place.
          </p>
        </section>

        <section className="w-full max-w-md mx-auto">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <House className="text-blue-400" size={25} />
            <span className="text-lg font-semibold">Hilton</span>
          </div>

          <div className="bg-panel border border-line rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl font-semibold mb-2">Welcome back</h2>
            <p className="text-sm text-gray-400 mb-8">
              Sign in to access your dashboard.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm mb-2 text-gray-300">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full bg-card border border-line rounded-lg py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm mb-2 text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full bg-card border border-line rounded-lg py-3 pl-10 pr-12 text-sm outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors rounded-lg py-3 font-medium text-sm"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            {message && (
              <p role="alert" className="text-sm text-red-400 mt-4 leading-6">
                {message}
              </p>
            )}

            <p className="text-sm text-gray-400 text-center mt-7">
              Don't have an account?{' '}
              <Link to="/signup" className="text-blue-400 hover:text-blue-300">
                Sign up
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-gray-500 mt-6">
            Smart Home Monitoring System
          </p>
        </section>
      </div>
    </main>
  )
}

export default Login
