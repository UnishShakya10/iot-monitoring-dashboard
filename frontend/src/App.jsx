
import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Devices from './pages/Devices'
import DeviceDetail from './pages/DeviceDetail'
import Gateway from './pages/Gateway'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Simulator from './pages/Simulator'
import { AuthProvider, useAuth } from './context/AuthContext'

const API_URL = '/api'

function formatTelemetry(data) {
  return data
    .map((item) => ({
      ...item,
      time: new Date(item.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    }))
    .reverse()
}

// Send authenticated requests to the backend
async function apiRequest(url, token, options = {}) {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 401) {
    throw new Error('Your session has expired. Please log in again.')
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.message || `Request failed: ${response.status}`)
  }

  if (response.status === 204) return null

  return response.json()
}

function ProtectedRoute() {
  const { user } = useAuth()

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { user, token, logout } = useAuth()

  const [devices, setDevices] = useState([])
  const [telemetry, setTelemetry] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Clear old account data whenever the logged-in user changes
  useEffect(() => {
    setDevices([])
    setTelemetry([])
    setAlerts([])
    setError('')
    setLoading(Boolean(user && token))
  }, [user?.id, token])

  // Load the logged-in user's initial data
  useEffect(() => {
    if (!user || !token) {
      setDevices([])
      setTelemetry([])
      setAlerts([])
      setLoading(false)
      return
    }

    let cancelled = false

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [devicesData, telemetryData, alertsResponse] = await Promise.all([
          apiRequest('/devices', token),
          apiRequest('/telemetry', token),
          fetch('/alerts.json'),
        ])

        if (!alertsResponse.ok) {
          throw new Error('Could not load alerts data.')
        }

        const alertsData = await alertsResponse.json()

        if (cancelled) return

        const formattedTelemetry = formatTelemetry(telemetryData)

        const formattedDevices = devicesData.map((device) => {
          const latestReading = telemetryData.find(
            (item) => item.deviceId === device.id,
          )

          return {
            ...device,
            online: device.status === 'online',
            room: device.room || device.location || '',
            brightness: device.brightness ?? 0,
            position: device.position ?? 0,
            temperature: latestReading?.temperature ?? 0,
            humidity: latestReading?.humidity ?? 0,
            lastUpdated: latestReading?.createdAt || new Date().toISOString(),
            value:
              device.value ||
              (latestReading
                ? `${latestReading.temperature}°C`
                : 'No reading'),
          }
        })

        setDevices(formattedDevices)
        setTelemetry(formattedTelemetry)
        setAlerts(alertsData)
      } catch (err) {
        if (cancelled) return

        console.error('Failed to load dashboard data:', err)

        if (err.message.includes('session has expired')) {
          logout()
          return
        }

        setError(err.message || 'Could not load dashboard data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [user?.id, token])

  // Refresh telemetry every five seconds
  useEffect(() => {
    if (!user || !token) return

    async function refreshTelemetry() {
      try {
        const [telemetryData, devicesData] = await Promise.all([
          apiRequest('/telemetry', token),
          apiRequest('/devices', token),
        ])
        setTelemetry(formatTelemetry(telemetryData))
        setDevices((currentDevices) => devicesData.map((device) => {
          const previousDevice = currentDevices.find((item) => item.id === device.id)
          const latestReading = telemetryData.find((item) => item.deviceId === device.id)
          return {
            ...device,
            online: device.status === 'online',
            room: device.room || device.location || '',
            brightness: device.brightness ?? 0,
            position: device.position ?? 0,
            temperature: latestReading?.temperature ?? device.roomTemperature ?? previousDevice?.temperature ?? 0,
            humidity: latestReading?.humidity ?? device.roomHumidity ?? previousDevice?.humidity ?? 0,
            lastUpdated: latestReading?.createdAt || previousDevice?.lastUpdated || new Date().toISOString(),
            value: device.value || (latestReading
              ? `${latestReading.temperature}°C`
              : previousDevice?.value || 'No reading'),
          }
        }))
      } catch (err) {
        console.error('Telemetry refresh failed:', err)

        if (err.message.includes('session has expired')) {
          logout()
        }
      }
    }

    const interval = setInterval(refreshTelemetry, 5000)

    return () => clearInterval(interval)
  }, [user?.id, token])

  // Update an existing device
  async function updateDevice(id, data) {
    try {
      const updatedDevice = await apiRequest(`/devices/${id}`, token, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })

      setDevices((currentDevices) =>
        currentDevices.map((device) =>
          device.id === id
            ? {
                ...device,
                ...updatedDevice,
                online: updatedDevice.status === 'online',
                room: updatedDevice.room || updatedDevice.location || '',
              }
            : device,
        ),
      )

      return true
    } catch (err) {
      console.error('Device update failed:', err)
      if (err.message.includes('session has expired')) logout()
      return false
    }
  }

  // Toggle light
  async function toggleLight(id) {
    const device = devices.find((item) => item.id === id)
    if (!device) return

    await updateDevice(id, { isOn: !device.isOn })
  }

  // Change light brightness
  async function changeBrightness(id, value) {
    await updateDevice(id, { brightness: Number(value) })
  }

  // Change shade position
  async function changePosition(id, value) {
    await updateDevice(id, { position: Number(value) })
  }

  // Add a new device
  async function addDevice(data) {
    try {
      const newDevice = await apiRequest('/devices', token, {
        method: 'POST',
        body: JSON.stringify(data),
      })

      setDevices((currentDevices) => [
        ...currentDevices,
        {
          ...newDevice,
          online: newDevice.status === 'online',
          room: newDevice.room || newDevice.location || '',
          brightness: newDevice.brightness ?? 0,
          position: newDevice.position ?? 0,
          temperature: 0,
          humidity: 0,
          lastUpdated: new Date().toISOString(),
          value: newDevice.value || 'No reading',
        },
      ])

      return true
    } catch (err) {
      console.error('Device creation failed:', err)
      if (err.message.includes('session has expired')) logout()
      return false
    }
  }

  // Delete a device
  async function deleteDevice(id) {
    try {
      await apiRequest(`/devices/${id}`, token, {
        method: 'DELETE',
      })

      setDevices((currentDevices) =>
        currentDevices.filter((device) => device.id !== id),
      )

      setTelemetry((currentTelemetry) =>
        currentTelemetry.filter((item) => item.deviceId !== id),
      )

      return true
    } catch (err) {
      console.error('Device deletion failed:', err)
      if (err.message.includes('session has expired')) logout()
      return false
    }
  }

  if (user && error) {
    return (
      <div className="min-h-screen bg-navy p-6 text-white">
        <div className="mx-auto max-w-xl rounded-xl border border-red-500/30 bg-panel p-6">
          <h2 className="mb-2 text-lg font-semibold text-red-400">
            Could not load dashboard data
          </h2>
          <p className="text-sm text-gray-300">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/signup"
        element={user ? <Navigate to="/" replace /> : <Signup />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route
            index
            element={
              <Dashboard
                devices={devices}
                telemetry={telemetry}
                alerts={alerts}
                loading={loading}
              />
            }
          />

          <Route
            path="devices"
            element={
              <Devices
                devices={devices}
                loading={loading}
                onToggle={toggleLight}
                onBrightness={changeBrightness}
                onAddDevice={addDevice}
                onDeleteDevice={deleteDevice}
              />
            }
          />

          <Route path="automations" element={<Navigate to="/" replace />} />

          <Route
            path="devices/:id"
            element={
              <DeviceDetail
                devices={devices}
                loading={loading}
                onToggle={toggleLight}
                onBrightness={changeBrightness}
                onPosition={changePosition}
                onUpdateDevice={updateDevice}
              />
            }
          />

          <Route
            path="simulator"
            element={
              <Simulator
                devices={devices}
                onUpdateDevice={updateDevice}
              />
            }
          />

          <Route path="gateway" element={<Gateway devices={devices} />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? '/' : '/login'} replace />}
      />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App
