import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import DietPlan from './components/DietPlan.jsx'
import WeightTracker from './components/WeightTracker.jsx'
import GymTracker from './components/GymTracker.jsx'
import Settings from './components/Settings.jsx'
import BackupReminder from './components/BackupReminder.jsx'

const navItems = [
  { to: '/', label: 'Diet', icon: IconFood },
  { to: '/weight', label: 'Weight', icon: IconScale },
  { to: '/gym', label: 'Gym', icon: IconDumbbell },
  { to: '/settings', label: 'Settings', icon: IconSettings }
]

export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen flex flex-col bg-navy">
        <BackupReminder />

        <header className="px-5 pt-4 pb-3 sticky top-0 z-10 bg-navy/95 backdrop-blur border-b border-white/10">
          <h1 className="font-condensed text-3xl font-bold tracking-wide text-gold">NEXUS</h1>
          <p className="text-xs text-white/50 -mt-1">Fitness & Diet Tracker</p>
        </header>

        <main className="flex-1 px-4 pb-24 pt-3 overflow-y-auto">
          <Routes>
            <Route path="/" element={<DietPlan />} />
            <Route path="/weight" element={<WeightTracker />} />
            <Route path="/gym" element={<GymTracker />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-navy-light border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
          <div className="flex justify-around items-center h-16">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 px-4 py-1 rounded-lg transition-colors ${
                    isActive ? 'text-gold' : 'text-white/50'
                  }`
                }
              >
                <Icon className="w-6 h-6" />
                <span className="text-[11px] font-condensed tracking-wide">{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </HashRouter>
  )
}

function IconFood(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11h18M3 11a9 9 0 0 0 9 9 9 9 0 0 0 9-9M3 11a9 9 0 0 1 18 0" />
      <path d="M11 11V6M13 11V6" />
    </svg>
  )
}

function IconScale(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M12 7v2M9 9h6" />
      <path d="M7 17a5 5 0 0 1 10 0" />
    </svg>
  )
}

function IconDumbbell(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5l11 11M21 21l-1.5-1.5M3 3l1.5 1.5M18.5 5.5l-12 12" />
      <rect x="2" y="9" width="4" height="6" rx="1" />
      <rect x="18" y="9" width="4" height="6" rx="1" />
    </svg>
  )
}

function IconSettings(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}
