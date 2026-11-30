
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  House,
  UserRound,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    const form = e.currentTarget
    const name = form.name.value.trim()
    const email = form.email.value.trim()
    const password = form.password.value
    const confirmPassword = form.confirmPassword.value

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    const result = await signup(name, email, password)

    setLoading(false)

    if (!result.success) {
      setMessage(result.message)
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-4 py-8 text-white sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-panel lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-10 xl:p-12 lg:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white/15 p-2.5">
              <House size={25} />
            </div>
            <span className="text-3xl font-bold">Hilton</span>
          </div>

          <div className="my-12">
            <p className="mb-4 text-sm font-semibold tracking-widest text-blue-200">
              SMART HOME MONITORING
            </p>
            <h1 className="mb-6 text-4xl font-semibold leading-tight xl:text-5xl">
              A smarter home
              <span className="block text-blue-200">starts with you.</span>
            </h1>
            <p className="max-w-sm text-base leading-7 text-blue-100/80">
              Create your account and bring all your connected devices,
              home conditions, and monitoring tools together in one place.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-blue-100/80">
            <CheckCircle2 size={18} />
            <span>Simple and convenient home monitoring</span>
          </div>
        </section>

        <section className="p-6 sm:p-9 lg:p-10">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <House className="text-blue-400" size={26} />
            <span className="text-2xl font-bold">Hilton</span>
          </div>

          <div className="mb-7">
            <p className="mb-2 text-sm font-semibold tracking-wider text-blue-400">
              GET STARTED
            </p>
            <h2 className="mb-2 text-3xl font-semibold">Create an account</h2>
            <p className="text-base text-gray-400">
              Enter your details to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm text-gray-300">
                Full name
              </label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full rounded-lg border border-line bg-card py-3.5 pl-11 pr-4 text-base outline-none transition-colors focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-gray-300">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-line bg-card py-3.5 pl-11 pr-4 text-base outline-none transition-colors focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-gray-300">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-line bg-card py-3.5 pl-11 pr-12 text-base outline-none transition-colors focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm text-gray-300">
                Confirm password
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-line bg-card py-3.5 pl-11 pr-12 text-base outline-none transition-colors focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3.5 text-base font-semibold transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          {message && (
            <p role="alert" className="mt-4 text-sm leading-6 text-red-400">
              {message}
            </p>
          )}

          <p className="mt-7 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
              Login
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Signup
