import { useState, useEffect } from 'react'
import { getDietPlan } from '../data/dietPlan.js'
import { toggleMealCheck, getAllMealChecks, getProgramStartDate, getCustomFoodForDay, getAllMealOverrides } from '../db/database.js'
import CustomFoodEntry from './CustomFoodEntry.jsx'
import { useTargets } from '../data/useTargets.js'
import EditableMealSlotForm from './EditableMealSlot.jsx'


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
  const [cycleWeek, setCycleWeek] = useState(1)
  const [absoluteWeek, setAbsoluteWeek] = useState(1)
  const [cycleNumber, setCycleNumber] = useState(1)
  const [startDate, setStartDate] = useState(null)
  const [noStartDate, setNoStartDate] = useState(false)
  const [customTotals, setCustomTotals] = useState({ calories: 0, protein: 0 })
  const targets = useTargets()
  const [overrides, setOverrides] = useState({})
  const [editingId, setEditingId] = useState(null)
  const dayId = `w${cycleWeek}_${activeDay}`

  useEffect(() => {
    getAllMealOverrides().then(setOverrides)
  }, [])

  function refreshOverrides() {
    getAllMealOverrides().then(setOverrides)
  }

  useEffect(() => {
    getCustomFoodForDay(dayId).then(list => {
      const t = list.reduce((acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein
      }), { calories: 0, protein: 0 })
      setCustomTotals(t)
    })
  }, [dayId])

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

  const plannedTotals = dayData.slots.reduce((acc, s) => {
    const id = `w${cycleWeek}_${activeDay}_${s.key}`
    if (checks[id]) {
      const o = overrides[id]
      acc.calories += o ? o.calories : (s.calories || 0)
      acc.protein += o ? o.protein : (s.protein || 0)
    }
    return acc
  }, { calories: 0, protein: 0 })

  const dailyTotals = {
    calories: plannedTotals.calories + customTotals.calories,
    protein: plannedTotals.protein + customTotals.protein
  }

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

      {/* Daily totals vs targets */}
      <div className="rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 space-y-2">
        <div className="flex justify-around text-center">
          <div>
            <p className="text-[10px] font-condensed text-white/40 uppercase tracking-wider">Calories today</p>
            <p className="text-xl font-condensed font-bold text-gold">
              {dailyTotals.calories}{targets ? ` / ${targets.calorieTarget}` : ''} kcal
            </p>
          </div>
          <div>
            <p className="text-[10px] font-condensed text-white/40 uppercase tracking-wider">Protein today</p>
            <p className="text-xl font-condensed font-bold text-gold">
              {dailyTotals.protein}{targets ? ` / ${targets.proteinLow}-${targets.proteinHigh}` : ''} g
            </p>
          </div>
        </div>
        {!targets && (
          <p className="text-[11px] text-white/40 text-center">
            Fill in your details in Tools (More menu) to see daily targets here.
          </p>
        )}
        {targets && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gold" style={{ width: `${Math.min(100, (dailyTotals.calories / targets.calorieTarget) * 100)}%` }} />
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gold" style={{ width: `${Math.min(100, (dailyTotals.protein / targets.proteinLow) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Meal slots */}
      <div className="space-y-2">
      {dayData.slots.map(slot => {
  const id = `w${cycleWeek}_${activeDay}_${slot.key}`
  const checked = !!checks[id]
  const disabled = slot.value === '-'
  const meta = SLOT_META[slot.key] || { icon: '•', color: 'text-white/60', border: 'border-white/10', bg: '' }
  const override = overrides[id]
  const displayValue = override ? override.value : slot.value
  const isEditing = editingId === id

  if (isEditing) {
    return (
      <div key={slot.key} className={`w-full rounded-xl border p-3 ${meta.border} ${meta.bg}`}>
        <p className={`text-[10px] font-condensed tracking-wider uppercase mb-2 ${meta.color}`}>
          {slot.label}
        </p>
        <EditableMealSlotForm
          id={id}
          originalValue={slot.value}
          override={override}
          onSaved={() => { refreshOverrides(); setEditingId(null) }}
          onCancel={() => setEditingId(null)}
        />
      </div>
    )
  }

  return (
    <div
      key={slot.key}
      onClick={() => !disabled && handleToggle(slot.key)}
      role="button"
      tabIndex={disabled ? -1 : 0}
      className={`w-full rounded-xl border p-3 flex gap-3 items-center text-left transition-all active:scale-[0.98] cursor-pointer ${
        checked
          ? 'border-gold/30 bg-gold/5'
          : disabled
          ? 'border-white/5 bg-navy-lighter/20 opacity-40 cursor-default'
          : `${meta.border} ${meta.bg}`
      }`}
    >
      <span className="text-lg shrink-0 w-8 text-center">{meta.icon}</span>
      <div className="flex-1 min-w-0">
        <p className={`text-[10px] font-condensed tracking-wider uppercase mb-0.5 ${checked ? 'text-white/30' : meta.color}`}>
          {slot.label}
        </p>
        <p className={`text-sm leading-snug font-condensed ${checked ? 'text-white/30 line-through' : 'text-white/90'}`}>
          {displayValue}
        </p>
      </div>
      {!disabled && (
        <>
          <button
            onClick={e => { e.stopPropagation(); setEditingId(id) }}
            className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white/30"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <div className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            checked ? 'bg-gold border-gold' : 'border-white/20'
          }`}>
            {checked && (
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-navy" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
          </div>
        </>
      )}
    </div>
  )
})}
      </div>
      <CustomFoodEntry dayId={dayId} />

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