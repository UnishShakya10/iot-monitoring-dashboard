
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  House,
  UserRound,
  CheckCircle2,
} from 'lucide-react'

function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()

    const form = e.currentTarget
    const password = form.password.value
    const confirmPassword = form.confirmPassword.value

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setMessage('Form validated successfully. Backend registration is not connected yet.')
  }

  return (
    <main className="min-h-screen bg-navy text-white flex items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 bg-panel border border-line rounded-2xl overflow-hidden">

        {/* Left section */}
        <section className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-10 xl:p-12">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-2.5 rounded-lg">
              <House size={25} />
            </div>
            <span className="text-3xl font-bold">Hilton</span>
          </div>

          <div className="my-12">
            <p className="text-blue-200 text-sm font-semibold tracking-widest mb-4">
              SMART HOME MONITORING
            </p>

            <h1 className="text-4xl xl:text-5xl font-semibold leading-tight mb-6">
              A smarter home
              <span className="block text-blue-200">starts with you.</span>
            </h1>

            <p className="text-blue-100/80 text-base leading-7 max-w-sm">
              Create your account and bring all your connected devices,
              home conditions, and monitoring tools together in one place.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-blue-100/80">
            <CheckCircle2 size={18} />
            <span>Simple and convenient home monitoring</span>
          </div>
        </section>

        {/* Right section */}
        <section className="p-6 sm:p-9 lg:p-10">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <House className="text-blue-400" size={26} />
            <span className="text-2xl font-bold">Hilton</span>
          </div>

          <div className="mb-7">
            <p className="text-blue-400 text-sm font-semibold tracking-wider mb-2">
              GET STARTED
            </p>
            <h2 className="text-3xl font-semibold mb-2">
              Create an account
            </h2>
            <p className="text-base text-gray-400">
              Enter your details to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm text-gray-300 mb-2">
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
                  className="w-full bg-card border border-line rounded-lg py-3.5 pl-11 pr-4 text-base outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm text-gray-300 mb-2">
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
                  className="w-full bg-card border border-line rounded-lg py-3.5 pl-11 pr-4 text-base outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm text-gray-300 mb-2">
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
                  className="w-full bg-card border border-line rounded-lg py-3.5 pl-11 pr-12 text-base outline-none focus:border-blue-500 transition-colors"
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
              <label htmlFor="confirmPassword" className="block text-sm text-gray-300 mb-2">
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
                  className="w-full bg-card border border-line rounded-lg py-3.5 pl-11 pr-12 text-base outline-none focus:border-blue-500 transition-colors"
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
              className="w-full bg-blue-600 hover:bg-blue-500 transition-colors rounded-lg py-3.5 font-semibold text-base"
            >
              Create account
            </button>
          </form>

          {message && (
            <p role="status" className="text-sm text-blue-400 mt-4 leading-6">
              {message}
            </p>
          )}

          <p className="text-sm text-gray-400 text-center mt-7">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Signup
