<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import AppFooter from '~/components/AppFooter.vue'
import SiteSplash from '~/components/SiteSplash.vue'
import DidiGuide from '~/components/DidiGuide.vue'
import MobileDock from '~/components/MobileDock.vue'

// Le pagine possono chiedere il fondo "cream" del Figma (scheda prodotto)
// con definePageMeta({ surface: 'cream' }): vale anche per nav e footer.
const route = useRoute()
const cream = computed(() => route.meta.surface === 'cream')
// definePageMeta({ nav: 'product' }): nav della scheda prodotto
const productNav = computed(() => route.meta.nav === 'product')
</script>

<template>
  <div
    class="flex min-h-screen flex-col text-ink"
    :class="cream ? 'bg-cream' : 'bg-paper'"
  >
    <AppHeader
      :cream="cream"
      :product="productNav"
    />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter :cream="cream" />
    <DidiGuide />
    <MobileDock />
    <SiteSplash />
  </div>
</template>
