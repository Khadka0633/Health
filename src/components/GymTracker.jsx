import { useState, useEffect } from 'react'
import { setGymAttendance, getAllGymAttendance, deleteGymAttendance } from '../db/database.js'

export default function GymTracker() {
  const [attendance, setAttendance] = useState({})
  const [viewDate, setViewDate] = useState(new Date())

  useEffect(() => { refresh() }, [])

  async function refresh() {
    const all = await getAllGymAttendance()
    const map = {}
    all.forEach(a => { map[a.date] = a })
    setAttendance(map)
  }

  async function toggleDay(dateStr) {
    const existing = attendance[dateStr]
    if (existing && existing.attended) {
      await deleteGymAttendance(dateStr)
    } else {
      await setGymAttendance(dateStr, true, 'boxing')
    }
    refresh()
  }

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startOffset = firstDay.getDay()
  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const streak = calcStreak(attendance)
  const monthCount = Object.keys(attendance).filter(d => {
    const dt = new Date(d + 'T00:00:00')
    return dt.getFullYear() === year && dt.getMonth() === month && attendance[d]?.attended
  }).length

  const totalDaysThisMonth = (() => {
    const today = new Date()
    if (today.getFullYear() === year && today.getMonth() === month) return today.getDate()
    return daysInMonth
  })()

  const attendancePct = totalDaysThisMonth > 0
    ? Math.round((monthCount / totalDaysThisMonth) * 100)
    : 0

  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div className="space-y-3">

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gold p-4">
          <p className="text-[10px] font-condensed tracking-widest text-navy/60 uppercase mb-1">Current streak</p>
          <p className="text-4xl font-bold font-condensed text-navy leading-none">{streak}</p>
          <p className="text-xs text-navy/50 font-condensed mt-1">days in a row</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-[10px] font-condensed tracking-widest text-white/40 uppercase mb-1">This month</p>
          <p className="text-4xl font-bold font-condensed text-white leading-none">{monthCount}</p>
          <p className="text-xs text-white/30 font-condensed mt-1">sessions logged</p>
        </div>
      </div>

      {/* Attendance rate */}
      {totalDaysThisMonth > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div className="flex justify-between items-center mb-2">
            <p className="text-[10px] font-condensed tracking-widest text-white/40 uppercase">Monthly attendance</p>
            <p className="text-xs font-condensed text-white/50">
              {monthCount} / {totalDaysThisMonth} days · {attendancePct}%
            </p>
          </div>
          <div className="h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${attendancePct}%` }}
            />
          </div>
        </div>
      )}

      {/* Calendar */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/50 active:bg-white/5"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <p className="font-condensed font-semibold text-base tracking-wide text-white">{monthName}</p>
          <button
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/50 active:bg-white/5"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {weekdays.map((d, i) => (
            <div key={i} className={`text-center text-[10px] font-condensed tracking-wider py-1 ${
              i === 0 || i === 6 ? 'text-white/20' : 'text-white/35'
            }`}>
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (d === null) return <div key={i} />
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
            const attended = attendance[dateStr]?.attended
            const isToday = isSameDay(new Date(year, month, d), new Date())
            const dayOfWeek = new Date(year, month, d).getDay()
            const isSat = dayOfWeek === 6
            const isSun = dayOfWeek === 0
            const isFuture = new Date(year, month, d) > new Date()

            return (
              <button
                key={i}
                onClick={() => !isFuture && toggleDay(dateStr)}
                disabled={isFuture}
                className={`aspect-square rounded-xl flex items-center justify-center text-xs font-condensed font-medium transition-all active:scale-95 relative ${
                  attended
                    ? 'bg-gold text-navy font-bold'
                    : isToday
                    ? 'border-2 border-gold/60 text-white'
                    : isSat || isSun
                    ? 'text-white/20'
                    : isFuture
                    ? 'text-white/15'
                    : 'border border-white/8 text-white/55 hover:border-white/20'
                }`}
              >
                {d}
                {attended && (
                  <span className="absolute bottom-0.5 right-0.5 w-1 h-1 rounded-full bg-navy/40" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 px-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-gold" />
          <span className="text-[11px] font-condensed text-white/40">Trained</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md border-2 border-gold/60" />
          <span className="text-[11px] font-condensed text-white/40">Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md border border-white/10" />
          <span className="text-[11px] font-condensed text-white/40">Tap to log</span>
        </div>
      </div>

    </div>
  )
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

function calcStreak(attendance) {
  let streak = 0
  let d = new Date()
  const todayStr = toDateStr(d)
  if (!attendance[todayStr]?.attended) d.setDate(d.getDate() - 1)
  while (true) {
    const dateStr = toDateStr(d)
    if (d.getDay() === 6) { d.setDate(d.getDate() - 1); continue }
    if (attendance[dateStr]?.attended) { streak++; d.setDate(d.getDate() - 1) }
    else break
  }
  return streak
}

function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}