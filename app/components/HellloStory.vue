<script setup lang="ts">
import MediaSlot, { type MediaSlotData } from '~/components/MediaSlot.vue'
import { typeset } from '#shared/typeset'

// La scheda di Helllo, al posto dei blocchi della scheda prodotto (sotto la
// testata e prima della squadra): viene dall'artifact "Helllo · nuova
// pagina". Quattro telefoni in cui ci si scorre e ci si tocca dentro, i
// passi dal primo ciao al colloquio, la brand identity con la scena del
// cavo, l'icona, la palette, il post e lo store, e i personaggi. Il testo
// della pagina viene dal frontmatter (intro, challenge, features, i video
// social e store in media.triple) e da helllo.* nelle traduzioni; quello
// che si muove lo accende engine.js, solo nel browser, e lo spegne
// all'uscita. Dentro i telefoni l'app resta quella italiana.
const props = defineProps<{
  project: {
    intro?: string
    challenge?: { title: string, body: string }
    features?: { title: string, items: { name: string, desc: string }[] }
    media?: { triple?: MediaSlotData[] }
  }
}>()

const { t } = useI18n()

// Bricolage Grotesque per le frasi grandi dentro i telefoni
useHead({
  link: [{
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500&display=swap',
  }],
})

// Il tratto delle lll che si scrive accanto a ogni passo
const PEN = 'M3.0 12.0L3.3 12.0L3.5 12.0L3.7 11.9L3.8 11.8L3.8 11.7L3.9 11.5L3.9 11.2L3.9 10.9L4.0 10.4L4.0 9.9L4.2 9.4L4.4 8.8L4.7 8.1L5.1 7.5L5.6 6.8L6.2 6.1L6.9 5.5L7.8 4.9L8.7 4.8L9.7 4.7L10.6 4.8L11.6 4.9L12.5 5.1L13.4 5.4L14.2 5.8L14.9 6.2L15.6 6.7L16.2 7.2L16.6 7.8L17.0 8.4L17.3 8.9L17.5 9.5L17.6 10.0L17.6 10.5L17.5 10.9L17.4 11.3L17.2 11.6L16.9 11.8L16.6 12.0L16.3 12.0L16.0 12.0L15.8 11.8L15.5 11.6L15.3 11.3L15.1 10.9L15.1 10.5L15.1 10.0L15.2 9.5L15.4 8.9L15.6 8.4L16.0 7.8L16.5 7.2L17.1 6.7L17.7 6.2L18.5 5.8L19.3 5.4L20.2 5.1L21.1 4.9L22.0 4.8L23.0 4.7L24.0 4.8L24.9 4.9L25.8 5.1L26.7 5.4L27.5 5.8L28.3 6.2L28.9 6.7L29.5 7.2L30.0 7.8L30.4 8.4L30.6 8.9L30.8 9.5L30.9 10.0L30.9 10.5L30.9 10.9L30.7 11.3L30.5 11.6L30.2 11.8L30.0 12.0L29.7 12.0L29.4 12.0L29.1 11.8L28.8 11.6L28.6 11.3L28.5 10.9L28.4 10.5L28.4 10.0L28.5 9.5L28.7 8.9L29.0 8.4L29.4 7.8L29.8 7.2L30.4 6.7L31.1 6.2L31.8 5.8L32.6 5.4L33.5 5.1L34.4 4.9L35.4 4.8L36.3 4.7L37.3 4.8L38.2 4.9L39.1 5.5L39.8 6.1L40.4 6.8L40.9 7.5L41.3 8.1L41.6 8.8L41.8 9.4L42.0 9.9L42.0 10.4L42.1 10.9L42.1 11.2L42.1 11.5L42.2 11.7L42.2 11.8L42.3 11.9L42.5 12.0L42.7 12.0L43.0 12.0'

const SCREENS = ['open', 'discover', 'chat', 'profile'] as const

