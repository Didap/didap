<script setup lang="ts">
// Mobile/Burger del Figma: un tondo da 44 con due linee da 16x2, a 6 di
// distanza. Il tono "Su chiaro" (quello di base) è ink con le linee
// carta; `dark`, sopra i video scuri, carta con le linee ink. Aperto
// (`open`) le linee girano e fanno la ✕. Il resto (aria, clic) lo mette
// chi lo usa.
defineProps<{ open?: boolean; dark?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="
      flex size-11 shrink-0 items-center justify-center rounded-full
      transition-[background-color,scale] duration-300
      focus-visible:outline-2 focus-visible:outline-offset-2
      active:scale-95
    "
    :class="dark
      ? `
        bg-paper-light
        focus-visible:outline-paper-light
      `
      : `
        bg-ink
        focus-visible:outline-ink
      `"
  >
    <span
      class="relative block h-2.5 w-4"
      aria-hidden="true"
    >
      <span
        class="
          absolute left-0 h-0.5 w-4 rounded-full
          transition-[top,rotate,background-color] duration-300
        "
        :class="[dark ? 'bg-ink' : 'bg-paper-light', open ? 'top-1 rotate-45' : `
          top-px
        `]"
      />
      <span
        class="
          absolute left-0 h-0.5 w-4 rounded-full
          transition-[top,rotate,background-color] duration-300
        "
        :class="[dark ? 'bg-ink' : 'bg-paper-light', open ? 'top-1 -rotate-45' : `
          top-[7px]
        `]"
      />
    </span>
  </button>
</template>
