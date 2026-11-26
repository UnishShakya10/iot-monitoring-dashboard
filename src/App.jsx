import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Devices from './pages/Devices'
import DeviceDetail from './pages/DeviceDetail'
import Gateway from './pages/Gateway'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'

async function getJson(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Request failed: ' + url)
  }
  return response.json()
}

function App() {
  const [devices, setDevices] = useState([])
  const [telemetry, setTelemetry] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [devicesData, telemetryData, alertsData] = await Promise.all([
          getJson('/devices.json'),
          getJson('/telemetry.json'),
          getJson('/alerts.json'),
        ])
        setDevices(devicesData)
        setTelemetry(telemetryData)
        setAlerts(alertsData)
      } catch {
        setError('Could not load data')
      }
      setLoading(false)
    }

    loadData()
  }, [])

  function toggleLight(id) {
    const newDevices = devices.map((device) => {
      if (device.id === id) {
        return { ...device, isOn: !device.isOn }
      }
      return device
    })
    setDevices(newDevices)
  }

  function changeBrightness(id, value) {
    const newDevices = devices.map((device) => {
      if (device.id === id) {
        return { ...device, brightness: value }
      }
      return device
    })
    setDevices(newDevices)
  }

  function changePosition(id, value) {
    const newDevices = devices.map((device) => {
      if (device.id === id) {
        return { ...device, position: value }
      }
      return device
    })
    setDevices(newDevices)
  }

  if (error) {
    return <p className="p-6 text-red-400">{error}</p>
  }

  return (
    <Routes>

      {/* {authentication pages} */}

       <Route path="/login" element={<Login />} />
       <Route path="/signup" element={<Signup/>}/>


      {/* Dashboard Routes */}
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
            />
          }
        />
        <Route
          path="devices/:id"
          element={
            <DeviceDetail
              devices={devices}
              loading={loading}
              onToggle={toggleLight}
              onBrightness={changeBrightness}
              onPosition={changePosition}
            />
          }
        />
        <Route path="gateway" element={<Gateway devices={devices} />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}

export default App