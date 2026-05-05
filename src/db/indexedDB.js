import { openDB } from 'idb'

const DB_NAME = 'classroom-tools-db'
const DB_VERSION = 1

export const STORES = {
  STUDENTS: 'students',
  SEATING_CONFIGS: 'seating_configs',
  SEATING_HISTORY: 'seating_history',
}

let _db = null

const getDB = () => {
  if (!_db) {
    _db = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORES.STUDENTS)) {
          const s = db.createObjectStore(STORES.STUDENTS, { keyPath: 'id' })
          s.createIndex('attendanceNumber', 'attendanceNumber')
        }
        if (!db.objectStoreNames.contains(STORES.SEATING_CONFIGS)) {
          db.createObjectStore(STORES.SEATING_CONFIGS, { keyPath: 'classId' })
        }
        if (!db.objectStoreNames.contains(STORES.SEATING_HISTORY)) {
          const h = db.createObjectStore(STORES.SEATING_HISTORY, { keyPath: 'id', autoIncrement: true })
          h.createIndex('classId', 'classId')
        }
      },
    })
  }
  return _db
}

export const getData = async (store, key) => {
  const db = await getDB()
  return db.get(store, key)
}

export const saveData = async (store, data) => {
  const db = await getDB()
  return db.put(store, data)
}

export const deleteData = async (store, key) => {
  const db = await getDB()
  return db.delete(store, key)
}

export const getAllData = async (store) => {
  const db = await getDB()
  return db.getAll(store)
}

export const getAllDataByIndex = async (store, indexName, value) => {
  const db = await getDB()
  return db.getAllFromIndex(store, indexName, value)
}
