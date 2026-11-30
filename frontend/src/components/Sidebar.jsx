
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Cpu,
  Router,
  Settings,
  X,
  ChevronsLeft,
  Activity,
  Play,
} from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/simulator', label: 'Simulator', icon: Play },
  { to: '/gateway', label: 'Gateway', icon: Router },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function Sidebar({ open, onClose, collapsed, onCollapse }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-panel transition-all duration-200 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-400">
              <Activity size={20} />
            </div>
            <span className={`font-semibold text-white ${collapsed ? 'lg:hidden' : ''}`}>
              Hilton
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `relative mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-cyan-400/10 text-cyan-400'
                    : 'text-gray-400 hover:bg-card hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 h-5 w-1 rounded-r bg-cyan-400"></span>
                  )}
                  <link.icon size={18} className="shrink-0" />
                  <span className={collapsed ? 'lg:hidden' : ''}>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={onCollapse}
          className="m-3 hidden items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-card hover:text-white lg:flex"
        >
          <ChevronsLeft
            size={18}
            className={`shrink-0 transition-transform ${collapsed ? 'rotate-180' : ''}`}
          />
          <span className={collapsed ? 'lg:hidden' : ''}>Collapse</span>
        </button>
      </aside>
    </>
  )
}

export default Sidebar
