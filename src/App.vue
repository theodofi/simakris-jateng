<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { adminState, publicLinks, startAdminServices } from './services/admin.js'
import AdminDashboard from './components/AdminDashboard.vue'
import AppHeader from './components/AppHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatsSection from './components/StatsSection.vue'
import RegionDirectory from './components/RegionDirectory.vue'
import RegionModal from './components/RegionModal.vue'
import InfoModal from './components/InfoModal.vue'
import KinerjaModal from './components/KinerjaModal.vue'
import AppFooter from './components/AppFooter.vue'

const selectedKey = ref(null)
const showInfo = ref(false)
const showKinerja = ref(false)
const showAdmin = ref(false)
let stopServices
onMounted(() => { stopServices = startAdminServices() })
onUnmounted(() => {
  stopServices?.()
  document.body.style.overflow = ''
})

function openAdmin() {
  selectedKey.value = null
  showInfo.value = false
  showKinerja.value = false
  showAdmin.value = true
  window.scrollTo({ top: 0 })
}

watch(
  () => selectedKey.value !== null || showKinerja.value,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : 'auto'
  }
)
</script>

<template>
  <div class="min-h-screen flex flex-col justify-between">
    <AppHeader :is-admin="adminState.isAdmin" @open-admin="openAdmin" @open-info="showInfo = true" @open-kinerja="showKinerja = true" />

    <main class="flex-grow">
      <AdminDashboard v-if="showAdmin" @close="showAdmin = false" />
      <template v-else>
        <p v-if="adminState.linksError" role="alert" class="max-w-7xl mx-auto p-4 bg-amber-50 text-amber-950 text-sm">{{ adminState.linksError }}</p>
        <p v-if="adminState.spreadsheetError" role="alert" class="max-w-7xl mx-auto p-4 bg-amber-50 text-amber-950 text-sm">{{ adminState.spreadsheetError }}</p>
        <HeroSection />
        <StatsSection />
        <RegionDirectory :regions="publicLinks.regions" @select="selectedKey = $event" />
      </template>
    </main>

    <RegionModal
      v-if="selectedKey"
      :region="publicLinks.regions[selectedKey]"
      @close="selectedKey = null"
    />
    <KinerjaModal v-if="showKinerja" :links="publicLinks.kinerja" @close="showKinerja = false" />
    <InfoModal v-if="showInfo" @close="showInfo = false" />

    <AppFooter />
  </div>
</template>
