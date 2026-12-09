<script setup lang="ts">
import { useEventListener, useIntersectionObserver } from '@vueuse/core'

// Su telefono (sotto md, dove Didi non vola con DidiGuide) Didi sta
// nell'angolo in basso a sinistra, tagliato dal bordo dello schermo, con
// accanto la pillola rossa "Hai un progetto? Scrivici": i componenti
// Mobile/Didi angolo e Mobile/Pillola Scrivici del Figma, come nella
// home (HomeDock). Spariscono mentre si scorre verso il basso e tornano
// appena si risale; quando arriva il footer se ne vanno, per non coprire
// i contatti. Didi e la pillola aprono il modulo di contatto sopra la
// pagina (/contact, plugins/contact-dialog.client.ts); sulla scheda di
// un prodotto con il prodotto già scelto. Su /contact non servono.

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const routeBaseName = useRouteBaseName()

const productSlug = computed(() =>
  route.meta.nav === 'product' ? String(route.params.slug ?? '') : '',
)
const { project } = await useProductPage(productSlug)

const contactPath = computed(() => localePath({
  path: '/contact',
  query: project.value?.title ? { product: project.value.title } : undefined,
}))

const onContact = computed(() => routeBaseName(route) === 'contact')

// Giù sparisce, su torna. Sotto i 12px di scorrimento non cambia nulla:
// il tremolio del dito non la fa lampeggiare
const down = ref(false)
let last = 0
if (import.meta.client) {
  last = window.scrollY
  useEventListener(window, 'scroll', () => {
    const y = Math.max(0, window.scrollY)
    if (Math.abs(y - last) < 12) return
    down.value = y > last && y > 80
    last = y
  }, { passive: true })
}

const footer = shallowRef<HTMLElement | null>(null)
const footerIn = ref(false)
onMounted(() => {
  footer.value = document.querySelector('footer')
})
useIntersectionObserver(footer, ([entry]) => {
  footerIn.value = !!entry?.isIntersecting
})

// Cambiando pagina si riparte in vista
watch(() => route.fullPath, () => {
  down.value = false
  last = import.meta.client ? window.scrollY : 0
})

const shown = computed(() => !onContact.value && !down.value && !footerIn.value)
</script>

<template>
  <div
    class="
      pointer-events-none fixed inset-x-0 bottom-0 z-30 page-x flex max-w-none
      justify-end pb-[max(16px,env(safe-area-inset-bottom))]
      transition-[opacity,translate,visibility] duration-400 ease-vintage
      md:hidden
    "
    :class="shown ? '' : 'invisible translate-y-full opacity-0'"
  >
    <NuxtLink
      :to="contactPath"
      class="
        pointer-events-auto absolute bottom-[-31px] left-1.5 rounded-full
        transition-transform duration-200
        focus-visible:outline-2 focus-visible:outline-ink
        active:scale-95
      "
      :aria-label="t('didi.open')"
    >
      <img
        src="/brand/didi-testa-sticker.svg"
        alt=""
        width="240"
        height="222"
        class="h-[99px] w-auto"
      >
    </NuxtLink>
    <NuxtLink
      :to="contactPath"
      class="
        pointer-events-auto -mr-1.5 flex h-12 items-center rounded-full bg-red
        px-4 text-[12.5px]/4 font-semibold tracking-[0.06em] whitespace-nowrap uppercase text-paper-light
        transition-[background-color,scale] duration-200
        hover:bg-ink
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-ink
        active:scale-95
      "
    >
      {{ t('home.dock_ask') }} {{ t('home.dock_cta') }}
    </NuxtLink>
  </div>
</template>
