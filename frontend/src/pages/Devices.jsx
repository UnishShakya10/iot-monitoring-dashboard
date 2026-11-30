
import { useState } from 'react'
import { Search, SearchX, Plus, X } from 'lucide-react'
import DeviceCard from '../components/DeviceCard'

function Devices({ devices, loading, onToggle, onBrightness, onAddDevice, onDeleteDevice }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const initialForm = {
    name: '',
    location: 'Kathmandu',
    room: '',
    type: 'light',
  }

  const [form, setForm] = useState(initialForm)

  const categories = ['all', 'light', 'ac', 'shade', 'sensor']

  const filteredDevices = devices.filter((device) => {
    const text = search.toLowerCase()
    const matchesSearch =
      device.name.toLowerCase().includes(text) ||
      (device.room || '').toLowerCase().includes(text)

    const matchesCategory = category === 'all' || device.type === category

    return matchesSearch && matchesCategory
  })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!form.name.trim() || !form.location.trim()) {
      setMessage('Device name and location are required.')
      return
    }

    const newDevice = {
      name: form.name.trim(),
      location: form.location.trim(),
      room: form.room.trim() || null,
      type: form.type,
      status: 'online',
      isOn: false,
      brightness: form.type === 'light' ? 0 : null,
      position: form.type === 'shade' ? 0 : null,
      value: null,
    }

    setSaving(true)

    try {
      const success = await onAddDevice(newDevice)

      if (success) {
        setForm(initialForm)
        setShowForm(false)
        setMessage('')
      } else {
        setMessage('Could not add device. Please try again.')
      }
    } catch (error) {
      console.error('Failed to add device:', error)
      setMessage('Could not add device. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const categoryLabels = {
    all: 'All',
    light: 'Lights',
    ac: 'AC Units',
    shade: 'Shades',
    sensor: 'Sensors',
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-white">Devices</h2>
          <p className="mt-1 text-sm text-gray-400">
            {filteredDevices.length} of {devices.length} devices
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm)
            setMessage('')
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'Cancel' : 'Add Device'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-2xl border border-line bg-panel p-5"
        >
          <h3 className="mb-4 font-semibold text-white">Add New Device</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-400">
                Device Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Living Room AC"
                required
                className="w-full rounded-xl border border-line bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-400">
                Location
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-line bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-400">
                Room
              </label>
              <input
                name="room"
                value={form.room}
                onChange={handleChange}
                placeholder="e.g. Living Room"
                className="w-full rounded-xl border border-line bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-400">
                Device Type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-xl border border-line bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              >
                <option value="light">Light</option>
                <option value="ac">AC Unit</option>
                <option value="shade">Shade</option>
                <option value="sensor">Sensor</option>
              </select>
            </div>
          </div>

          {message && (
            <p className="mt-3 text-sm text-red-400">{message}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {saving ? 'Adding...' : 'Save Device'}
          </button>
        </form>
      )}

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex w-full items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 focus-within:border-cyan-400/60 md:w-80">
          <Search size={16} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search by name or room"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder-gray-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-xl border px-4 py-2 text-sm transition ${
                category === cat
                  ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-400'
                  : 'border-line bg-panel text-gray-400 hover:text-white'
              }`}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      {!loading && filteredDevices.length === 0 && (
        <div className="mt-8 grid place-items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <SearchX size={32} className="text-gray-600" />
          <p className="mt-3 text-white">No devices found</p>
          <p className="text-sm text-gray-500">
            Try a different search or category.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredDevices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            onToggle={onToggle}
            onBrightness={onBrightness}
            onDelete={onDeleteDevice}
          />
        ))}
      </div>
    </div>
  )
}

export default Devices
