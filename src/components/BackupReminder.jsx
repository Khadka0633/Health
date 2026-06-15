import { useState, useEffect } from 'react'
import { getMeta, setMeta, exportAllData, downloadExport } from '../db/database.js'
import { useNavigate, useLocation } from 'react-router-dom'

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

export default function BackupReminder() {
  const [show, setShow] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    checkReminder()
  }, [])

  async function checkReminder() {
    const lastExport = await getMeta('lastExport')
    const dismissedAt = await getMeta('reminderDismissedAt')

    const now = Date.now()
    const lastAction = Math.max(lastExport || 0, dismissedAt || 0)

    if (now - lastAction > THIRTY_DAYS_MS) {
      setShow(true)
    }
  }

  async function handleDismiss() {
    await setMeta('reminderDismissedAt', Date.now())
    setShow(false)
  }

  async function handleExportNow() {
    const data = await exportAllData()
    downloadExport(data)
    await setMeta('lastExport', Date.now())
    setShow(false)
  }

  if (!show || location.pathname === '/settings') return null

  return (
    <div className="px-4 pt-2">
      <div className="rounded-xl border border-gold/30 bg-gold/10 p-3 flex items-start gap-3">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-gold shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        </svg>
        <div className="flex-1">
          <p className="text-sm text-white/90">It's been a while since your last backup.</p>
          <div className="flex gap-3 mt-2">
            <button onClick={handleExportNow} className="text-xs font-condensed tracking-wide font-semibold text-gold underline">
              Export now
            </button>
            <button onClick={handleDismiss} className="text-xs font-condensed tracking-wide text-white/50 underline">
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
