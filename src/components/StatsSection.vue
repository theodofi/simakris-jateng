<script setup>
const stats = [
  { icon: 'fa-masks-theater', label: 'Objek Budaya', color: 'bg-amber-100 text-amber-700' },
  { icon: 'fa-people-roof', label: 'Sanggar Budaya', color: 'bg-teal-100 text-teal-700' },
  { icon: 'fa-church', label: 'Gereja', color: 'bg-emerald-100 text-emerald-700' },
  { icon: 'fa-child-reaching', label: 'Ramah Anak', color: 'bg-blue-100 text-blue-700' },
  { icon: 'fa-wheelchair', label: 'Disabilitas', color: 'bg-purple-100 text-purple-700' },
  { icon: 'fa-user-tie', label: 'Guru PAK', color: 'bg-indigo-100 text-indigo-700' },
  { icon: 'fa-school', label: 'Mapping Sekolah', color: 'bg-rose-100 text-rose-700', wide: true }
]
</script>

<template>
  <section id="statistik" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
      <div
        v-for="s in stats"
        :key="s.label"
        class="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 text-center"
        :class="{ 'col-span-2 sm:col-span-1': s.wide }"
      >
        <div class="w-10 h-10 rounded-xl mx-auto flex items-center justify-center text-lg font-bold mb-2" :class="s.color">
          <i class="fa-solid" :class="s.icon"></i>
        </div>
        <h4 class="text-xl font-extrabold text-slate-800">0</h4>
        <p class="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">{{ s.label }}</p>
      </div>
    </div>
  </section>
</template>
