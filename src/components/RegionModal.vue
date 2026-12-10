<script setup>
import { computed } from 'vue'

const props = defineProps({ region: { type: Object, required: true } })
const emit = defineEmits(['close'])

const categories = computed(() => {
  const r = props.region
  return [
    {
      title: '1. Data OBKK', icon: 'fa-masks-theater', iconColor: 'bg-amber-100 text-amber-800',
      cols: 'sm:grid-cols-2', hover: 'hover:bg-amber-500 hover:text-slate-950', accent: 'text-amber-600 group-hover:text-slate-950',
      textSize: 'text-sm', gap: 'space-x-2.5',
      items: [
        { icon: 'fa-landmark', label: 'Data Objek Budaya', href: r.obkk.objekBudaya },
        { icon: 'fa-people-roof', label: 'Data Sanggar Budaya', href: r.obkk.sanggarBudaya }
      ]
    },
    {
      title: '2. Data Rumah Ibadah', icon: 'fa-church', iconColor: 'bg-emerald-100 text-emerald-800',
      cols: 'sm:grid-cols-3', hover: 'hover:bg-emerald-600 hover:text-white', accent: 'text-emerald-600 group-hover:text-white',
      textSize: 'text-xs', gap: 'space-x-2',
      items: [
        { icon: 'fa-church', label: 'Data Gereja dan Rohaniwan Kristen', href: r.rumahIbadah.gereja },
        { icon: 'fa-child-reaching', label: 'Data Gereja Ramah Anak', href: r.rumahIbadah.ramahAnak },
        { icon: 'fa-wheelchair', label: 'Data Gereja Ramah Disabilitas', href: r.rumahIbadah.disabilitas }
      ]
    },
    {
      title: '3. Data Pendidikan', icon: 'fa-graduation-cap', iconColor: 'bg-blue-100 text-blue-800',
      cols: 'sm:grid-cols-2', hover: 'hover:bg-blue-600 hover:text-white', accent: 'text-blue-600 group-hover:text-white',
      textSize: 'text-sm', gap: 'space-x-2.5',
      items: [
        { icon: 'fa-user-tie', label: 'Data Guru PAK', href: r.pendidikan.guruPak },
        { icon: 'fa-school', label: 'Data Mapping Sekolah dan Guru PAK', href: r.pendidikan.mappingSekolah }
      ]
    },
    {
      title: '4. Data Bimwin dan Bimkel', icon: 'fa-people-group', iconColor: 'bg-violet-100 text-violet-800',
      cols: 'sm:grid-cols-2', hover: 'hover:bg-violet-600 hover:text-white', accent: 'text-violet-600 group-hover:text-white',
      textSize: 'text-sm', gap: 'space-x-2.5',
      items: [
        { icon: 'fa-heart', label: 'Data Bimwin', href: r.bimwin?.bimwin },
        { icon: 'fa-house-user', label: 'Data Bimkel', href: r.bimwin?.bimkel }
      ]
    }
  ]
})
</script>

<template>
  <div class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" @click.self="emit('close')">
    <div class="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden transform transition-all">
      <div class="bg-gradient-to-r from-emerald-950 to-teal-900 text-white px-6 py-5 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="bg-amber-400 text-slate-950 p-2.5 rounded-xl font-bold shadow">
            <i class="fa-solid fa-location-dot text-lg"></i>
          </div>
          <div>
            <span class="text-xs uppercase tracking-widest text-emerald-300 font-bold block">Pilih Sub-Menu Data</span>
            <h3 class="text-xl sm:text-2xl font-black">{{ region.name }}</h3>
          </div>
        </div>
        <button @click="emit('close')" class="text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      <div class="p-6 sm:p-8 bg-slate-50 space-y-6 max-h-[75vh] overflow-y-auto">
        <div v-for="c in categories" :key="c.title" class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
          <div class="flex items-center space-x-3 border-b border-slate-100 pb-3">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center text-base font-bold" :class="c.iconColor">
              <i class="fa-solid" :class="c.icon"></i>
            </div>
            <h4 class="font-extrabold text-slate-900 text-base">{{ c.title }}</h4>
          </div>
          <div class="grid grid-cols-1 gap-3 pt-1" :class="c.cols">
            <a
              v-for="item in c.items"
              :key="item.label"
              :href="item.href"
              target="_blank"
              rel="noopener"
              :aria-disabled="!item.href"
              :tabindex="item.href ? 0 : -1"
              @click="!item.href && $event.preventDefault()"
              class="group bg-slate-50 text-slate-800 p-3.5 rounded-xl border border-slate-200 transition duration-200 flex items-center justify-between shadow-sm"
              :class="[c.hover, !item.href && 'pointer-events-none opacity-60']"
            >
              <div class="flex items-center" :class="c.gap">
                <i class="fa-solid text-sm" :class="[item.icon, c.accent]"></i>
                <span class="font-bold" :class="c.textSize">{{ item.label }}</span>
              </div>
              <i class="fa-solid fa-arrow-up-right-from-square text-xs opacity-60"></i>
            </a>
          </div>
        </div>
      </div>

      <div class="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
        <span class="text-xs text-slate-500">Mengarahkan langsung ke Google Spreadsheet resmi</span>
        <button @click="emit('close')" class="bg-slate-800 hover:bg-slate-900 text-white font-bold px-5 py-2 rounded-xl text-xs transition">Tutup</button>
      </div>
    </div>
  </div>
</template>
