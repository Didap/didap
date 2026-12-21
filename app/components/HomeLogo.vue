<script setup lang="ts">
// Il logo dell'apertura della home: a ogni visita Didi ci cade dentro,
// col video dell'intro (utils/introVideo, 1920x1080). Lì il logo finito
// sta in 265.05, 364.76 e misura 1396.75 x 400: il video è steso intorno
// all'immagine ferma in modo che quel riquadro coincida con lei. Finita
// la corsa resta fermo sull'ultimo fotogramma. Lo script in testa
// nasconde l'immagine prima del primo disegno; con meno movimento, o se
// il video non parte in tempo, resta lei.

const CLASS = 'home-intro'

// Lo script decide prima del primo disegno: chi ha chiesto meno
// movimento non scarica il video
useHead({
  script: [{
    key: CLASS,
    tagPosition: 'head',
    innerHTML: `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('${CLASS}')}catch(e){}`,
  }],
})

const video = ref<HTMLVideoElement>()
// Il video entra con una dissolvenza: la D non scatta al primo fotogramma
const shown = ref(false)
// Ogni corsa ha il suo numero: un avvio in ritardo non riparte
let run = 0

function end() {
  run++
  shown.value = false
  const v = video.value
  if (v?.getAttribute('src')) {
    v.pause()
    v.removeAttribute('src')
    v.load()
  }
  document.documentElement.classList.remove(CLASS)
}

async function play() {
  end()
  const v = video.value
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const id = run
  document.documentElement.classList.add(CLASS)
  // Con una rete lenta, o se il telefono non lascia partire il video
  // (risparmio energetico), non si resta senza logo
  setTimeout(() => id === run && !shown.value && end(), 3000)
  v.src = introVideoSrc(v.clientWidth)
  try {
    await v.play()
  }
  catch {
    if (id === run) end()
    return
  }
  if (id === run) shown.value = true
}

// Un errore a metà corsa (il decoder del browser che si inceppa) non
// lascia un fotogramma rotto al posto del logo
function onError() {
  if (video.value?.getAttribute('src')) end()
}

onMounted(play)
onBeforeUnmount(end)
</script>

<template>
  <h1 class="relative">
    <img
      src="/brand/logo-esteso.svg"
      alt="Didap"
      width="1278"
      height="367"
      class="logo-still block h-auto w-full"
    >
    <video
      ref="video"
      class="logo-player"
      :class="{ 'is-shown': shown }"
      muted
      playsinline
      preload="none"
      disablepictureinpicture
      disableremoteplayback
      aria-hidden="true"
      tabindex="-1"
      @error="onError"
    />
  </h1>
</template>

<style scoped>
html.home-intro .logo-still {
  visibility: hidden;
}

/* Il fotogramma intero intorno al logo: 1920/1396.75 in larghezza,
   1080/400 in altezza. Il fondo bianco del video si fonde con la carta
   (multiply: serve un fondo carta sotto, nel contesto della schermata).
   Didi entra dal bordo alto del fotogramma: lì sfuma, non taglia */
.logo-player {
  position: absolute;
  top: -91.19%;
  left: -18.976%;
  width: 137.462%;
  height: 270%;
  max-width: none;
  object-fit: contain;
  mix-blend-mode: multiply;
  mask-image: linear-gradient(to bottom, transparent, #000 12%);
  pointer-events: none;
  opacity: 0;
  transform: translateY(14px) scale(0.97);
  transition:
    opacity 0.5s ease-out,
    transform 0.7s var(--ease-vintage);
}

.logo-player.is-shown {
  opacity: 1;
  transform: none;
}
</style>
