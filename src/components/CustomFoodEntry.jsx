import { useState, useEffect } from 'react'
import { addCustomFood, getCustomFoodForDay, deleteCustomFood } from '../db/database.js'
import { estimateMeal } from '../data/nutritionEstimates.js'

export default function CustomFoodEntry({ dayId }) {
  const [entries, setEntries] = useState([])
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    refresh()
  }, [dayId])

  async function refresh() {
    const list = await getCustomFoodForDay(dayId)
    setEntries(list)
  }

  function handleNameChange(val) {
    setName(val)
    const est = estimateMeal(val)
    if (est.calories > 0) {
      setCalories(String(est.calories))
      setProtein(String(est.protein))
    }
  }

  async function handleAdd() {
    if (!name.trim()) return
    const cal = parseFloat(calories) || 0
    const prot = parseFloat(protein) || 0
    await addCustomFood(dayId, name.trim(), cal, prot)
    setName('')
    setCalories('')
    setProtein('')
    setShowForm(false)
    refresh()
  }

  async function handleDelete(id) {
    await deleteCustomFood(id)
    refresh()
  }

  const dayTotals = entries.reduce((acc, e) => ({
    calories: acc.calories + e.calories,
    protein: acc.protein + e.protein
  }), { calories: 0, protein: 0 })

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-condensed tracking-wider text-gold/80 uppercase">Other food today</p>
        {entries.length > 0 && (
          <p className="text-xs text-white/40">{dayTotals.calories} kcal &middot; {dayTotals.protein}g protein</p>
        )}
      </div>

      {entries.map(e => (
        <div key={e.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-navy-light px-3 py-2">
          <div>
            <p className="text-sm text-white/90">{e.name}</p>
            <p className="text-xs text-white/40">{e.calories} kcal &middot; {e.protein}g protein</p>
          </div>
          <button onClick={() => handleDelete(e.id)} className="text-white/40">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
          </button>
        </div>
      ))}

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full text-left text-sm text-gold/80 border border-dashed border-gold/30 rounded-lg px-3 py-2.5"
        >
          + Add something else you ate
        </button>
      ) : (
        <div className="rounded-lg border border-white/10 bg-navy-light p-3 space-y-2">
          <input
            type="text"
            placeholder="What did you eat? e.g. momo, chowmein"
            value={name}
            onChange={e => handleNameChange(e.target.value)}
            className="w-full rounded-lg bg-navy border border-white/10 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
          />
<div className="flex gap-2 w-full">
  <input
    type="number" inputMode="decimal" placeholder="kcal"
    value={calories} onChange={e => setCalories(e.target.value)}
    className="w-0 flex-1 min-w-0 rounded-lg bg-navy border border-white/10 px-2 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
  />
  <input
    type="number" inputMode="decimal" placeholder="protein (g)"
    value={protein} onChange={e => setProtein(e.target.value)}
    className="w-0 flex-1 min-w-0 rounded-lg bg-navy border border-white/10 px-2 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
  />
</div>
          <div className="flex gap-2">
            <button onClick={handleAdd} className="flex-1 py-2 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed">Add</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-white/20 text-white/60 text-sm">Cancel</button>
          </div>
          <p className="text-xs text-white/30">If we recognize an ingredient, calories/protein auto-fill — edit if needed.</p>
        </div>
      )}
    </div>
  )
}