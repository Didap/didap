<script setup lang="ts">
import DidapButton from '~/components/DidapButton.vue'

// Il menu del burger su telefono, sotto la barra: le schermate della
// home e "Lavoriamo insieme". Lo usano la nav delle pagine (AppHeader) e
// la barra della home (HomeBar). Toccare un link lo chiude (`close`),
// anche quando la pagina non cambia (un'ancora della home, il modulo di
// contatto).
const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const links = useHomeSections()
const ctaPath = useCtaPath()

function onClick(e: MouseEvent) {
  if ((e.target as Element).closest('a')) emit('close')
}
</script>

<template>
  <nav
    class="page-x flex flex-col gap-5 py-8"
    @click="onClick"
  >
    <NuxtLink
      v-for="l in links"
      :key="l.id"
      :to="l.to"
      aria-current="false"
      class="text-title"
    >
      {{ l.label }}
    </NuxtLink>
    <div class="flex items-center gap-6 pt-4">
      <DidapButton :to="ctaPath">
        {{ t('nav.cta') }}
      </DidapButton>
    </div>
  </nav>
</template>
