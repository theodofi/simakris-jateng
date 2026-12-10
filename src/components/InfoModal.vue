<script setup>
defineEmits(['close'])
</script>

<template>
  <div class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" @click.self="$emit('close')">
    <div class="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div class="flex items-center space-x-3">
          <div class="bg-amber-100 text-amber-800 p-2.5 rounded-xl font-bold">
            <i class="fa-solid fa-circle-info"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-900">Panduan SIMAKRIS JATENG</h3>
        </div>
        <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 p-2">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>
      <div class="space-y-3 text-sm text-slate-600 leading-relaxed">
        <p><strong>SIMAKRIS JATENG</strong> merupakan portal Sistem Informasi Data Keagamaan Kristen Jawa Tengah.</p>
        <div class="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 text-emerald-900">
          <h4 class="font-bold mb-1"><i class="fa-solid fa-compass"></i> Cara Penggunaan:</h4>
          <ol class="list-decimal pl-4 space-y-1 text-xs">
            <li>Pilih salah satu dari 35 Kabupaten/Kota se-Jawa Tengah.</li>
            <li>Modal interaktif akan menyajikan pilihan menu OBKK, Rumah Ibadah, dan Pendidikan.</li>
            <li>Klik pada sub-menu untuk langsung membuka Google Spreadsheet masing-masing.</li>
          </ol>
        </div>
        <p class="text-xs text-slate-400 text-center pt-2">&copy; Kanwil Kementerian Agama Provinsi Jawa Tengah.</p>
      </div>
    </div>
  </div>
</template>
