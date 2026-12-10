<script setup>
import { computed, ref } from 'vue'
import { SIMAKRIS_DATA } from '../data/regions.js'
import { KINERJA_PERIODS } from '../data/kinerja.js'
import { LINK_CATALOG } from '../data/linkCatalog.js'
import { SPREADSHEET_IDS } from '../data/spreadsheetLinks.js'
import { adminState, effectiveOverrides, loginAdmin, logoutAdmin } from '../services/admin.js'
import AdminLinkRow from './AdminLinkRow.vue'

defineEmits(['close'])
const tab = ref('region')
const region = ref(Object.keys(SIMAKRIS_DATA)[0])
const period = ref(KINERJA_PERIODS[0].key)
const busy = ref(false)
const error = ref('')
const activeCount = computed(() => LINK_CATALOG.filter(entry =>
  Object.hasOwn(effectiveOverrides.value, entry.id) ? effectiveOverrides.value[entry.id] : entry.defaultUrl
).length)

async function authenticate(logout = false) {
  busy.value = true
  error.value = ''
  try {
    if (logout) await logoutAdmin()
    else await loginAdmin()
  } catch (cause) {
    error.value = `${logout ? 'Gagal keluar' : 'Login Google gagal'}: ${cause.message}`
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6" aria-labelledby="admin-title">
    <div class="flex flex-wrap justify-between items-center gap-4">
      <div>
        <p class="uppercase tracking-widest text-xs font-bold text-emerald-700">SIMAKRIS JATENG</p>
        <h2 id="admin-title" class="text-3xl font-black text-slate-900 mt-2">Dasbor Admin</h2>
        <p class="text-sm text-slate-600 mt-2">Kelola link layanan wilayah dan capaian kinerja dalam satu panel.</p>
      </div>
      <button class="px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold" @click="$emit('close')">Kembali ke beranda</button>
    </div>

    <div v-if="!adminState.configured" class="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950" role="status">
      <h3 class="font-bold text-lg">Hubungkan Firebase terlebih dahulu</h3>
      <p class="mt-2 text-sm">Login Google dan penyimpanan belum aktif. Ikuti PANDUAN_ADMIN.md untuk mengisi konfigurasi Firebase, mengaktifkan Google OAuth, dan mendaftarkan admin. Setelah itu jalankan ulang aplikasi.</p>
    </div>

    <div v-else class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <p v-if="!adminState.ready" role="status">Memeriksa sesi login...</p>
      <template v-else-if="!adminState.user">
        <h3 class="text-xl font-bold">Login Admin</h3>
        <p class="text-sm text-slate-600">Masuk dengan akun Google yang telah diberikan hak admin. Pengunjung tetap dapat mengakses layanan tanpa login.</p>
        <button :disabled="busy" class="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl px-5 py-3 font-bold disabled:opacity-50" @click="authenticate()">
          <i class="fa-brands fa-google mr-2" aria-hidden="true"></i>{{ busy ? 'Menghubungkan...' : 'Login dengan Google' }}
        </button>
      </template>
      <template v-else>
        <div class="flex flex-wrap justify-between items-center gap-4">
          <div class="min-w-0">
            <p class="font-bold break-words">{{ adminState.user.displayName || 'Akun Google' }}</p>
            <p class="text-sm text-slate-600 break-all">{{ adminState.user.email }}</p>
          </div>
          <button :disabled="busy" class="border border-slate-300 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50" @click="authenticate(true)">{{ busy ? 'Memproses...' : 'Keluar' }}</button>
        </div>
        <p v-if="!adminState.accessReady" role="status" class="text-sm">Memeriksa hak akses...</p>
        <div v-else-if="!adminState.isAdmin && !adminState.accessError" class="text-sm bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2" role="alert">
          <p>Akun ini belum diberi hak admin. Minta pengelola Firebase mendaftarkan UID berikut pada koleksi admins dengan enabled: true.</p>
          <p class="font-mono break-all select-all">{{ adminState.user.uid }}</p>
        </div>
        <p v-else-if="adminState.isAdmin" class="text-sm text-emerald-700 font-bold">Akses admin aktif</p>
      </template>
      <p v-if="error || adminState.accessError" role="alert" class="text-sm text-red-700">{{ error || adminState.accessError }}</p>
    </div>

    <template v-if="adminState.isAdmin">
      <div class="grid sm:grid-cols-3 gap-4">
        <div class="bg-emerald-950 text-white rounded-2xl p-5"><p class="text-sm text-emerald-200">Total menu link</p><p class="text-3xl font-black mt-2">{{ LINK_CATALOG.length }}</p></div>
        <div class="bg-white border border-slate-200 rounded-2xl p-5"><p class="text-sm text-slate-500">Kabupaten / Kota</p><p class="text-3xl font-black mt-2">{{ Object.keys(SIMAKRIS_DATA).length }}</p></div>
        <div class="bg-white border border-slate-200 rounded-2xl p-5"><p class="text-sm text-slate-500">Link terisi (termasuk bawaan)</p><p class="text-3xl font-black mt-2">{{ activeCount }}</p></div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div class="flex flex-wrap gap-2" aria-label="Jenis link">
          <button v-for="item in [{ key: 'region', label: 'Link Wilayah' }, { key: 'kinerja', label: 'Capaian Kinerja' }]" :key="item.key" :aria-pressed="tab === item.key" :class="tab === item.key ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'" class="px-5 py-3 rounded-xl text-sm font-bold" @click="tab = item.key">{{ item.label }}</button>
        </div>
        <div v-show="tab === 'region'">
          <label for="admin-region" class="block text-sm font-bold mb-2">Kabupaten / Kota</label>
          <select id="admin-region" v-model="region" class="w-full border border-slate-300 rounded-xl px-4 py-3 bg-white">
            <option v-for="(item, key) in SIMAKRIS_DATA" :key="key" :value="key">{{ item.name }}</option>
          </select>
        </div>
        <div v-show="tab === 'kinerja'">
          <label for="admin-period" class="block text-sm font-bold mb-2">Periode kinerja</label>
          <select id="admin-period" v-model="period" class="w-full border border-slate-300 rounded-xl px-4 py-3 bg-white">
            <option v-for="item in KINERJA_PERIODS" :key="item.key" :value="item.key">{{ item.title }}</option>
          </select>
        </div>
        <p class="text-sm text-slate-500">Tujuh kategori wilayah diperbarui otomatis dari <a href="https://docs.google.com/spreadsheets/d/1i12ILwjDjmZuX2NfX8AVXj6y9RPhaiodT3prrU2UfBg" target="_blank" rel="noopener" class="underline">spreadsheet rekap</a>. Link lainnya disimpan satu per satu. Link bawaan bertanda sample adalah contoh dan perlu diganti.</p>
      </div>
      <p v-if="adminState.spreadsheetError" role="alert" class="bg-amber-50 text-amber-950 border border-amber-200 rounded-xl p-4 text-sm">{{ adminState.spreadsheetError }}</p>
      <p v-else-if="!adminState.spreadsheetReady" role="status" class="text-sm">Memuat rekap spreadsheet...</p>
      <p v-if="adminState.linksError" role="alert" class="bg-amber-50 text-amber-950 border border-amber-200 rounded-xl p-4 text-sm">{{ adminState.linksError }}</p>
      <p v-else-if="!adminState.linksReady" role="status" class="text-sm">Memuat link dari server...</p>
      <div class="space-y-4">
        <AdminLinkRow
          v-for="entry in LINK_CATALOG"
          v-show="entry.type === tab && entry.section === (tab === 'region' ? region : period)"
          :key="entry.id"
          :entry="entry"
          :url="Object.hasOwn(effectiveOverrides, entry.id) ? effectiveOverrides[entry.id] : entry.defaultUrl"
          :disabled="!adminState.linksReady"
          :spreadsheet-managed="SPREADSHEET_IDS.has(entry.id)"
        />
      </div>
    </template>
  </section>
</template>
