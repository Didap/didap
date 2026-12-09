<script setup lang="ts">
// Una voce degli elenchi della scheda prodotto (le funzioni, i punti
// dell'evento), sotto una linea ink. Su telefono è Mobile/Voce elenco
// del Figma: titolo Semibold 17/22, testo 15/22 pieno, 6 fra i due, 16
// sopra e 18 sotto. Da md titolo e testo si affiancano: le colonne le
// dà chi lo usa, via class (md:grid-cols-[...]). I testi arrivano già
// composti (typeset).
defineProps<{ name: string; desc: string }>()
</script>

<template>
  <li class="
    grid gap-1.5 border-t border-ink pt-4 pb-[18px]
    md:gap-6 md:py-5
  ">
    <span class="
      text-[17px]/[22px] font-semibold
      md:text-body
    ">{{ name }}</span>
    <span class="
      text-[15px]/[22px]
      md:pt-px md:text-base/normal md:opacity-70
    ">{{ desc }}</span>
  </li>
</template>
