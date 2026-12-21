<script setup lang="ts">
// La splash della prima visita: il video dell'intro (utils/introVideo,
// 16:9, 6 s). Didi entra dall'alto, cade dentro la D e forma il
// logotipo, poi il video resta fermo sull'ultimo fotogramma prima che
// la pagina compaia. Lo script in testa alla pagina decide prima del
// primo disegno se mostrarla (classe `splash` su <html>): una volta
// sola per browser, mai con meno movimento. Le pagine che non la
// vogliono chiedono definePageMeta({ splash: false }): la home, dove la
// stessa animazione gira nel logo dell'apertura (HomeLogo).

const { t } = useI18n()
const route = useRoute()

const KEY = 'didap-splash'
useHead({
  script: route.meta.splash === false ? [] : [{
    key: KEY,
    tagPosition: 'head',
    innerHTML: `try{if(!localStorage.getItem('${KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('splash')}catch(e){}`,
  }],
})

const video = ref<HTMLVideoElement>()
const visible = ref(true)
const leaving = ref(false)
let started = false

function finish() {
  if (leaving.value) return
  window.removeEventListener('keydown', onKey)
  // Saltata a metà: sparisce dal logo finito, non da Didi a mezz'aria
  const v = video.value
  if (v) {
    v.pause()
    if (started && v.duration) v.currentTime = v.duration
  }
  try {
    localStorage.setItem(KEY, '1')
  }
  catch {}
  leaving.value = true
  setTimeout(() => {
    document.documentElement.classList.remove('splash')
    visible.value = false
  }, 450)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') finish()
}

async function play() {
  window.addEventListener('keydown', onKey)
  // Con una rete lenta, o se il telefono non lascia partire il video, il
  // sito non resta nascosto: se in 4 s non è partito, si passa alla pagina
  setTimeout(() => {
    if (!started) finish()
  }, 4000)
  const v = video.value
  if (!v) {
    finish()
    return
  }
  v.src = introVideoSrc(window.innerWidth)
  try {
    await v.play()
    started = true
  }
  catch {
    finish()
  }
}

// Il logo resta fermo un attimo prima che la pagina compaia
function onEnded() {
  setTimeout(finish, 600)
}

onMounted(() => {
  if (document.documentElement.classList.contains('splash')) play()
  else visible.value = false
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div
    v-if="visible"
    class="splash-screen fixed inset-0 z-100 overflow-hidden bg-paper"
    :class="leaving ? 'opacity-0' : ''"
  >
    <video
      ref="video"
      class="splash-video size-full object-contain"
      muted
      playsinline
      preload="none"
      disablepictureinpicture
      disableremoteplayback
      aria-hidden="true"
      tabindex="-1"
      @ended="onEnded"
      @error="finish"
    />
    <button
      type="button"
      class="
        absolute right-5 bottom-5 rounded-full px-4 py-2 text-label opacity-60
        transition-opacity
        hover:opacity-100
        focus-visible:outline-2 focus-visible:outline-ink
        md:right-10 md:bottom-10
      "
      @click="finish"
    >
      {{ t('splash.skip') }}
    </button>
  </div>
</template>

<style>
/* Senza la classe (già vista, meno movimento, niente JavaScript) non c'è */
.splash-screen {
  display: none;
  transition: opacity 0.45s ease;
}

html.splash .splash-screen {
  display: block;
}

html.splash body {
  overflow: hidden;
}

/* Il fondo bianco del video si fonde con la carta della splash */
.splash-video {
  mix-blend-mode: multiply;
}
</style>
