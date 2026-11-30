import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, Search, Bell } from 'lucide-react'
import Sidebar from './Sidebar'

const titles = {
  '/': 'Dashboard',
  '/devices': 'Devices',
  '/simulator': 'Device Simulator',
  '/gateway': 'Gateway',
  '/settings': 'Settings',
}

function Layout() {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  const title = titles[location.pathname] || 'Device details'

  return (
    <div className="min-h-screen bg-navy text-gray-100">
      <Sidebar
        open={open}
        onClose={() => setOpen(false)}
        collapsed={collapsed}
        onCollapse={() => setCollapsed(!collapsed)}
      />

      <div className={`transition-all duration-200 ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-navy/80 px-4 backdrop-blur md:px-8">
          <button
            onClick={() => setOpen(true)}
            className="text-gray-300 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <h1 className="text-lg font-semibold text-white">{title}</h1>

          <div className="flex-1"></div>

          <div className="hidden w-64 items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 focus-within:border-cyan-400/60 md:flex">
            <Search size={16} className="text-gray-500" />
            <input
              type="text"
              placeholder="Search devices"
              className="w-full bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>

          <button className="relative rounded-xl border border-line bg-panel p-2 text-gray-400 hover:text-white">
            <Bell size={18} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500"></span>
          </button>

          <div className="grid h-9 w-9 place-items-center rounded-full bg-linear-to-br from-cyan-400 to-blue-500 text-sm font-semibold text-navy">
            AD
          </div>
        </header>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout