<script setup>
import { ref } from 'vue'

defineProps({ isAdmin: Boolean })
defineEmits(['open-info', 'open-kinerja', 'open-admin'])

const mobileOpen = ref(false)
const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
const links = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#statistik', label: 'Statistik Data' },
  { href: '#wilayah', label: 'Kabupaten / Kota' }
]
</script>

<template>
  <header class="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white shadow-xl sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      <div class="flex items-center space-x-3 cursor-pointer" @click="scrollTop">
        <img src="/img/kemenag-logo.png" alt="Logo Kemenag" class="h-12 w-auto">
        <div>
          <span class="text-xs uppercase tracking-widest text-emerald-300 font-bold block">Bimbingan Masyarakat Kristen</span>
          <h1 class="text-lg sm:text-xl font-black tracking-tight text-white">SIMAKRIS JATENG</h1>
        </div>
      </div>
      <nav class="hidden md:flex items-center space-x-6 text-sm font-medium">
        <button @click="$emit('open-admin')" class="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl transition duration-200 flex items-center space-x-2">
          <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
          <span>{{ isAdmin ? 'Dasbor Admin' : 'Login Admin' }}</span>
        </button>
        <!-- <a v-for="l in links" :key="l.href" :href="l.href" class="hover:text-amber-300 transition duration-150">{{ l.label }}</a> -->
        <button @click="$emit('open-kinerja')" class="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl transition duration-200 flex items-center space-x-2">
          <i class="fa-solid fa-chart-line"></i>
          <span>Capaian Kinerja</span>
        </button>
        <button @click="$emit('open-info')" class="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow transition duration-200 flex items-center space-x-2">
          <i class="fa-solid fa-circle-info"></i>
          <span>Panduan</span>
        </button>
      </nav>
      <div class="md:hidden flex items-center">
        <button @click="mobileOpen = !mobileOpen" aria-label="Buka menu navigasi" :aria-expanded="mobileOpen" class="text-white focus:outline-none p-2 rounded-lg bg-white/10">
          <i class="fa-solid fa-bars text-xl"></i>
        </button>
      </div>
    </div>
    <div v-show="mobileOpen" class="md:hidden bg-emerald-950 border-t border-emerald-800 px-4 py-4 space-y-3">
      <a v-for="l in links" :key="l.href" :href="l.href" @click="mobileOpen = false" class="block py-2 px-3 rounded hover:bg-emerald-900">{{ l.label }}</a>
      <button @click="$emit('open-admin'); mobileOpen = false" class="w-full text-left py-2 px-3 rounded bg-white/10 font-bold">{{ isAdmin ? 'Dasbor Admin' : 'Login Admin' }}</button>
      <button @click="$emit('open-kinerja'); mobileOpen = false" class="w-full text-left py-2 px-3 rounded bg-white/10 font-bold">Capaian Kinerja</button>
      <button @click="$emit('open-info'); mobileOpen = false" class="w-full text-left py-2 px-3 rounded bg-amber-400 text-slate-950 font-bold">Panduan</button>
    </div>
  </header>
</template>
