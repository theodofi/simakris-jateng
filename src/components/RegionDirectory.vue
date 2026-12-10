<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ regions: { type: Object, required: true } })
defineEmits(['select'])

const query = ref('')

const filtered = computed(() => {
  const q = query.value.toLowerCase().trim()
  return Object.entries(props.regions)
    .filter(([, r]) => r.name.toLowerCase().includes(q))
    .map(([key, r]) => ({ key, name: r.name, isKota: r.name.startsWith('Kota') }))
})
</script>

<template>
  <section id="wilayah" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
      <div>
        <span class="text-emerald-800 font-bold uppercase tracking-wider text-xs bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">Direktori Wilayah</span>
        <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">Pilih Kabupaten / Kota</h3>
        <p class="text-slate-600 text-sm mt-1">Klik salah satu Kabupaten/Kota untuk menampilkan menu data OBKK, Rumah Ibadah, Pendidikan, serta Bimwin dan Bimkel.</p>
      </div>
      <div class="w-full md:w-80">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <i class="fa-solid fa-magnifying-glass"></i>
          </span>
          <input v-model="query" type="text" placeholder="Cari kabupaten / kota..." class="bg-white border border-slate-300 text-slate-900 text-sm rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block w-full pl-10 pr-4 py-2.5 shadow-sm">
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      <div
        v-for="r in filtered"
        :key="r.key"
        @click="$emit('select', r.key)"
        class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-emerald-500/50 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
      >
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md" :class="r.isKota ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'">
              {{ r.isKota ? 'KOTA' : 'KABUPATEN' }}
            </span>
            <div class="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-amber-400 text-slate-400 group-hover:text-slate-950 flex items-center justify-center transition">
              <i class="fa-solid fa-folder-open text-xs"></i>
            </div>
          </div>
          <h4 class="text-base font-extrabold text-slate-900 group-hover:text-emerald-700 transition mb-1">{{ r.name }}</h4>
          <p class="text-xs text-slate-500 flex items-center space-x-1">
            <i class="fa-solid fa-table-cells text-slate-400 text-[10px]"></i>
            <span>9 Pilihan Menu Data</span>
          </p>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:translate-x-1 transition duration-200">
          <span>Buka Pilihan Menu</span>
          <i class="fa-solid fa-chevron-right text-[10px]"></i>
        </div>
      </div>
    </div>
  </section>
</template>
