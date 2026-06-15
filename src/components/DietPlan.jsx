import { useState, useEffect } from 'react'
import { getDietPlan } from '../data/dietPlan.js'
import { toggleMealCheck, getAllMealChecks, getProgramStartDate } from '../db/database.js'

const plan = getDietPlan()

const SLOT_META = {
  breakfast:  { icon: '🌅', color: 'text-amber-400',  border: 'border-amber-400/20',  bg: 'bg-amber-400/5'  },
  office:     { icon: '🍱', color: 'text-blue-400',   border: 'border-blue-400/20',   bg: 'bg-blue-400/5'   },
  preBoxing:  { icon: '⚡', color: 'text-yellow-300', border: 'border-yellow-300/20', bg: 'bg-yellow-300/5' },
  training:   { icon: '🥊', color: 'text-gold',       border: 'border-gold/20',       bg: 'bg-gold/5'       },
  recovery:   { icon: '💧', color: 'text-teal-400',   border: 'border-teal-400/20',   bg: 'bg-teal-400/5'   },
  dinner:     { icon: '🌙', color: 'text-purple-400', border: 'border-purple-400/20', bg: 'bg-purple-400/5' },
  mainMeal:   { icon: '🍽️', color: 'text-blue-400',   border: 'border-blue-400/20',   bg: 'bg-blue-400/5'   },
  snack:      { icon: '🍎', color: 'text-green-400',  border: 'border-green-400/20',  bg: 'bg-green-400/5'  },
}

export default function DietPlan() {
  const [activeDay, setActiveDay] = useState(getTodayName())
  const [checks, setChecks] = useState({})
  const [cycleWeek, setCycleWeek] = useState(1)       // 1–4, maps into plan data
  const [absoluteWeek, setAbsoluteWeek] = useState(1) // total weeks since start
  const [cycleNumber, setCycleNumber] = useState(1)   // which cycle (1, 2, 3...)
  const [startDate, setStartDate] = useState(null)
  const [noStartDate, setNoStartDate] = useState(false)

  useEffect(() => {
    getAllMealChecks().then(setChecks)
    getProgramStartDate().then(date => {
      if (!date) {
        setNoStartDate(true)
        return
      }
      setStartDate(date)
      const start = new Date(date + 'T00:00:00')
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const daysDiff = Math.floor((today - start) / (1000 * 60 * 60 * 24))
      const weekNum = Math.max(1, Math.floor(daysDiff / 7) + 1)
      const cycle = ((weekNum - 1) % 4) + 1
      const cycleNum = Math.ceil(weekNum / 4)
      setAbsoluteWeek(weekNum)
      setCycleWeek(cycle)
      setCycleNumber(cycleNum)
    })
  }, [])

  const week = plan.find(w => w.week === cycleWeek)
  const dayData = week.days.find(d => d.day === activeDay)

  async function handleToggle(slotKey) {
    const id = `w${cycleWeek}_${activeDay}_${slotKey}`
    await toggleMealCheck(id)
    setChecks(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const completable = dayData.slots.filter(s => s.value !== '-')
  const completed = completable.filter(s => !!checks[`w${cycleWeek}_${activeDay}_${s.key}`])
  const progressPct = completable.length ? Math.round((completed.length / completable.length) * 100) : 0

  return (
    <div className="space-y-3">

      {/* Week info header */}
      {noStartDate ? (
        <div className="rounded-xl border border-gold/20 bg-gold/5 p-3">
          <p className="text-sm text-white/70 font-condensed">
            Set your <span className="text-gold">program start date</span> in Settings to auto-track your week.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-navy-lighter/30 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xl font-condensed font-bold text-gold tracking-wide">
              WEEK {absoluteWeek}
            </p>
            <p className="text-[11px] font-condensed tracking-widest text-white/40 uppercase">
              Cycle {cycleNumber} · Plan week {cycleWeek}
            </p>
          </div>
          {startDate && (
            <div className="text-right">
              <p className="text-[10px] font-condensed text-white/30 uppercase tracking-wider">Started</p>
              <p className="text-xs font-condensed text-white/60">{formatDateShort(startDate)}</p>
            </div>
          )}
        </div>
      )}

      {/* Day selector */}
      <div className="grid grid-cols-7 gap-1">
        {week.days.map(d => {
          const isActive = activeDay === d.day
          const dayChecks = d.slots.filter(s => s.value !== '-' && !!checks[`w${cycleWeek}_${d.day}_${s.key}`])
          const dayTotal = d.slots.filter(s => s.value !== '-').length
          const allDone = dayChecks.length === dayTotal && dayTotal > 0
          return (
            <button
              key={d.day}
              onClick={() => setActiveDay(d.day)}
              className={`flex flex-col items-center py-2 rounded-xl transition-all ${
                isActive
                  ? 'bg-navy-lighter border border-gold/50'
                  : 'border border-white/8 bg-navy-lighter/30'
              }`}
            >
              <span className={`text-[10px] font-condensed tracking-wider uppercase ${isActive ? 'text-gold' : 'text-white/40'}`}>
                {d.day.slice(0, 3)}
              </span>
              {allDone && (
                <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-gold/60" />
              )}
            </button>
          )
        })}
      </div>

      {/* Day header + progress */}
      <div className="flex items-center justify-between px-1">
        <div>
          <p className="text-base font-condensed font-semibold tracking-wide text-white">{activeDay}</p>
          <p className="text-xs text-white/40 font-condensed">Plan week {cycleWeek}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-condensed text-white/40 min-w-[28px] text-right">{progressPct}%</span>
        </div>
      </div>

      {/* Meal slots */}
      <div className="space-y-2">
        {dayData.slots.map(slot => {
          const id = `w${cycleWeek}_${activeDay}_${slot.key}`
          const checked = !!checks[id]
          const disabled = slot.value === '-'
          const meta = SLOT_META[slot.key] || { icon: '•', color: 'text-white/60', border: 'border-white/10', bg: '' }

          return (
            <button
              key={slot.key}
              disabled={disabled}
              onClick={() => !disabled && handleToggle(slot.key)}
              className={`w-full rounded-xl border p-3 flex gap-3 items-center text-left transition-all active:scale-[0.98] ${
                checked
                  ? 'border-gold/30 bg-gold/5'
                  : disabled
                  ? 'border-white/5 bg-navy-lighter/20 opacity-40'
                  : `${meta.border} ${meta.bg}`
              }`}
            >
              <span className="text-lg shrink-0 w-8 text-center">{meta.icon}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-[10px] font-condensed tracking-wider uppercase mb-0.5 ${checked ? 'text-white/30' : meta.color}`}>
                  {slot.label}
                </p>
                <p className={`text-sm leading-snug font-condensed ${checked ? 'text-white/30 line-through' : 'text-white/90'}`}>
                  {slot.value}
                </p>
              </div>
              {!disabled && (
                <div className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  checked ? 'bg-gold border-gold' : 'border-white/20'
                }`}>
                  {checked && (
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-navy" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Done state */}
      {progressPct === 100 && (
        <div className="rounded-xl border border-gold/20 bg-gold/5 p-4 text-center">
          <p className="text-gold font-condensed font-semibold tracking-wide">All done for {activeDay}! 🎉</p>
          <p className="text-xs text-white/40 mt-1">Great discipline. Rest up for tomorrow.</p>
        </div>
      )}

    </div>
  )
}

function getTodayName() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const now = new Date()
  return days[now.getDay()]
}

function formatDateShort(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}