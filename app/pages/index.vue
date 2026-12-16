<script setup lang="ts">
import DidapButton from '~/components/DidapButton.vue'
import DidiTalk from '~/components/DidiTalk.vue'
import HomeBar from '~/components/HomeBar.vue'
import HomeDock from '~/components/HomeDock.vue'
import HomeLogo from '~/components/HomeLogo.vue'
import ScreenLegal from '~/components/ScreenLegal.vue'
import ScreenRail from '~/components/ScreenRail.vue'
import ScreenHero from '~/components/ScreenHero.vue'
import ClientsMarquee, { type MarqueeClient } from '~/components/ClientsMarquee.vue'
import { typeset } from '#shared/typeset'
import type { ProjectType } from '#shared/contact'

// Home a schermate: una pila di schermate a tutto schermo, ognuna copre
// la precedente salendo dal basso (scroll nativo con lo snap). Apertura
// su carta, poi CityFix, Fanta Rainbow e Helllo con il loro video a
// tutto schermo, poi Cruciverba Lab, poi la porta per la pagina dei
// prodotti, il carosello dei clienti (non hanno una pagina loro) e la
// chiusura rossa con Didi che chiede cosa serve. Niente nav né footer: la barra è HomeBar, i link legali stanno
// nella chiusura.
// La splash non serve: la stessa animazione gira nel logo dell'apertura
definePageMeta({ layout: 'screens', splash: false })

const { t } = useI18n()
const localePath = useLocalePath()
// Il modulo della chiusura: un foglio dal basso, con quello già scelto o
// scritto a Didi. Si carica alla prima apertura e poi resta, così
// chiudendosi finisce la sua animazione
const drawer = reactive({ mounted: false, open: false, type: '' as ProjectType | '', message: '' })
function openDrawer(type: ProjectType | '', message: string) {
  Object.assign(drawer, { mounted: true, open: true, type, message })
}

useSeoMeta({
  title: 'Didap',
  description: t('home.seo_description'),
})

// I prodotti a tutto schermo. `light`: il video è chiaro, la barra va
// in ink (anche da telefono, dove il video è verticale). L'unico invito
// porta alla scheda. Il marchio del prodotto (`<slug>-wordmark.svg`) sta
// sopra il video da telefono, se il video non lo forma da sé.
// `caption`, cosa sta sotto la didascalia: il velo (`veil`, di serie, con
// la sfumatura sotto la barra), un alone carta solo dietro il testo da
// desktop (`halo`, coi video chiari e fitti) o niente (`none`, coi fondi
// pieni); con `halo` e `none` niente sfumatura sotto la barra.
// `logo`, il marchio da telefono: sopra il video (`overlay`, di serie),
// sopra con un alone carta (`halo`, se il video gli passa dietro con molti
// segni) o già nel video (`video`)
type Featured = {
  key: string
  slug: string
  name: string
  light: boolean
  caption?: 'veil' | 'halo' | 'none'
  logo?: 'overlay' | 'halo' | 'video'
}
const featured: Featured[] = [
  { key: 'cityfix', slug: 'cityfix', name: 'CityFix', light: true, caption: 'halo', logo: 'halo' },
  { key: 'fanta_rainbow', slug: 'fanta-rainbow', name: 'Fanta Rainbow', light: false, logo: 'video' },
  { key: 'helllo', slug: 'helllo', name: 'Helllo', light: true, caption: 'none' },
  { key: 'cruciverba_lab', slug: 'cruciverba-lab', name: 'Cruciverba Lab', light: true, caption: 'none', logo: 'video' },
]

// Da desktop i video `hero`, gli stessi delle schede prodotto, col
// marchio dentro. Da telefono i video verticali della home
// (media/<slug>/home-mobile), coi bordi liberi per la barra e la
// nuvoletta di Didi: il marchio lo mette sopra il sito (ScreenHero),
// tranne dove il video lo forma da sé (`logo: 'video'`)
const hero = (slug: string) => ({
  src: `/covers/${slug}-hero.mp4`,
  poster: `/covers/${slug}-hero-poster.webp`,
  srcMobile: `/covers/${slug}-home-mobile.mp4`,
  posterMobile: `/covers/${slug}-home-mobile-poster.webp`,
})


// Due schermate prima della chiusura: la porta per tutti i prodotti, con
// i loro nomi, e il carosello dei loghi dei clienti, ognuno con quello
// che abbiamo fatto per lui (dalle loro schede)
const workCollection = useProjectCollection('work')
const clientsCollection = useProjectCollection('clients')
const { data: names } = await useAsyncData(
  () => `home-names-${workCollection.value}`,
  async () => {
    const [work, clients] = await Promise.all([
      queryCollection(workCollection.value).order('order', 'ASC').select('title').all(),
      queryCollection(clientsCollection.value)
        .order('order', 'ASC')
        .select('stem', 'title', 'role', 'did', 'summary', 'logo', 'url')
        .all(),
    ])
    return {
      work: work.map(p => p.title),
      clients: clients.map((c): MarqueeClient => ({
        slug: c.stem.split('/').pop()!,
        title: c.title,
        role: c.role,
        did: c.did,
        summary: c.summary,
        logo: c.logo,
        url: c.url,
      })),
    }
  },
  { watch: [workCollection] },
)

const root = ref<HTMLElement>()

// Le schermate, per l'indice a destra e il colore della barra
// `product`: le schermate dei prodotti, con il video (la barra ha una
// sfumatura sua, dello stesso tono) e la descrizione nella barra in basso
// su telefono. `dock`: lì c'è la barra in basso. `say`: titolo e frase
// della nuvoletta di Didi su telefono, senza link (i clienti)
type Say = { title: string, line: string }
type Screen = { id: string, label: string, light: boolean, product?: Featured, dock?: boolean, say?: Say }
const screens = computed<Screen[]>(() => [
  { id: 'top', label: 'Didap', light: true },
  ...featured.map((p, i) => ({ id: i === 0 ? HOME_SECTIONS.products : p.slug, label: p.name, light: p.light, product: p, dock: true })),
  // Tutti i prodotti sul verde (testo carta), poi i clienti sul giallo
  // (testo ink)
  { id: HOME_SECTIONS.projects, label: t('home.more_products'), light: false, dock: true },
  {
    id: HOME_SECTIONS.clients,
    label: t('home.more_clients'),
    light: true,
    dock: true,
    say: { title: t('home.clients_title'), line: t('home.clients_hint_touch') },
  },
  // Nella chiusura la chat con Didi è già a tutto schermo: niente barra
  { id: HOME_SECTIONS.contact, label: t('nav.contact'), light: false },
])

// La schermata in scena e, con mouse e trackpad, la corsa morbida da
// una all'altra (composables/useScreens)
const { active, motion } = useScreens(root)

// La barra in basso su telefono: Didi e "Hai un progetto?" dove la
// schermata la vuole, la nuvoletta con la descrizione sui prodotti
const dockShown = computed(() => !!screens.value[active.value]?.dock)
const dockProduct = computed(() => screens.value[active.value]?.product)
// Da telefono il cliente toccato nel carosello lo racconta Didi: il
// nome per titolo e quello che abbiamo fatto per lui (coi grassetti), al
// posto di quello che dice la schermata
const picked = ref<MarqueeClient>()
const pickedSay = computed<Say | undefined>(() => {
  const c = picked.value
  return c && { title: c.title, line: typeset(c.did ?? c.summary) }
})
const dockSay = computed<Say | undefined>(() => dockProduct.value
  ? { title: '', line: t(`home.products.${dockProduct.value.key}.desc`) }
  : pickedSay.value ?? screens.value[active.value]?.say)

// La sfumatura della barra, solo sui video e solo col velo sotto la
// didascalia. `surface` dice anche il colore del pulsante, `fade` solo se
// la sfumatura si vede
const surface = computed(() => {
  const s = screens.value[active.value]
  if (!s?.product) return undefined
  return s.light ? 'light' : 'dark'
})
const fade = computed(() => (screens.value[active.value]?.product?.caption ?? 'veil') === 'veil')

const [taglineStart, taglineEnd] = t('home.hero_tagline').split('\n')

// Didi annuisce mentre pensa, anche nella chat della chiusura da telefono
const { thinking: chatThinking } = useDidiChat()

// Da telefono Didi non sparisce fra la barra in basso e la chiusura:
// passa dall'una all'altra (FLIP). Arrivando alla chiusura, quello della
// barra si nasconde e quello della chiusura parte dal suo posto e
// scivola sotto la chat; tornando su, il contrario (HomeDock
// `arriveFrom`). Da desktop la barra non c'è e non succede niente; con
// meno movimento nemmeno
const closingDidi = ref<HTMLImageElement>()
const dock = ref<InstanceType<typeof HomeDock>>()

