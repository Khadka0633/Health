import { useState, useEffect } from 'react'
import { getAllWeightLogs, getMeta, setMeta } from '../db/database.js'

export default function Tools() {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('male')
  const [activity, setActivity] = useState('1.55') 


  useEffect(() => {
    getAllWeightLogs().then(logs => {
      if (logs.length) setWeight(String(logs[logs.length - 1].weight))
    })
    getMeta('toolsProfile').then(saved => {
      if (saved) {
        if (saved.height) setHeight(saved.height)
        if (saved.age) setAge(saved.age)
        if (saved.gender) setGender(saved.gender)
        if (saved.activity) setActivity(saved.activity)
      }
    })
  }, [])

    useEffect(() => {
    setMeta('toolsProfile', { height, age, gender, activity })
  }, [height, age, gender, activity])



  const h = parseFloat(height)
  const w = parseFloat(weight)
  const a = parseFloat(age)

  // BMI
  const bmi = h && w ? (w / ((h / 100) ** 2)).toFixed(1) : null
  const bmiInfo = bmi ? getBmiInfo(parseFloat(bmi)) : null

  // BMR (Mifflin-St Jeor)
  const bmr = h && w && a
    ? gender === 'male'
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161
    : null

  const tdee = bmr ? Math.round(bmr * parseFloat(activity)) : null
  const deficitMild = tdee ? tdee - 300 : null
  const deficitModerate = tdee ? tdee - 500 : null

  // Protein target (1.6-2g per kg bodyweight)
  const proteinLow = w ? Math.round(w * 1.6) : null
  const proteinHigh = w ? Math.round(w * 2) : null

  return (
    <div className="space-y-6">
      {/* Inputs */}
      <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-3">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Your details</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Height (cm)" value={height} onChange={setHeight} placeholder="e.g. 170" />
          <Field label="Weight (kg)" value={weight} onChange={setWeight} placeholder="e.g. 83" />
          <Field label="Age" value={age} onChange={setAge} placeholder="e.g. 25" />
          <div>
            <label className="text-xs text-white/50">Gender</label>
            <select value={gender} onChange={e => setGender(e.target.value)}
              className="w-full mt-1 rounded-lg bg-navy border border-white/10 px-2 py-2 text-sm text-white outline-none focus:border-gold">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs text-white/50">Activity level</label>
          <select value={activity} onChange={e => setActivity(e.target.value)}
            className="w-full mt-1 rounded-lg bg-navy border border-white/10 px-2 py-2 text-sm text-white outline-none focus:border-gold">
            <option value="1.2">Sedentary (desk job, no exercise)</option>
            <option value="1.375">Light (1-3 days/week exercise)</option>
            <option value="1.55">Moderate (boxing + gym, your routine)</option>
            <option value="1.725">Very active (training 6-7 days/week)</option>
          </select>
        </div>
        {weight && (
          <p className="text-xs text-white/40">Weight auto-filled from your latest log. Edit if needed.</p>
        )}
      </section>

      {/* BMI Result */}
      {bmi && bmiInfo && (
        <section className="rounded-xl border border-white/10 bg-navy-light p-4 text-center space-y-2">
          <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">BMI</p>
          <p className="text-3xl font-semibold font-condensed text-gold">{bmi}</p>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${bmiInfo.bg} ${bmiInfo.text}`}>
            {bmiInfo.label}
          </span>
          <p className="text-xs text-white/40 leading-relaxed pt-1">{bmiInfo.note}</p>
        </section>
      )}

      {/* Calorie Result */}
      {tdee && (
        <section className="rounded-xl border border-white/10 bg-navy-light p-4 space-y-3">
          <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Daily calorie targets</p>
          <Row label="Maintenance (TDEE)" value={`${tdee} kcal`} />
          <Row label="Mild deficit (~0.3 kg/week loss)" value={`${deficitMild} kcal`} highlight />
          <Row label="Moderate deficit (~0.5 kg/week loss)" value={`${deficitModerate} kcal`} highlight />

          <div className="border-t border-white/10 pt-3">
            <Row label="Daily protein target" value={`${proteinLow}-${proteinHigh} g`} highlight />
          </div>

          <p className="text-xs text-white/40 leading-relaxed pt-1">
            Moderate deficit is generally the sweet spot for fat loss while preserving muscle, especially while training.
            Hit your protein target daily to support this with your boxing + gym routine.
          </p>
        </section>
      )}
    </div>
  )
}

function getBmiInfo(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', bg: 'bg-blue-500/20', text: 'text-blue-400', note: 'Below the typical healthy range — consider focusing on nutrient-dense calorie intake.' }
  if (bmi < 25) return { label: 'Normal', bg: 'bg-green-500/20', text: 'text-green-400', note: 'Within the typical healthy range for most adults.' }
  if (bmi < 30) return { label: 'Overweight', bg: 'bg-orange-500/20', text: 'text-orange-400', note: 'A moderate calorie deficit (see below) can help bring this toward the normal range over time.' }
  return { label: 'Obese', bg: 'bg-red-500/20', text: 'text-red-400', note: 'A structured, moderate deficit and consistent training can help reduce this over time — consider checking in with a doctor too.' }
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs text-white/50">{label}</label>
      <input
        type="number" inputMode="decimal" value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className="w-full mt-1 rounded-lg bg-navy border border-white/10 px-2 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
      />
    </div>
  )
}

function Row({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-white/70">{label}</span>
      <span className={`text-sm font-semibold font-condensed ${highlight ? 'text-gold' : 'text-white'}`}>{value}</span>
    </div>
  )
}