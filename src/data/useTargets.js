import { useState, useEffect } from 'react'
import { getMeta, getAllWeightLogs } from '../db/database.js'

export function useTargets() {
  const [targets, setTargets] = useState(null)

  useEffect(() => {
    async function load() {
      const profile = await getMeta('toolsProfile')
      const logs = await getAllWeightLogs()
      const weight = logs.length ? logs[logs.length - 1].weight : (profile?.weight ? parseFloat(profile.weight) : null)

      if (!profile || !profile.height || !profile.age || !weight) {
        setTargets(null)
        return
      }

      const h = parseFloat(profile.height)
      const a = parseFloat(profile.age)
      const w = weight
      const activity = parseFloat(profile.activity || '1.55')

      const bmr = profile.gender === 'female'
        ? 10 * w + 6.25 * h - 5 * a - 161
        : 10 * w + 6.25 * h - 5 * a + 5

      const tdee = Math.round(bmr * activity)
      const calorieTarget = tdee - 500 // moderate deficit
      const proteinLow = Math.round(w * 1.6)
      const proteinHigh = Math.round(w * 2)

      setTargets({ tdee, calorieTarget, proteinLow, proteinHigh })
    }
    load()
  }, [])

  return targets
}