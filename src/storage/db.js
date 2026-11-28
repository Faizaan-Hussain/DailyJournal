// Tiny IndexedDB wrapper with a localStorage fallback (private browsing / quota issues).
const DB_NAME = 'daybook-db'
const DB_VERSION = 1
const STORES = ['entries', 'photos', 'albums']
let useFallback = false

function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'))
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      STORES.forEach((name) => {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' })
      })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('Could not open IndexedDB'))
  })
}

function requestDone(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
  })
}

const fbKey = (store) => `daybook:fallback:${store}`
function fbGet(store) {
  try { return JSON.parse(localStorage.getItem(fbKey(store)) || '[]') } catch { return [] }
}
function fbWrite(store, list) {
  try { localStorage.setItem(fbKey(store), JSON.stringify(list)) } catch (e) { throw new Error('Browser storage is full') }
}

export async function getAll(store) {
  if (useFallback) return fbGet(store)
  try {
    const db = await open()
    return await requestDone(db.transaction(store, 'readonly').objectStore(store).getAll())
  } catch (e) {
    useFallback = true
    return fbGet(store)
  }
}

export async function put(store, item) {
  if (useFallback) { const list = fbGet(store); fbWrite(store, [...list.filter((x) => x.id !== item.id), item]); return item }
  try {
    const db = await open()
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(item)
    await txDone(tx)
    return item
  } catch (e) {
    if (useFallback) throw e
    useFallback = true
    const list = fbGet(store); fbWrite(store, [...list.filter((x) => x.id !== item.id), item])
    return item
  }
}

export async function remove(store, id) {
  if (useFallback) return fbWrite(store, fbGet(store).filter((x) => x.id !== id))
  try {
    const db = await open()
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).delete(id)
    await txDone(tx)
  } catch (e) {
    if (useFallback) throw e
    useFallback = true
    fbWrite(store, fbGet(store).filter((x) => x.id !== id))
  }
}

export async function clearStore(store) {
  if (useFallback) return fbWrite(store, [])
  try {
    const db = await open()
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).clear()
    await txDone(tx)
  } catch (e) {
    if (useFallback) throw e
    useFallback = true
    fbWrite(store, [])
  }
}

export async function replaceAll(collection) {
  for (const store of STORES) {
    await clearStore(store)
    for (const item of collection[store] || []) await put(store, item)
  }
}
