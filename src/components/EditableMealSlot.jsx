import { useState } from 'react'
import { setMealOverride, deleteMealOverride } from '../db/database.js'
import { estimateMeal } from '../data/nutritionEstimates.js'

export default function EditableMealSlotForm({ id, originalValue, override, onSaved, onCancel }) {
  const [text, setText] = useState(override?.value ?? originalValue)

  async function handleSave() {
    if (text.trim() === originalValue) {
      await deleteMealOverride(id)
    } else {
      const est = estimateMeal(text)
      await setMealOverride(id, text.trim(), est.calories, est.protein)
    }
    onSaved()
  }

  async function handleReset() {
    await deleteMealOverride(id)
    onSaved()
  }

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        className="w-full rounded-lg bg-navy border border-gold/40 px-3 py-2 text-sm text-white outline-none focus:border-gold"
        autoFocus
      />
      <div className="flex gap-2">
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-gold text-navy text-sm font-semibold font-condensed">Save</button>
        {override && (
          <button onClick={handleReset} className="px-3 py-2 rounded-lg border border-white/20 text-white/60 text-sm">Reset</button>
        )}
        <button onClick={onCancel} className="px-3 py-2 rounded-lg border border-white/20 text-white/60 text-sm">Cancel</button>
      </div>
    </div>
  )
}