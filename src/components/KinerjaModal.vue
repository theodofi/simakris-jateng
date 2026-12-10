<script setup>
import { ref, computed } from 'vue'
import { KINERJA_PERIODS, KINERJA_MENUS } from '../data/kinerja'

defineProps({ links: { type: Object, required: true } })
const emit = defineEmits(['close'])
const active = ref(KINERJA_PERIODS[0].key)
const activeTitle = computed(() => KINERJA_PERIODS.find(p => p.key === active.value).title)
</script>

<template>
  <div class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" @click.self="emit('close')">
    <div class="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
      <div class="bg-gradient-to-r from-emerald-950 to-teal-900 text-white px-6 py-5 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="bg-amber-400 text-slate-950 p-2.5 rounded-xl font-bold shadow">
            <i class="fa-solid fa-chart-line text-lg"></i>
          </div>
          <div>
            <span class="text-xs uppercase tracking-widest text-emerald-300 font-bold block">Input Capaian Kinerja</span>
            <h3 class="text-xl sm:text-2xl font-black">Bimas Kristen Kanwil Kemenag Prov. Jateng</h3>
          </div>
        </div>
        <button @click="emit('close')" class="text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      <div class="p-6 sm:p-8 bg-slate-50 space-y-5">
        <div class="flex flex-wrap gap-2">
          <button
            v-for="p in KINERJA_PERIODS"
            :key="p.key"
            @click="active = p.key"
            class="px-4 py-2 rounded-xl text-sm font-bold border transition"
            :class="active === p.key ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'"
          >{{ p.label }}</button>
        </div>

        <h4 class="text-lg font-black text-slate-900 border-b border-slate-200 pb-2">{{ activeTitle }}</h4>

        <div class="grid grid-cols-1 gap-3">
          <a
            v-for="m in KINERJA_MENUS"
            :key="m.key"
            :href="links[active][m.key]"
            target="_blank"
            rel="noopener"
            :aria-disabled="!links[active][m.key]"
            :tabindex="links[active][m.key] ? 0 : -1"
            @click="!links[active][m.key] && $event.preventDefault()"
            class="group bg-white text-slate-800 p-4 rounded-xl border border-slate-200 transition duration-200 flex items-center justify-between shadow-sm hover:bg-emerald-600 hover:text-white"
            :class="!links[active][m.key] && 'pointer-events-none opacity-60'"
          >
            <div class="flex items-center space-x-3">
              <i class="fa-solid text-emerald-600 group-hover:text-white" :class="m.icon"></i>
              <span class="font-bold text-sm">{{ m.label }}</span>
            </div>
            <i class="fa-solid fa-arrow-up-right-from-square text-xs opacity-60"></i>
          </a>
        </div>
      </div>

      <div class="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
        <span class="text-xs text-slate-500">Pengisian masing-masing Penyuluh Agama Kristen</span>
        <button @click="emit('close')" class="bg-slate-800 hover:bg-slate-900 text-white font-bold px-5 py-2 rounded-xl text-xs transition">Tutup</button>
      </div>
    </div>
  </div>
</template>
