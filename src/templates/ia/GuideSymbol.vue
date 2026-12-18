<script setup lang="ts">
import { useId } from 'vue';

defineProps<{ name: 'comprendre' | 'ethique' | 'outils' | 'conseils' | 'quiz' }>();
const id = useId();
const enamel = 'url(#' + id + '-blue)';
const feather = 'url(#' + id + '-cyan)';
</script>

<template>
  <svg class="symbol" viewBox="0 0 112 92" fill="none" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="id + '-blue'" x1=".2" y1="0" x2=".62" y2="1">
        <stop stop-color="var(--br3-lt-5)" />
        <stop offset="1" stop-color="var(--br2-dk-3)" />
      </linearGradient>
      <linearGradient :id="id + '-cyan'" x1="0" x2=".95" y1=".1" y2=".8">
        <stop stop-color="var(--br3-lt-5)" />
        <stop offset=".6" stop-color="var(--cya-lt-2)" />
        <stop offset="1" stop-color="var(--cya-lt-1)" />
      </linearGradient>
    </defs>
    <g class="wing" stroke="var(--br2-dk-3)" stroke-width="1.7">
      <path :fill="feather" d="M56 35 4 5Q3 25 14 29L51 43Z" />
      <path fill="var(--white)" d="M52 44 6 33Q10 51 24 51L54 50Z" />
      <path :fill="feather" d="M53 51 18 55Q28 72 56 59Z" />
    </g>
    <g :fill="enamel" stroke="var(--br2-dk-4)" stroke-width="3">
      <template v-if="name === 'comprendre'">
        <path stroke-width="5" d="M53 22V12m15 10V12m15 10V12M53 72v10m15-10v10m15-10v10M42 32H33m9 15H33m9 15H33M94 32h9m-9 15h9m-9 15h9" />
        <rect x="41" y="20" width="54" height="54" rx="12" />
        <rect x="47" y="26" width="42" height="42" rx="8" stroke="var(--cya-lt-2)" stroke-width="2" />
        <path d="M58 37v20m8 0 7-20 7 20m-11-6h8" stroke="var(--white)" stroke-width="4.5" />
      </template>
      <template v-else-if="name === 'ethique'">
        <path d="M67 10Q79 19 96 21V42Q96 66 67 82Q38 66 38 42V21Q55 19 67 10Z" />
        <path d="M67 18Q77 25 89 27V42Q89 61 67 74Q45 61 45 42V27Q57 25 67 18Z" stroke="var(--cya-lt-2)" stroke-width="2" />
        <path d="m54 45 9 9 17-20" stroke="var(--white)" stroke-width="6" />
      </template>
      <template v-else-if="name === 'outils'">
        <rect x="53" y="16" width="28" height="24" rx="7" :fill="feather" />
        <rect x="35" y="29" width="64" height="47" rx="8" />
        <path d="M34 46V36Q34 28 43 28H91Q100 28 100 36V46Q69 57 34 46Z" :fill="feather" />
        <rect x="60" y="44" width="14" height="14" rx="3" fill="var(--white)" />
        <path d="M46 66H87" stroke="var(--br3-lt-3)" />
      </template>
      <template v-else-if="name === 'conseils'">
        <path d="M54 62C54 53 41 52 41 33A26 26 0 0 1 93 33C93 52 80 53 80 62Z" :fill="feather" />
        <path d="M67 63V42L57 32M67 42 77 32" />
        <path d="M55 61H79V72Q79 82 67 82T55 72Z" />
        <path d="M56 69H78M50 32Q52 21 62 17" stroke="var(--white)" stroke-width="4" />
      </template>
      <template v-else>
        <path d="M47 24H30Q30 49 53 49M88 24H105Q105 49 82 49" stroke-width="5" :fill="feather" />
        <path d="M62 50H74V71H62Z" />
        <path d="M45 15H91Q91 57 68 57T45 15Z" />
        <path :fill="feather" d="M48 78Q48 68 55 68H81Q88 68 88 78Z" />
        <path d="m57 34 8 8 13-16" stroke="var(--white)" stroke-width="5" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.symbol { display: block; overflow: visible; filter: drop-shadow(0 4px 5px var(--shadow-soft)); }
.wing { transform-origin: 50px 47px; }
a:is(:hover, :focus-visible) .wing { animation: flutter .65s ease-in-out; }
@keyframes flutter {
  25%, 75% { transform: rotate(12deg); }
  50% { transform: rotate(-8deg); }
}
</style>
