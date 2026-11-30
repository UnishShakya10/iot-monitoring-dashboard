
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const API_URL = '/api/auth'

function getSavedAuth() {
  try {
    const token = localStorage.getItem('iot_token')
    const user = JSON.parse(localStorage.getItem('iot_user'))

    if (!token || !user) return { token: null, user: null }

    return { token, user }
  } catch {
    localStorage.removeItem('iot_token')
    localStorage.removeItem('iot_user')
    return { token: null, user: null }
  }
}

async function sendAuthRequest(endpoint, data) {
  try {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
      const message = Array.isArray(result.message)
        ? result.message.join(', ')
        : result.message || 'Authentication failed.'

      return { success: false, message }
    }

    if (!result.accessToken || !result.user) {
      return {
        success: false,
        message: 'The server returned an invalid authentication response.',
      }
    }

    return {
      success: true,
      token: result.accessToken,
      user: result.user,
    }
  } catch (error) {
    console.error('Authentication request failed:', error)

    return {
      success: false,
      message: 'Cannot connect to the server. Please check that the backend is running.',
    }
  }
}

// Send authenticated requests to the backend
async function sendProtectedRequest(endpoint, token, data) {
  try {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
      const message = Array.isArray(result.message)
        ? result.message.join(', ')
        : result.message || 'Request failed.'

      return { success: false, message }
    }

    return { success: true, ...result }
  } catch (error) {
    console.error('Account request failed:', error)

    return {
      success: false,
      message: 'Cannot connect to the server. Please try again.',
    }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getSavedAuth)

  const { user, token } = auth

  async function signup(name, email, password) {
    const result = await sendAuthRequest('signup', {
      name,
      email,
      password,
    })

    if (!result.success) return result

    localStorage.setItem('iot_token', result.token)
    localStorage.setItem('iot_user', JSON.stringify(result.user))

    setAuth({
      token: result.token,
      user: result.user,
    })

    return { success: true }
  }

  async function login(email, password) {
    const result = await sendAuthRequest('login', {
      email,
      password,
    })

    if (!result.success) return result

    localStorage.setItem('iot_token', result.token)
    localStorage.setItem('iot_user', JSON.stringify(result.user))

    setAuth({
      token: result.token,
      user: result.user,
    })

    return { success: true }
  }

  // Update profile details
  async function updateProfile(name, email) {
    const result = await sendProtectedRequest(
      'profile',
      token,
      { name, email },
    )

    if (!result.success) return result

    localStorage.setItem('iot_user', JSON.stringify(result.user))

    setAuth((current) => ({
      ...current,
      user: result.user,
    }))

    return { success: true, message: result.message }
  }

  // Change account password
  async function changePassword(currentPassword, newPassword) {
    const result = await sendProtectedRequest(
      'change-password',
      token,
      { currentPassword, newPassword },
    )

    if (!result.success) return result

    return { success: true, message: result.message }
  }

  function logout() {
    localStorage.removeItem('iot_token')
    localStorage.removeItem('iot_user')

    setAuth({
      token: null,
      user: null,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        signup,
        login,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
