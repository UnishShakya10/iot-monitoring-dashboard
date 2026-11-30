
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LogOut,
  AlertTriangle,
  X,
  Bell,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Pencil,
  Check,
  ShieldCheck,
  KeyRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Toggle({ on, onClick, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        on ? 'bg-cyan-400' : 'bg-line'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          on ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-300">
        {label}
      </label>

      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-xl border border-line bg-panel py-3 pl-4 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-cyan-400"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-cyan-400"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}

function Settings() {
  const [alertsOn, setAlertsOn] = useState(true)
  const [offlineOn, setOfflineOn] = useState(true)
  const [showLogoutPopup, setShowLogoutPopup] = useState(false)

  const { user, logout, updateProfile, changePassword } = useAuth()
  const navigate = useNavigate()

  // Profile state
  const [editingProfile, setEditingProfile] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)

  // Password state
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  async function handleProfileSave(e) {
    e.preventDefault()
    setProfileMessage('')
    setProfileError('')
    setProfileLoading(true)

    const result = await updateProfile(name, email)

    setProfileLoading(false)

    if (!result.success) {
      setProfileError(result.message)
      return
    }

    setProfileMessage('Profile updated successfully.')
    setEditingProfile(false)
  }

  function cancelProfileEdit() {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setProfileError('')
    setProfileMessage('')
    setEditingProfile(false)
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    if (newPassword.length < 8) {
      setPasswordError('Password must contain at least 8 characters.')
      return
    }

    setPasswordLoading(true)

    const result = await changePassword(
      currentPassword,
      newPassword,
    )

    setPasswordLoading(false)

    if (!result.success) {
      setPasswordError(result.message)
      return
    }

    setPasswordMessage('Your password has been changed successfully.')

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowCurrent(false)
    setShowNew(false)
    setShowConfirm(false)
    setShowPasswordForm(false)
  }

  function closePasswordForm() {
    setShowPasswordForm(false)
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError('')
    setPasswordMessage('')
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="pb-8">
      <div>
        <h2 className="text-2xl font-semibold text-white">Settings</h2>
        <p className="mt-1 text-sm text-gray-400">
          Manage your profile, security and dashboard preferences.
        </p>
      </div>

      {/* Profile */}
      <div className="mt-6 max-w-3xl overflow-hidden rounded-2xl border border-line bg-linear-to-br from-card to-panel shadow-lg shadow-black/20">
        <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
              <User size={23} />
            </div>
            <div>
              <h3 className="font-semibold text-white">My Profile</h3>
              <p className="text-xs text-gray-500">
                Manage your personal account information
              </p>
            </div>
          </div>

          {!editingProfile && (
            <button
              onClick={() => {
                setName(user?.name || '')
                setEmail(user?.email || '')
                setProfileMessage('')
                setProfileError('')
                setEditingProfile(true)
              }}
              className="flex items-center justify-center gap-2 rounded-lg border border-line bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-cyan-400/40 hover:text-cyan-400"
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          )}
        </div>

        <div className="p-5">
          {!editingProfile ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Full Name</p>
                <div className="mt-2 flex items-center gap-2 text-sm text-white">
                  <User size={16} className="text-cyan-400" />
                  {user?.name}
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500">Email Address</p>
                <div className="mt-2 flex items-center gap-2 text-sm text-white break-all">
                  <Mail size={16} className="shrink-0 text-cyan-400" />
                  {user?.email}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              {profileError && (
                <p className="text-sm text-red-400">{profileError}</p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
                >
                  <Check size={16} />
                  {profileLoading ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  onClick={cancelProfileEdit}
                  className="rounded-lg border border-line px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {profileMessage && (
            <p className="mt-4 text-sm text-emerald-400">
              {profileMessage}
            </p>
          )}
        </div>
      </div>

      {/* Password and security */}
      <div className="mt-6 max-w-3xl overflow-hidden rounded-2xl border border-line bg-linear-to-br from-card to-panel shadow-lg shadow-black/20">
        <div className="flex items-center gap-3 border-b border-line p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-400/10 text-violet-400">
            <ShieldCheck size={23} />
          </div>
          <div>
            <h3 className="font-semibold text-white">Security</h3>
            <p className="text-xs text-gray-500">
              Protect your account and manage your password
            </p>
          </div>
        </div>

        <div className="p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-400">
                <LockKeyhole size={19} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Password
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Your password is securely stored and cannot be retrieved.
                </p>
              </div>
            </div>

            {!showPasswordForm && (
              <button
                onClick={() => {
                  setPasswordError('')
                  setPasswordMessage('')
                  setShowPasswordForm(true)
                }}
                className="flex items-center justify-center gap-2 rounded-lg border border-violet-400/30 bg-violet-400/10 px-4 py-2.5 text-sm font-medium text-violet-300 transition hover:bg-violet-400/20"
              >
                <KeyRound size={16} />
                Change Password
              </button>
            )}
          </div>

          {passwordMessage && (
            <p role="status" className="mt-4 text-sm text-emerald-400">
              {passwordMessage}
            </p>
          )}

          {showPasswordForm && (
            <form
              onSubmit={handlePasswordChange}
              className="mt-6 space-y-4 border-t border-line pt-5"
            >
              <PasswordField
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
                show={showCurrent}
                onToggle={() => setShowCurrent(!showCurrent)}
                placeholder="Enter current password"
              />

              <PasswordField
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                show={showNew}
                onToggle={() => setShowNew(!showNew)}
                placeholder="Enter new password"
              />

              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                show={showConfirm}
                onToggle={() => setShowConfirm(!showConfirm)}
                placeholder="Confirm new password"
              />

              <p className="text-xs text-gray-500">
                Use at least 8 characters. Choose a password different from your current one.
              </p>

              {passwordError && (
                <p className="text-sm text-red-400">{passwordError}</p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
                >
                  {passwordLoading ? 'Updating...' : 'Update Password'}
                </button>

                <button
                  type="button"
                  onClick={closePasswordForm}
                  className="rounded-lg border border-line px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="mt-6 max-w-3xl rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-cyan-400" />
          <h3 className="font-semibold text-white">Notifications</h3>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line py-4">
          <div>
            <p className="text-sm text-white">Alert notifications</p>
            <p className="text-xs text-gray-500">
              Show a notice when a new alert appears
            </p>
          </div>
          <Toggle
            on={alertsOn}
            onClick={() => setAlertsOn(!alertsOn)}
            label="Alert notifications"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="text-sm text-white">Offline device warnings</p>
            <p className="text-xs text-gray-500">
              Notify me when a device goes offline
            </p>
          </div>
          <Toggle
            on={offlineOn}
            onClick={() => setOfflineOn(!offlineOn)}
            label="Offline device warnings"
          />
        </div>
      </div>

      {/* Logout */}
      <div className="mt-6 max-w-3xl rounded-2xl border border-red-500/20 bg-linear-to-br from-card to-panel p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-white">Sign out</h3>
            <p className="mt-1 text-xs text-gray-500">
              Log out of your Smart Home Monitoring account
            </p>
          </div>

          <button
            onClick={() => setShowLogoutPopup(true)}
            className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      {/* Logout confirmation */}
      {showLogoutPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowLogoutPopup(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <AlertTriangle size={24} />
              </div>

              <button
                type="button"
                onClick={() => setShowLogoutPopup(false)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close popup"
              >
                <X size={20} />
              </button>
            </div>

            <h2 className="mt-5 text-xl font-semibold text-white">
              Logout?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Are you sure you want to log out of your account?
            </p>

            <div className="mt-7 flex gap-3">
              <button
                onClick={() => setShowLogoutPopup(false)}
                className="flex-1 rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/10"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
