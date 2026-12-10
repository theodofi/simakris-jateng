import { computed, reactive } from 'vue'
import { LINK_CATALOG, normalizeLink, resolveLinks } from '../data/linkCatalog.js'
import { emptySpreadsheetLinks, parseSpreadsheetLinks, SPREADSHEET_IDS, SPREADSHEET_URL } from '../data/spreadsheetLinks.js'

const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID
}

export const adminState = reactive({
  configured: Object.values(config).every(Boolean),
  ready: false,
  user: null,
  isAdmin: false,
  accessReady: false,
  accessError: '',
  linksReady: false,
  linksError: '',
  overrides: {},
  spreadsheetLinks: emptySpreadsheetLinks(),
  spreadsheetReady: false,
  spreadsheetError: ''
})

export const effectiveOverrides = computed(() => ({ ...adminState.overrides, ...adminState.spreadsheetLinks }))
export const publicLinks = computed(() => resolveLinks(effectiveOverrides.value))
const knownIds = new Set(LINK_CATALOG.map(entry => entry.id))
let auth
let db
let authSdk
let firestoreSdk
let stopAuth
let stopLinks
let stopAccess

export function startAdminServices() {
  let disposed = false
  let timer
  let request
  async function refreshSpreadsheet() {
    request = new AbortController()
    const timeout = setTimeout(() => request.abort(), 30000)
    try {
      const response = await fetch(SPREADSHEET_URL, { signal: request.signal, cache: 'no-store', credentials: 'omit' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const links = parseSpreadsheetLinks(await response.text())
      if (disposed) return
      adminState.spreadsheetLinks = links
      adminState.spreadsheetReady = true
      adminState.spreadsheetError = ''
    } catch (error) {
      if (disposed) return
      adminState.spreadsheetError = `Gagal memperbarui rekap spreadsheet: ${error.message}. ${adminState.spreadsheetReady ? 'Link terakhir yang berhasil dimuat masih ditampilkan.' : 'Tujuh kategori rekap dinonaktifkan sampai data berhasil dimuat.'}`
    } finally {
      clearTimeout(timeout)
      if (!disposed) timer = setTimeout(refreshSpreadsheet, 5 * 60 * 1000)
    }
  }
  refreshSpreadsheet()
  async function initialize() {
    const [appModule, authModule, firestoreModule] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore')
    ])
    if (disposed) return
    authSdk = authModule
    firestoreSdk = firestoreModule
    const { initializeApp } = appModule
    const { getAuth, onAuthStateChanged } = authModule
    const { collection, doc, getFirestore, onSnapshot } = firestoreModule
    const app = initializeApp(config)
    auth = getAuth(app)
    auth.languageCode = 'id'
    db = getFirestore(app)
    stopLinks = onSnapshot(collection(db, 'publicLinks'), { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.hasPendingWrites) return
      try {
        const overrides = {}
        snapshot.forEach(item => {
          if (knownIds.has(item.id)) overrides[item.id] = normalizeLink(item.data().url)
        })
        adminState.overrides = overrides
        adminState.linksReady = !snapshot.metadata.fromCache
        adminState.linksError = snapshot.metadata.fromCache
          ? 'Koneksi server belum terkonfirmasi. Data mungkin belum terbaru; penyimpanan dinonaktifkan.'
          : ''
      } catch (error) {
        adminState.linksReady = false
        adminState.linksError = `Data link tidak valid: ${error.message}`
      }
    }, error => {
      adminState.linksReady = false
      adminState.linksError = `Gagal memuat link dari server (${error.code}). Data terakhir atau bawaan sedang ditampilkan.`
    })
    stopAuth = onAuthStateChanged(auth, user => {
      stopAccess?.()
      adminState.user = user
      adminState.ready = true
      adminState.isAdmin = false
      adminState.accessReady = !user
      adminState.accessError = ''
      if (user) {
        stopAccess = onSnapshot(doc(db, 'admins', user.uid), snapshot => {
          adminState.isAdmin = snapshot.data()?.enabled === true
            && user.emailVerified
            && user.providerData.some(provider => provider.providerId === 'google.com')
          adminState.accessReady = true
          adminState.accessError = ''
        }, error => {
          adminState.isAdmin = false
          adminState.accessReady = true
          adminState.accessError = `Gagal memeriksa hak admin (${error.code}).`
        })
      }
    }, error => {
      adminState.ready = true
      adminState.isAdmin = false
      adminState.accessError = `Gagal memulihkan sesi (${error.code}).`
    })
  }
  if (adminState.configured) {
    initialize().catch(error => {
      adminState.accessError = `Firebase gagal diinisialisasi: ${error.message}`
      adminState.linksError = `${adminState.accessError}. Data terakhir atau bawaan sedang ditampilkan.`
      adminState.ready = true
    })
  }
  return () => {
    disposed = true
    clearTimeout(timer)
    request?.abort()
    stopAuth?.()
    stopLinks?.()
    stopAccess?.()
  }
}

export async function loginAdmin() {
  if (!auth) throw new Error('Firebase belum siap. Periksa konfigurasi dan muat ulang halaman.')
  const provider = new authSdk.GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await authSdk.signInWithPopup(auth, provider)
}

export async function logoutAdmin() {
  if (!auth) throw new Error('Firebase belum siap.')
  await authSdk.signOut(auth)
}

export async function saveLink(id, value) {
  if (!db || !adminState.user || !adminState.isAdmin) throw new Error('Akses ditolak. Masuk dengan akun admin yang terdaftar.')
  if (!adminState.linksReady) throw new Error('Data server belum siap. Tunggu koneksi pulih sebelum menyimpan.')
  if (!knownIds.has(id)) throw new Error('Menu link tidak dikenal.')
  if (SPREADSHEET_IDS.has(id)) throw new Error('Link ini dikelola melalui spreadsheet rekap.')
  const url = normalizeLink(value)
  await firestoreSdk.setDoc(firestoreSdk.doc(db, 'publicLinks', id), {
    url,
    updatedAt: firestoreSdk.serverTimestamp(),
    updatedBy: adminState.user.uid
  })
  return url
}
