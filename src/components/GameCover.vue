<script setup lang="ts">
import { onDeactivated, ref } from 'vue';
import { addIcons } from 'oh-vue-icons';
import { FaExpandAlt } from 'oh-vue-icons/icons';

addIcons(FaExpandAlt);

defineProps<{
  title: string;
  banner: string;
  logo?: string;
  cover?: string;
  lazy: boolean;
}>();

const viewer = ref<HTMLDialogElement>();
onDeactivated(() => viewer.value?.close());
</script>

<template>
  <div class="banner">
    <img class="art" :src="banner" alt="" :loading="lazy ? 'lazy' : 'eager'" />
    <img v-if="logo" class="logo" :src="logo" alt="" :loading="lazy ? 'lazy' : 'eager'" />
    <button v-if="cover" type="button" class="open" aria-haspopup="dialog"
      :aria-label="`Voir la jaquette – ${title}`" @click="viewer?.showModal()">
      <span><v-icon name="fa-expand-alt" aria-hidden="true" /> Voir la jaquette</span>
    </button>
  </div>
  <dialog v-if="cover" ref="viewer" :aria-label="`Jaquette – ${title}`" @click.self="viewer?.close()">
    <img :src="cover" :alt="title" width="600" height="900" loading="lazy" />
    <button type="button" autofocus @click="viewer?.close()">
      <v-icon name="fa-times" aria-hidden="true" /> Fermer
    </button>
  </dialog>
</template>

<style scoped>
.banner {
  position: relative;
  aspect-ratio: 13 / 5;
  background: #071321;
}

.art {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  mask-image: linear-gradient(90deg, #0005, #0008 33%, black 65%);
}

.logo {
  position: absolute;
  left: 5%;
  top: 18%;
  width: 39%;
  height: 64%;
  object-fit: contain;
  filter: drop-shadow(0 2px 5px #0009);
}

button {
  border: 0;
  color: white;
  cursor: pointer;
}

.open {
  position: absolute;
  inset: 0;
  background: transparent;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: .75rem;
}

.open span, dialog button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  background: #071321df;
  border-radius: .5rem;
  padding: .5rem .75rem;
  font: .85rem 'NeuePlak-Bold', sans-serif;
}

.open:hover span, .open:focus-visible span, dialog button:hover {
  background: #071321;
  color: var(--mint);
}

.open:focus-visible {
  outline: 3px solid white;
  outline-offset: -5px;
}

dialog {
  margin: auto;
  width: min(600px, 90vw, calc((90dvh - 44px) * 2 / 3));
  max-width: 90vw;
  max-height: 92dvh;
  border: 0;
  border-radius: .75rem;
  background: #071321;
}

dialog::backdrop { background: #020912e8; }
:global(body:has(.games-theme dialog[open])) { overflow: hidden; }

dialog button {
  width: 100%;
  height: 44px;
  outline-offset: -4px;
}

dialog img {
  display: block;
  width: 100%;
  height: auto;
}
</style>
