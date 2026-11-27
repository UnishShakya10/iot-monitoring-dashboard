import { useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import DeviceCard from '../components/DeviceCard'

function Devices({ devices, loading, onToggle, onBrightness }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  const filteredDevices = devices.filter((device) => {
    const text = search.toLowerCase()
    const matchesSearch =
      device.name.toLowerCase().includes(text) ||
      device.room.toLowerCase().includes(text)
    const matchesCategory = category === 'all' || device.type === category

    return matchesSearch && matchesCategory
  })

  const categories = ['all', 'light', 'shade', 'sensor']

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white">Devices</h2>
      <p className="mt-1 text-sm text-gray-400">
        {filteredDevices.length} of {devices.length} devices
      </p>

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
              className={`rounded-xl border px-4 py-2 text-sm capitalize transition ${
                category === cat
                  ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-400'
                  : 'border-line bg-panel text-gray-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {!loading && filteredDevices.length === 0 && (
        <div className="mt-8 grid place-items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <SearchX size={32} className="text-gray-600" />
          <p className="mt-3 text-white">No devices found</p>
          <p className="text-sm text-gray-500">Try a different search or category.</p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredDevices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            onToggle={onToggle}
            onBrightness={onBrightness}
          />
        ))}
      </div>
    </div>
  )
}

export default Devices