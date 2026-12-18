<script lang="ts">
import { addIcons } from 'oh-vue-icons';
import { BiSpeedometer2, FaGraduationCap, RiGiftLine, RiMoneyEuroCircleLine } from 'oh-vue-icons/icons';

addIcons(BiSpeedometer2, FaGraduationCap, RiGiftLine, RiMoneyEuroCircleLine);

export const languageIcons: Record<string, string> = { Français: 'FR', Anglais: 'EN' };
export const offerIcons: Record<string, string> = {
  'Gratuit': 'ri-gift-line',
  'Gratuit avec limites': 'bi-speedometer2',
  'Payant': 'ri-money-euro-circle-line',
};
</script>

<script setup lang="ts">
defineProps<{ icon: number | string; label: string; legend?: boolean }>();
</script>

<template>
  <span class="indicator">
    <span v-if="typeof icon === 'number'" class="age" aria-hidden="true">{{ icon }}+</span>
    <span v-else-if="icon === 'FR' || icon === 'EN'" class="bubble" aria-hidden="true">{{ icon }}</span>
    <v-icon v-else :name="icon" scale="1.5" aria-hidden="true" />
    <span :class="{ 'visually-hidden': !legend }">{{ label }}</span>
  </span>
</template>

<style scoped>
.indicator {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: .55rem;
  color: var(--page-meta);
}
.indicator > svg { width: 1.65rem; height: 1.65rem; }
.age, .bubble {
  display: inline-grid;
  place-items: center;
  font: .9rem/1 var(--bold);
  padding-bottom: .12rem;
}
.age {
  width: 2.15rem;
  height: 2.15rem;
  border: .125rem solid;
  border-radius: 50%;
}
.bubble {
  position: relative;
  width: 2.15rem;
  height: 1.5rem;
  margin-bottom: .25rem;
  border-radius: .4rem;
  background: var(--page-meta);
  color: var(--page-bg);
}
.bubble::after {
  content: '';
  position: absolute;
  left: .4rem;
  top: calc(100% - 1px);
  border-top: .38rem solid var(--page-meta);
  border-right: .48rem solid transparent;
}
@media (forced-colors: active) {
  .bubble { border: 2px solid; }
}
</style>
