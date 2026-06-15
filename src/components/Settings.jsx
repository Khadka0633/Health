import { useState, useRef, useEffect } from 'react'
import {
  exportAllData,
  importAllData,
  downloadExport,
  setMeta,
  getProgramStartDate,
  setProgramStartDate
} from '../db/database.js'

export default function Settings() {
  const [status, setStatus] = useState('')
  const [startDate, setStartDate] = useState('')
  const [startDateInput, setStartDateInput] = useState('')
  const [showStartDateEdit, setShowStartDateEdit] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    getProgramStartDate().then(d => {
      if (d) {
        setStartDate(d)
        setStartDateInput(d)
      }
    })
  }, [])

  async function handleSaveStartDate() {
    if (!startDateInput) return
    await setProgramStartDate(startDateInput)
    setStartDate(startDateInput)
    setShowStartDateEdit(false)
    setStatus('Program start date saved.')
  }

  async function handleExport() {
    const data = await exportAllData()
    downloadExport(data)
    await setMeta('lastExport', Date.now())
    setStatus('Backup downloaded successfully.')
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      if (!json.data) throw new Error('Invalid backup file')
      await importAllData(json)
      setStatus('Data restored successfully. Reloading...')
      setTimeout(() => window.location.reload(), 1200)
    } catch (err) {
      setStatus('Import failed: invalid file.')
    }
    e.target.value = ''
  }

  return (
    <div className="space-y-5">

      {/* Program start date */}
      <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-3">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Program start date</p>
        <p className="text-sm text-white/60 leading-relaxed">
          Set the date you started this diet plan. The app will automatically calculate
          which week you're on and cycle through weeks 1–4 indefinitely.
        </p>
        {!showStartDateEdit ? (
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/80">
              {startDate ? formatDate(startDate) : 'Not set'}
            </span>
            <button
              onClick={() => setShowStartDateEdit(true)}
              className="text-xs font-condensed tracking-wide text-gold/70 underline"
            >
              {startDate ? 'Change' : 'Set date'}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <input
              type="date"
              value={startDateInput}
              onChange={e => setStartDateInput(e.target.value)}
              className="w-full rounded-lg bg-navy border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveStartDate}
                className="flex-1 py-2 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed"
              >
                Save
              </button>
              <button
                onClick={() => setShowStartDateEdit(false)}
                className="px-4 rounded-lg border border-white/10 text-white/50 text-sm font-condensed"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Backup */}
      <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-3">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Backup your data</p>
        <p className="text-sm text-white/60 leading-relaxed">
          All your weight logs, gym attendance, and meal checks are stored on this device only.
          Export a backup file regularly and save it to Files / iCloud Drive so you never lose your progress.
        </p>
        <button
          onClick={handleExport}
          className="w-full py-2.5 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed tracking-wide"
        >
          Export backup
        </button>
      </section>

      {/* Restore */}
      <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-3">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Restore from backup</p>
        <p className="text-sm text-white/60 leading-relaxed">
          Importing will replace all current data on this device with the contents of the backup file.
        </p>
        <button
          onClick={handleImportClick}
          className="w-full py-2.5 rounded-lg border border-white/20 text-white text-sm font-semibold font-condensed tracking-wide"
        >
          Import backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          className="hidden"
        />
      </section>

      {status && (
        <p className="text-sm text-center text-gold">{status}</p>
      )}

      {/* About */}
      <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-2">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">About</p>
        <p className="text-sm text-white/60 leading-relaxed">
          Nexus Fitness is a fully offline app. Your data never leaves this device unless you export it manually.
        </p>
      </section>

    </div>
  )
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}