function slide(el: HTMLElement, from: DOMRect) {
  const to = el.getBoundingClientRect()
  return el.animate(
    [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
    { duration: 650, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  ).finished.catch(() => {})
}

// Il posto di Didi, se si vede: da desktop la barra è nascosta (largo 0)
const visibleRect = (el: Element | null | undefined) => {
  const r = el?.getBoundingClientRect()
  return r?.width ? r : null
}

watch(active, (now, before) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const contact = screens.value.length - 1
  const dockImg = document.querySelector<HTMLElement>('[data-dock-didi]')
  if (now === contact && screens.value[before]?.dock) {
    const from = visibleRect(dockImg)
    if (!dockImg || !from) return
    dockImg.style.visibility = 'hidden'
    nextTick(() => {
      if (closingDidi.value) slide(closingDidi.value, from).finally(() => dockImg.style.removeProperty('visibility'))
    })
  }
  else if (before === contact && screens.value[now]?.dock) {
    const closing = closingDidi.value
    const from = visibleRect(closing)
    if (!closing || !from || !dock.value) return
    closing.style.visibility = 'hidden'
    dock.value.arriveFrom(from).finally(() => closing.style.removeProperty('visibility'))
  }
}, { flush: 'pre' })
</script>

<template>
  <div
    ref="root"
    :class="{ motion }"
  >
    <HomeBar
      :shown="active > 0"
      :light="screens[active]?.light ?? true"
      :surface="surface"
      :fade="fade"
      :cta="active !== screens.length - 1"
    />

    <HomeDock
      ref="dock"
      :shown="dockShown"
      :title="dockSay?.title || undefined"
      :line="dockSay?.line"
      :to="dockProduct ? localePath(`/work/${dockProduct.slug}`) : undefined"
      :label="dockProduct ? `${t('home.featured_more')}: ${dockProduct.name}` : undefined"
      :name="dockProduct?.name"
      @form="openDrawer"
    />

    <ScreenRail
      :label="t('home.index')"
      :screens="screens"
      :active="active"
    />

    <!-- Apertura. Il video del logo (HomeLogo) si fonde con la carta
         (multiply) dentro il contesto di screen-inner, isolato
         dall'animazione d'uscita: per questo qui ha il fondo carta e
         taglia ai suoi bordi il fotogramma, vuoto ai lati -->
    <section
      id="top"
      data-screen
      class="screen bg-paper text-ink"
      :class="{ 'is-active': active === 0 }"
    >
      <div
        class="
          screen-inner page-x grid h-full grid-rows-[1fr_auto] overflow-clip
          bg-paper pt-24 pb-[max(28px,env(safe-area-inset-bottom))]
        "
      >
        <div class="
          grid place-items-center gap-[clamp(20px,3vw,40px)] self-center
        ">
          <HomeLogo
            class="w-[min(100%,78vw,1100px)]"
          />
          <p
            class="
              reveal text-center font-wide text-[clamp(1.75rem,1rem+3vw,3.5rem)]
              leading-none font-bold tracking-[-0.02em]
            "
            style="--i: 1"
          >
            {{ taglineStart }} <span class="text-red">{{ taglineEnd }}</span>
          </p>
        </div>
        <a
          :href="`#${HOME_SECTIONS.products}`"
          class="
            reveal grid justify-items-center gap-3.5 justify-self-center
            rounded-lg px-3 py-2 text-button
            focus-visible:outline-2 focus-visible:outline-offset-4
            focus-visible:outline-ink
          "
          style="--i: 3"
        >
          <span
            class="
              scroll-cue relative h-[42px] w-[26px] rounded-full border-[1.5px]
              border-current
              pointer-coarse:hidden
            "
            aria-hidden="true"
          />
          <!-- Col dito niente rotella: una freccia che scende -->
          <svg
            width="26"
            height="42"
            viewBox="0 0 26 42"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            class="
              scroll-arrow hidden
              pointer-coarse:block
            "
          ><path d="M13 6v28M5 26l8 8 8-8" /></svg>
          {{ t('home.scroll_cue') }}
        </a>
      </div>
    </section>

    <!-- I prodotti a tutto schermo -->
    <section
      v-for="(p, i) in featured"
      :id="screens[i + 1]!.id"
      :key="p.key"
      data-screen
      class="screen screen-dims bg-ink text-paper-light"
      :class="{ 'is-active': active === i + 1 }"
      :aria-labelledby="`${p.slug}-name`"
    >
      <ScreenHero
        :media="hero(p.slug)"
        :title="p.name"
        :text="t(`home.products.${p.key}.desc`)"
        :title-id="`${p.slug}-name`"
        :light="p.light"
        :backdrop="p.caption"
        :logo="p.logo === 'video' ? undefined : `/covers/${p.slug}-wordmark.svg`"
        :logo-halo="p.logo === 'halo'"
      >
        <DidapButton
          :to="localePath(`/work/${p.slug}`)"
          :paper="!p.light"
          :ink="p.light"
        >
          {{ t('home.featured_more') }}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
          ><path d="M2 7h10M7.5 2.5 12 7l-4.5 4.5" /></svg>
        </DidapButton>
      </ScreenHero>
    </section>

    <!-- Tutti i prodotti: la schermata intera porta alla pagina -->
    <section
      :id="HOME_SECTIONS.projects"
      data-screen
      class="screen"
      :class="{ 'is-active': active === featured.length + 1 }"
      :aria-label="t('home.more_products')"
    >
      <NuxtLink
        :to="localePath('/work')"
        class="
          screen-inner group flex h-full bg-green pt-[72px]
          pb-[max(28px,env(safe-area-inset-bottom))] text-paper-light
          transition-colors duration-500
          hover:bg-ink
          max-screens:pb-(--dock-space)
          md:pb-16
          lg:pt-[97px]
        "
      >
        <div class="page-x flex flex-col justify-end gap-[clamp(16px,3vh,32px)]">
        <svg
          width="40"
          height="40"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          stroke-width="1.2"
          aria-hidden="true"
          class="
            reveal transition-transform duration-300 ease-vintage
            group-hover:translate-x-1.5 group-hover:-translate-y-1.5
          "
        ><path d="M3 11 11 3M4.5 3H11v6.5" /></svg>
        <h2 class="
          reveal font-wide text-[clamp(2.75rem,1.4rem+6vw,9rem)] leading-[0.9]
          font-bold tracking-[-0.035em]
        ">
          {{ t('home.more_products') }}
        </h2>
        <ul
          class="reveal flex flex-wrap gap-x-6 gap-y-1 text-body opacity-80"
          style="--i: 1"
        >
          <li
            v-for="n in names?.work ?? []"
            :key="n"
          >
            {{ n }}
          </li>
        </ul>
        </div>
      </NuxtLink>
    </section>

    <!-- I clienti: stanno solo qui. Il carosello dei loghi in mezzo, il
         titolo in basso a sinistra con le misure delle schermate dei
         prodotti (ScreenHero), con sotto come si apre la dialog di un logo.
         Da telefono, come sui prodotti, titolo e riga li dice Didi nella
         nuvoletta in basso (`say`, col titolo): la griglia dei loghi le lascia posto. Su telefono lo spazio per la
         barra di Didi (HomeDock), se no ne coprirebbe il titolo -->
    <section
      :id="HOME_SECTIONS.clients"
      data-screen
      class="clients-screen screen bg-banana text-ink"
      :class="{ 'is-active': active === featured.length + 2 }"
      aria-labelledby="clienti-title"
    >
      <div
        class="
          screen-inner flex h-full flex-col gap-[clamp(16px,3vh,32px)] pt-[72px]
          pb-[max(clamp(28px,5vh,64px),env(safe-area-inset-bottom))]
          max-screens:pb-(--dock-space)
          lg:pt-[97px]
        "
      >
        <div
          class="
            reveal flex min-h-0 flex-1 flex-col justify-center
            max-screens:pb-[140px]
          "
          style="--i: 1"
        >
          <ClientsMarquee
            :clients="names?.clients ?? []"
            :active="active === featured.length + 2"
            @pick="picked = $event"
          />
        </div>
        <div
          class="
            clients-caption page-x grid gap-[18px]
            max-screens:sr-only
          "
        >
          <h2
            id="clienti-title"
            class="
              reveal font-wide text-[clamp(2.25rem,1.4rem+2.6vw,4rem)]
              leading-[0.92] font-bold tracking-[-0.03em]
            "
            style="--i: 2"
          >
            {{ t('home.clients_title') }}
          </h2>
          <p
            class="reveal text-[17px]/normal"
            style="--i: 3"
          >
            <span>
              <span class="pointer-coarse:hidden">{{ t('home.clients_hint') }}</span>
              <span class="
                hidden
                pointer-coarse:inline
              ">{{ t('home.clients_hint_touch') }}</span>
            </span>
          </p>
        </div>
        <!-- Quello che Didi dice nella nuvoletta da telefono, per gli
             screen reader (la nuvoletta non la leggono) -->
        <p
          class="sr-only"
          aria-live="polite"
        >
          {{ pickedSay && `${pickedSay.title}: ${stripBold(pickedSay.line)}` }}
        </p>
      </div>
    </section>

    <!-- Chiusura -->
    <section
      :id="HOME_SECTIONS.contact"
      data-screen
      class="screen bg-red text-paper-light"
      :class="{ 'is-active': active === screens.length - 1 }"
      aria-labelledby="contatti-title"
    >
      <div class="screen-inner page-x grid h-full content-center gap-10 py-24">
        <h2
          id="contatti-title"
          class="sr-only"
        >
          {{ t('home.outro_title') }}
        </h2>
        <!-- Didi chiede cosa serve; il modulo sale dal basso, già compilato.
             Da telefono la chat è quella della nuvoletta in basso
             (DidiChatPanel), sotto "Lavoriamo insieme": la conversazione è
             la stessa (useDidiChat) -->
        <DidiTalk
          class="
            reveal
            max-md:hidden
          "
          style="--i: 0"
          tone="red"
          direct
          :hello="t('chat.ask')"
          @form="openDrawer"
        />
        <div class="
          flex flex-col gap-6
          md:hidden
        ">
          <p
            class="
              reveal font-wide text-[clamp(2.5rem,11vw,3.25rem)] leading-[0.92]
              font-bold tracking-[-0.03em]
            "
            style="--i: 0"
            aria-hidden="true"
          >
            {{ t('nav.cta') }}
          </p>
          <div class="flex flex-col items-start gap-3">
            <!-- La nuvoletta crema con la coda, come in HomeDock: forma e
                 ombra su uno strato loro, la chat sopra -->
            <div
              class="bubble-reveal bubble-origin relative w-full text-ink"
              style="--i: 1"
            >
              <div
                class="
                  absolute inset-0 drop-shadow-[0_10px_22px_rgb(22_20_18/0.3)]
                "
                aria-hidden="true"
              >
                <div class="absolute inset-0 rounded-[38px] bg-paper-light" />
                <DidiTail />
              </div>
              <DidiChatPanel
                class="relative max-h-[52svh]"
                @form="openDrawer"
              />
            </div>
            <!-- Didi arriva qui dalla barra in basso (vedi closingDidi): fuori
                 dall'entrata del testo, se no viaggerebbe trasparente -->
            <img
              ref="closingDidi"
              src="/brand/didi-testa-sticker.svg"
              alt=""
              width="240"
              height="222"
              class="
                relative z-1 h-[62px] w-auto origin-bottom
                drop-shadow-[0_6px_14px_rgb(22_20_18/0.35)]
              "
              :class="chatThinking ? 'dock-speaking' : ''"
            >
          </div>
        </div>
        <ScreenLegal />
      </div>
    </section>

    <LazyContactDrawer
      v-if="drawer.mounted"
      v-model:open="drawer.open"
      :project-type="drawer.type"
      :message="drawer.message"
    />
  </div>
</template>

<style scoped>
/* L'invito a scorrere: la rotella del mouse che scende */
.scroll-cue::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 50%;
  width: 4px;
  height: 8px;
  margin-left: -2px;
  border-radius: 2px;
  background: var(--color-red);
  animation: wheel 1.8s var(--ease-vintage) infinite;
}

@keyframes wheel {
  0% { opacity: 0; transform: translateY(0); }
  20% { opacity: 1; }
  70% { opacity: 0; transform: translateY(14px); }
  100% { opacity: 0; }
}

/* Su touch la freccia scende piano, con lo stesso passo della rotella */
.scroll-arrow {
  animation: arrow 1.8s var(--ease-vintage) infinite;
}

@keyframes arrow {
  0%, 100% { transform: translateY(-3px); }
  50% { transform: translateY(3px); }
}

/* Titolo e riga dei clienti si fanno da parte mentre la dialog di un
   logo è aperta: ci passa sopra */
.clients-caption {
  transition: opacity 0.3s ease;
}

.clients-screen:has(.client-card) .clients-caption {
  opacity: 0.15;
}

@media (prefers-reduced-motion: reduce) {
  .scroll-cue::after,
  .scroll-arrow {
    animation: none;
    opacity: 1;
  }
}
</style>
