<script setup>
import { ref, watch } from 'vue'
import { normalizeLink } from '../data/linkCatalog.js'
import { saveLink } from '../services/admin.js'

const props = defineProps({
  entry: { type: Object, required: true },
  url: { type: String, required: true },
  disabled: Boolean,
  spreadsheetManaged: Boolean
})
const draft = ref(props.url)
const saving = ref(false)
const error = ref('')
const success = ref('')

watch(() => props.url, (value, previous) => {
  if (draft.value === previous) draft.value = value
})
watch(draft, () => {
  error.value = ''
  success.value = ''
}, { flush: 'sync' })

async function save() {
  error.value = ''
  success.value = ''
  saving.value = true
  try {
    const url = normalizeLink(draft.value)
    await saveLink(props.entry.id, url)
    draft.value = url
    success.value = url ? 'Link berhasil disimpan ke server.' : 'Link dikosongkan. Tombol publik dinonaktifkan.'
  } catch {
    error.value = 'Gagal menyimpan link. Periksa link atau koneksi, lalu coba lagi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="p-5 bg-white border border-slate-200 rounded-2xl space-y-3" @submit.prevent="save">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <label :for="entry.id" class="font-bold text-slate-900">{{ entry.label }}</label>
      <span class="text-xs text-slate-500">{{ entry.group }}</span>
    </div>
    <div class="flex flex-col sm:flex-row gap-3">
      <input
        :id="entry.id"
        v-model="draft"
        type="url"
        inputmode="url"
        maxlength="2048"
        placeholder="https://docs.google.com/..."
        :disabled="saving || disabled || spreadsheetManaged"
        :aria-describedby="`${entry.id}-status`"
        :aria-invalid="!!error"
        class="min-w-0 flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-60"
      >
      <button v-if="!spreadsheetManaged" type="submit" :disabled="saving || disabled || draft === url" class="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed">
        {{ saving ? 'Menyimpan...' : 'Simpan link' }}
      </button>
    </div>
    <div :id="`${entry.id}-status`" aria-live="polite" class="text-xs">
      <p v-if="spreadsheetManaged" class="text-slate-500">Dikelola melalui spreadsheet rekap. Sel kosong menonaktifkan menu.</p>
      <p v-else-if="error" role="alert" class="text-red-700">{{ error }}</p>
      <p v-else-if="success" class="text-emerald-700">{{ success }}</p>
      <p v-else-if="draft !== url" class="text-amber-700">Ada perubahan yang belum disimpan.</p>
      <p v-else class="text-slate-500">{{ url ? 'Link aktif. Kosongkan untuk menonaktifkan tombol publik.' : 'Belum ada link; tombol publik nonaktif.' }}</p>
    </div>
  </form>
</template>
