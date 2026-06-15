import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { addWeightLog, getAllWeightLogs, deleteWeightLog, getMeta, setMeta } from '../db/database.js'

export default function WeightTracker() {
  const [logs, setLogs] = useState([])
  const [weightInput, setWeightInput] = useState('')
  const [dateInput, setDateInput] = useState(todayStr())
  const [goalWeight, setGoalWeight] = useState(null)
  const [goalInput, setGoalInput] = useState('')
  const [showGoalEdit, setShowGoalEdit] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)

  useEffect(() => {
    refresh()
    getMeta('goalWeight').then(g => { if (g) setGoalWeight(g) })
  }, [])

  async function refresh() {
    const all = await getAllWeightLogs()
    setLogs(all)
  }

  async function handleAdd() {
    const w = parseFloat(weightInput)
    if (!w || w <= 0) return
    await addWeightLog(dateInput, w)
    setWeightInput('')
    refresh()
  }

  async function handleDelete(id) {
    await deleteWeightLog(id)
    refresh()
  }

  async function handleSaveGoal() {
    const g = parseFloat(goalInput)
    if (!g || g <= 0) return
    await setMeta('goalWeight', g)
    setGoalWeight(g)
    setShowGoalEdit(false)
    setGoalInput('')
  }

  const current = logs.length ? logs[logs.length - 1].weight : null
  const start = logs.length ? logs[0].weight : null
  const chartData = logs.map(l => ({ date: formatShort(l.date), weight: l.weight }))

  // Progress ring calculation
  let progress = 0
  if (start && goalWeight && current !== null && start !== goalWeight) {
    progress = (start - current) / (start - goalWeight)
    progress = Math.max(0, Math.min(1, progress))
  }

  const lost = start && current !== null ? +(start - current).toFixed(1) : 0
  const remaining = current !== null && goalWeight ? +(current - goalWeight).toFixed(1) : null

  return (
    <div className="space-y-4">

      {/* Progress ring card */}
      <div className="rounded-xl border border-white/10 bg-navy-light overflow-hidden">
        <div className="flex items-center gap-4 px-4 pt-4 pb-3">
          <ProgressRing progress={progress} current={current} start={start} goalWeight={goalWeight} />
          <div className="flex-1 space-y-3">
            <StatRow label="Start" value={start ? `${start} kg` : 'Log first entry'} muted={!start} />
            <StatRow label="Current" value={current !== null ? `${current} kg` : '—'} highlight={current !== null} muted={current === null} />
            <StatRow label="Goal" value={goalWeight ? `${goalWeight} kg` : 'Not set'} muted={!goalWeight} />
            {lost > 0 && <StatRow label="Lost" value={`${lost} kg`} positive />}
            {remaining !== null && remaining > 0 && <StatRow label="To go" value={`${remaining} kg`} muted />}
          </div>
        </div>

        {/* Goal setting */}
        <div className="border-t border-white/10 px-4 py-2.5">
          {!showGoalEdit ? (
            <button
              onClick={() => { setShowGoalEdit(true); setGoalInput(goalWeight || '') }}
              className="text-xs font-condensed tracking-wide text-gold/70 underline"
            >
              {goalWeight ? 'Update goal weight' : 'Set a goal weight'}
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                placeholder="Goal weight (kg)"
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                className="flex-1 rounded-lg bg-navy border border-white/10 px-3 py-1.5 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
              />
              <button onClick={handleSaveGoal} className="px-4 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed">Save</button>
              <button onClick={() => setShowGoalEdit(false)} className="px-3 rounded-lg border border-white/10 text-white/50 text-sm font-condensed">Cancel</button>
            </div>
          )}
        </div>
      </div>

      {/* Chart — always shown */}
      <div className="rounded-xl border border-white/10 bg-navy-light p-3">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase mb-3">Progress</p>
        {chartData.length === 0 ? (
          <div className="h-44 flex items-center justify-center">
            <p className="text-sm text-white/30">Log your first weight to see your chart</p>
          </div>
        ) : (
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={11} tick={{ fill: 'rgba(255,255,255,0.4)' }} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} domain={['auto', 'auto']} tick={{ fill: 'rgba(255,255,255,0.4)' }} />
                <Tooltip
                  contentStyle={{ background: '#002657', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                  itemStyle={{ color: '#FFD700' }}
                />
                {goalWeight && (
                  <ReferenceLine y={goalWeight} stroke="rgba(29,158,117,0.5)" strokeDasharray="4 4" label={{ value: 'Goal', fill: 'rgba(29,158,117,0.7)', fontSize: 10, position: 'insideTopRight' }} />
                )}
                <Line type="monotone" dataKey="weight" stroke="#FFD700" strokeWidth={2} dot={{ r: 3, fill: '#FFD700', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#FFD700' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Add new entry */}
      <div className="rounded-xl border border-white/10 bg-navy-light p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Log weight</p>
          <button
            onClick={() => setShowDatePicker(s => !s)}
            className="text-[11px] font-condensed text-white/40 tracking-wide"
          >
            {showDatePicker ? 'Hide date' : todayLabel(dateInput)}
          </button>
        </div>
        {showDatePicker && (
          <input
            type="date"
            value={dateInput}
            onChange={e => setDateInput(e.target.value)}
            className="w-full rounded-lg bg-navy border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-gold"
          />
        )}
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            placeholder="Enter weight in kg"
            value={weightInput}
            onChange={e => setWeightInput(e.target.value)}
            className="flex-1 rounded-lg bg-navy border border-white/10 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
          />
          <button onClick={handleAdd} className="px-5 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed">Add</button>
        </div>
      </div>

      {/* History */}
      <div className="space-y-2">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">History</p>
        {logs.length === 0 && (
          <p className="text-sm text-white/40">No entries yet.</p>
        )}
        {[...logs].reverse().map(log => (
          <div key={log.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-navy-light px-3 py-2">
            <div>
              <p className="text-sm text-white/90">{log.weight} kg</p>
              <p className="text-xs text-white/40">{formatLong(log.date)}</p>
            </div>
            <button onClick={() => handleDelete(log.id)} className="text-white/30 hover:text-white/60 transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProgressRing({ progress, current, start, goalWeight }) {
  const size = 130
  const strokeWidth = 11
  const radius = (size - strokeWidth) / 2
  const sweep = 240
  const sweepRad = (sweep * Math.PI) / 180
  const startAngle = (Math.PI / 2) + ((360 - sweep) / 2) * (Math.PI / 180)
  const endAngle = startAngle + sweepRad
  const cx = size / 2
  const cy = size / 2

  function polarToCart(angle, r) {
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  }

  const trackStart = polarToCart(startAngle, radius)
  const trackEnd = polarToCart(endAngle, radius)
  const progressAngle = startAngle + sweepRad * Math.min(progress, 0.999)
  const progressEnd = polarToCart(progressAngle, radius)

  const trackPath = `M ${trackStart.x} ${trackStart.y} A ${radius} ${radius} 0 1 1 ${trackEnd.x} ${trackEnd.y}`
  const progressPath = progress > 0
    ? `M ${trackStart.x} ${trackStart.y} A ${radius} ${radius} 0 ${sweepRad * progress > Math.PI ? 1 : 0} 1 ${progressEnd.x} ${progressEnd.y}`
    : null

  const pct = Math.round(progress * 100)

  return (
    <div className="shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#1D9E75" />
          </linearGradient>
        </defs>
        {/* Track — more visible */}
        <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={strokeWidth} strokeLinecap="round" />
        {/* Progress arc */}
        {progressPath && (
          <path d={progressPath} fill="none" stroke="url(#arcGrad)" strokeWidth={strokeWidth} strokeLinecap="round" />
        )}
        {/* Center: current weight */}
        {current !== null ? (
          <>
            <text x={cx} y={cy - 4} textAnchor="middle" fill="#FFD700" fontSize="22" fontWeight="700" fontFamily="'Barlow Condensed', sans-serif">{current}</text>
            <text x={cx} y={cy + 13} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="12" fontFamily="'Barlow Condensed', sans-serif">kg</text>
            {progress > 0 && (
              <text x={cx} y={cy + 28} textAnchor="middle" fill="rgba(255,255,255,0.25)" fontSize="10" fontFamily="'Barlow Condensed', sans-serif">{pct}%</text>
            )}
          </>
        ) : (
          <>
            <text x={cx} y={cy + 5} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="13" fontFamily="'Barlow Condensed', sans-serif">No data</text>
          </>
        )}
      </svg>
    </div>
  )
}

function StatRow({ label, value, highlight, positive, muted }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-condensed tracking-wider text-white/40 uppercase">{label}</span>
      <span className={`text-sm font-condensed font-semibold ${
        highlight ? 'text-gold' : positive ? 'text-emerald-400' : muted ? 'text-white/40' : 'text-white/80'
      }`}>{value}</span>
    </div>
  )
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function todayLabel(dateStr) {
  const today = todayStr()
  if (dateStr === today) return 'Today'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function formatShort(dateStr) {
  const d = new Date(dateStr)
  return `${d.getDate()}/${d.getMonth() + 1}`
}

function formatLong(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