const PALETTE = [
  { key: 'red', hex: '#E93D29', fg: '#fff' },
  { key: 'blue', hex: '#225AD6', fg: '#fff' },
  { key: 'sky', hex: '#A8C8F9', fg: '#132A6B' },
  { key: 'crema', hex: '#F4E9E9', fg: '#132A6B' },
  { key: 'night', hex: '#132A6B', fg: '#fff' },
] as const

// Il post e le schermate per lo store
const tiles = computed(() => (props.project.media?.triple ?? []).slice(1, 3))

const root = useTemplateRef<HTMLElement>('root')
let stop: (() => void) | undefined
onMounted(async () => {
  const { mountHelllo } = await import('~/helllo/engine.js')
  if (!root.value) return
  stop = mountHelllo(root.value, {
    say: t('helllo.brand.say'),
    again: t('helllo.brand.again'),
    before: t('helllo.brand.before'),
    after: t('helllo.brand.after'),
    copied: (hex: string) => t('helllo.brand.copied', { hex }),
  })
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div
    ref="root"
    class="helllo"
  >
    <!-- Testo · Il prodotto -->
    <section
      v-if="project.intro"
      data-preview-section="prodotto"
      class="page-x"
    >
      <p class="pb-16 text-body-medium">
        {{ typeset(project.intro) }}
      </p>
    </section>

    <!-- Le schermate: quattro telefoni fermi, ci si scorre e ci si tocca dentro -->
    <section
      data-preview-section="prodotto"
      class="page-x"
    >
      <div class="
        mb-4 flex flex-col gap-1
        lg:flex-row lg:items-baseline lg:justify-between lg:gap-6
      ">
        <p class="text-label">
          {{ t('helllo.screens.label') }}
        </p>
        <p class="text-base/normal opacity-70">
          {{ t('helllo.screens.note') }}
          <span class="lg:hidden">{{ t('helllo.screens.swipe') }}</span>
        </p>
      </div>
      <div class="band">
        <div class="row4">
          <figure
            v-for="(k, i) in SCREENS"
            :id="`s${i + 1}`"
            :key="k"
            class="slot"
            :aria-label="t(`helllo.screens.${k}.label`)"
          >
            <div class="pbox">
              <div
                :id="`ph${i + 1}`"
                class="phone"
              />
            </div>
            <figcaption>
              <span class="text-label">{{ t(`helllo.screens.${k}.label`) }}</span>
              <span>{{ t(`helllo.screens.${k}.text`) }}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Dal primo ciao al colloquio -->
    <section
      v-if="project.features"
      data-preview-section="cosafa"
      class="page-x"
    >
      <div class="
        flex flex-col gap-7 py-16
        lg:pt-24 lg:pb-26
      ">
        <h2 class="text-title">
          {{ typeset(project.features.title) }}
        </h2>
        <ol>
          <li
            v-for="f in project.features.items"
            :key="f.name"
            class="
              hl-step grid gap-1.5 border-t border-ink pt-4 pb-[18px]
              md:grid-cols-[302fr_954fr] md:gap-6 md:py-5
            "
          >
            <span class="
              flex items-center gap-3 text-[17px]/[22px] font-semibold
              md:text-body
            ">
              <svg
                class="pen"
                viewBox="0 0 46 18"
                aria-hidden="true"
              ><path
                pathLength="1"
                :d="PEN"
              /></svg>
              {{ typeset(f.name) }}
            </span>
            <span class="
              text-[15px]/[22px]
              md:self-center md:text-base/normal md:opacity-70
            ">{{ typeset(f.desc) }}</span>
          </li>
        </ol>
      </div>
    </section>

    <!-- Brand identity -->
    <section
      data-preview-section="difficile"
      class="page-x"
    >
      <p class="text-label text-green">
        {{ t('helllo.brand.label') }}
      </p>
      <template v-if="project.challenge">
        <h2 class="mt-3 mb-6 text-hero">
          {{ typeset(project.challenge.title) }}
        </h2>
        <p class="
          mb-10 text-body-medium
          lg:mb-12
        ">
          {{ typeset(project.challenge.body) }}
        </p>
      </template>

      <!-- La scena: due persone e un cavo con tre occhielli -->
      <div
        id="scene"
        class="scene"
      >
        <svg
          class="cord"
          viewBox="0 0 1280 738"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            id="cord"
            fill="none"
            stroke="#225AD6"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            id="lll"
            fill="none"
            stroke="#E93D29"
            stroke-width="30"
            stroke-linecap="round"
            stroke-linejoin="round"
            opacity="0"
          />
        </svg>
        <div
          id="eun"
          class="eun"
          aria-hidden="true"
        >
          <span class="tag">{{ t('helllo.brand.tag') }}</span>
          <div
            id="eunLogo"
            class="lg"
          />
        </div>
        <figure
          id="wl"
          class="who l"
        >
          <figcaption class="text-label">
            {{ t('helllo.brand.seeker') }}
          </figcaption>
        </figure>
        <figure
          id="wr"
          class="who r"
        >
          <figcaption class="text-label">
            {{ t('helllo.brand.company') }}
          </figcaption>
        </figure>
        <button
          id="say"
          class="say"
          type="button"
        >
          {{ t('helllo.brand.say') }}
        </button>
      </div>
      <div class="
        mt-3 flex flex-col gap-1.5 text-base/normal
        sm:flex-row sm:justify-between sm:gap-6
      ">
        <span class="opacity-70">{{ t('helllo.brand.caption') }}</span>
        <span
          id="state"
          class="shrink-0 text-label opacity-70"
          aria-live="polite"
        >{{ t('helllo.brand.before') }}</span>
      </div>

      <div class="
        four mt-10
        lg:mt-12
      ">
        <figure
          id="pI"
          class="icn"
          :aria-label="t('helllo.brand.icon')"
        >
          <div
            id="appicon"
            class="appicon"
            role="button"
            tabindex="0"
            :aria-label="t('helllo.brand.icon_replay')"
          >
            <div
              id="iconLll"
              class="in"
            />
          </div>
          <div
            id="whoIcon"
            class="who"
          />
        </figure>
        <div
          class="pal"
          role="group"
          :aria-label="t('helllo.brand.palette')"
        >
          <button
            v-for="c in PALETTE"
            :key="c.key"
            type="button"
            :data-hex="c.hex"
            :style="{ background: c.hex, color: c.fg }"
          >
            {{ t(`helllo.brand.${c.key}`) }} <em>{{ c.hex }}</em>
          </button>
          <div class="type">
            <b>Aa</b>
            <span>Hanken Grotesk<br>Bricolage Grotesque · Pacifico</span>
          </div>
        </div>
        <MediaSlot
          v-for="(m, i) in tiles"
          :key="i"
          :media="m"
          class="w-full"
        />
      </div>
    </section>

    <!-- Personaggi: lo sguardo segue il mouse mentre ci passi sopra -->
    <section
      data-preview-section="chiusura"
      class="
        people page-x pt-16
        lg:pt-26
      "
    >
      <p class="text-label text-green">
        {{ t('helllo.people.label') }}
      </p>
      <h2 class="mt-3 mb-8 text-title">
        {{ t('helllo.people.seekers') }}
      </h2>
      <div
        class="quad"
        data-set="n00,n12,n01,n13"
      />
      <p class="mt-10 text-body-medium">
        {{ t('helllo.people.text') }} <span class="hov">{{ t('helllo.people.hover') }}</span>
      </p>
    </section>
    <section class="
      people page-x pt-14 pb-24
      lg:pb-30
    ">
      <h2 class="mb-8 text-title">
        {{ t('helllo.people.recruiters') }}
      </h2>
      <div
        class="quad"
        data-set="r00,r11,r02,r13"
      />
    </section>
  </div>
</template>

<style src="../helllo/helllo.css"></style>
