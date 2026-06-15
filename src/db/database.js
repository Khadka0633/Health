import { openDB } from 'idb'

const DB_NAME = 'nexus-fitness-db'
const DB_VERSION = 1

export const STORES = {
  WEIGHT: 'weightLogs',
  GYM: 'gymAttendance',
  MEALS: 'mealChecks',
  META: 'meta'
}

let dbPromise = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORES.WEIGHT)) {
          const store = db.createObjectStore(STORES.WEIGHT, { keyPath: 'id', autoIncrement: true })
          store.createIndex('date', 'date', { unique: false })
        }
        if (!db.objectStoreNames.contains(STORES.GYM)) {
          // key = date string (YYYY-MM-DD), value = { date, attended, type }
          db.createObjectStore(STORES.GYM, { keyPath: 'date' })
        }
        if (!db.objectStoreNames.contains(STORES.MEALS)) {
          // key = `${date}_${week}_${day}_${slot}`
          db.createObjectStore(STORES.MEALS, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(STORES.META)) {
          db.createObjectStore(STORES.META, { keyPath: 'key' })
        }
      }
    })
  }
  return dbPromise
}

// ---------- Weight Logs ----------
export async function addWeightLog(date, weight, note = '') {
  const db = await getDB()
  return db.add(STORES.WEIGHT, { date, weight, note, createdAt: Date.now() })
}

export async function getAllWeightLogs() {
  const db = await getDB()
  const all = await db.getAll(STORES.WEIGHT)
  return all.sort((a, b) => new Date(a.date) - new Date(b.date))
}

export async function deleteWeightLog(id) {
  const db = await getDB()
  return db.delete(STORES.WEIGHT, id)
}

export async function updateWeightLog(id, data) {
  const db = await getDB()
  const existing = await db.get(STORES.WEIGHT, id)
  return db.put(STORES.WEIGHT, { ...existing, ...data, id })
}

// ---------- Gym Attendance ----------
export async function setGymAttendance(date, attended, type = 'boxing') {
  const db = await getDB()
  return db.put(STORES.GYM, { date, attended, type })
}

export async function getGymAttendance(date) {
  const db = await getDB()
  return db.get(STORES.GYM, date)
}

export async function getAllGymAttendance() {
  const db = await getDB()
  return db.getAll(STORES.GYM)
}

export async function deleteGymAttendance(date) {
  const db = await getDB()
  return db.delete(STORES.GYM, date)
}

// ---------- Meal Checks ----------
export async function toggleMealCheck(id) {
  const db = await getDB()
  const existing = await db.get(STORES.MEALS, id)
  if (existing) {
    return db.put(STORES.MEALS, { ...existing, checked: !existing.checked })
  }
  return db.put(STORES.MEALS, { id, checked: true })
}

export async function getAllMealChecks() {
  const db = await getDB()
  const all = await db.getAll(STORES.MEALS)
  const map = {}
  all.forEach(m => { map[m.id] = m.checked })
  return map
}

// ---------- Meta (settings, last export date, etc.) ----------
export async function setMeta(key, value) {
  const db = await getDB()
  return db.put(STORES.META, { key, value })
}

export async function getMeta(key) {
  const db = await getDB()
  const result = await db.get(STORES.META, key)
  return result ? result.value : null
}

// ---------- Export / Import ----------
export async function exportAllData() {
  const db = await getDB()
  const weight = await db.getAll(STORES.WEIGHT)
  const gym = await db.getAll(STORES.GYM)
  const meals = await db.getAll(STORES.MEALS)
  const meta = await db.getAll(STORES.META)

  const exportObj = {
    exportedAt: new Date().toISOString(),
    version: DB_VERSION,
    data: { weight, gym, meals, meta }
  }
  return exportObj
}

export async function importAllData(jsonObj) {
  const db = await getDB()
  const { weight = [], gym = [], meals = [], meta = [] } = jsonObj.data || {}

  const tx = db.transaction([STORES.WEIGHT, STORES.GYM, STORES.MEALS, STORES.META], 'readwrite')

  // Clear existing data first
  await tx.objectStore(STORES.WEIGHT).clear()
  await tx.objectStore(STORES.GYM).clear()
  await tx.objectStore(STORES.MEALS).clear()
  await tx.objectStore(STORES.META).clear()

  for (const w of weight) {
    const { id, ...rest } = w
    await tx.objectStore(STORES.WEIGHT).add(rest)
  }
  for (const g of gym) {
    await tx.objectStore(STORES.GYM).put(g)
  }
  for (const m of meals) {
    await tx.objectStore(STORES.MEALS).put(m)
  }
  for (const md of meta) {
    await tx.objectStore(STORES.META).put(md)
  }

  await tx.done
  return true
}

export function downloadExport(exportObj) {
  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const dateStr = new Date().toISOString().split('T')[0]
  a.href = url
  a.download = `nexus-fitness-backup-${dateStr}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}


export async function getProgramStartDate() {
  return getMeta('programStartDate')
}

export async function setProgramStartDate(dateStr) {
  return setMeta('programStartDate', dateStr)
}