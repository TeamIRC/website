<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useEventListener, useFullscreen, useLocalStorage } from '@vueuse/core';
import { addIcons } from 'oh-vue-icons';
import { RiArrowLeftLine, RiCloseLine, RiFullscreenLine, RiFullscreenExitLine } from 'oh-vue-icons/icons';

addIcons(RiArrowLeftLine, RiCloseLine, RiFullscreenLine, RiFullscreenExitLine);

const props = defineProps<{
  game: { id: string; title: string };
  volume: number;
  passcode?: string;
}>();
const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'volume', value: number): void;
}>();

const dialog = ref<HTMLDialogElement>();
const player = ref<HTMLElement>();
const frame = ref<HTMLIFrameElement>();
const loaded = ref(false);
const { isSupported, isFullscreen, toggle } = useFullscreen(player);
const locked = ref(!!props.passcode);
const answer = ref('');
const incorrect = ref(false);
const progress = useLocalStorage('cicada_progress', 0);

// Capture the initial settings once. A change during play must never reload the game.
const cicada = props.game.id === 'cicada';
const settings = cicada ? 'progress=' + progress.value : 'volume=' + props.volume;
const src = `/contents/cyber/${props.game.id}/index.html?${settings}`;

function unlock() {
  incorrect.value = answer.value.trim().toLowerCase() !== props.passcode;
  if (!incorrect.value) locked.value = false;
}

function leave() {
  if (cicada || !loaded.value) emit('close');
  // Sandboxed games have an opaque origin. Only send the exit request.
  else frame.value?.contentWindow?.postMessage('cyvi:leave', '*');
}

useEventListener('message', ({ source, data }: MessageEvent) => {
  if (!frame.value || source !== frame.value.contentWindow) return;
  if (data?.type === 'cyvi:exit') emit('close');
  if (!Number.isInteger(data?.value) || data.value < 0) return;
  if (cicada && data.type === 'cyvi:progress' && data.value <= 10) progress.value = data.value;
  if (!cicada && data.type === 'cyvi:volume' && data.value <= 100) emit('volume', data.value);
});

onMounted(() => dialog.value?.showModal());
onBeforeUnmount(() => dialog.value?.close());
</script>

<template>
  <dialog ref="dialog" :class="{ locked }" :aria-label="game.title" @cancel.prevent="leave"
    @click.self="locked && leave()">
    <form v-if="locked" @submit.prevent="unlock">
      <button class="close" type="button" aria-label="Fermer" @click="leave">
        <v-icon name="ri-close-line" scale="1.5" aria-hidden="true" />
      </button>
      <v-icon name="ri-lock-2-line" scale="2.3" aria-hidden="true" />
      <h2>{{ game.title }}</h2>
      <p>Trouve le code pour ouvrir la mission secrète.</p>
      <p class="hint">Indice <code>#f97316</code></p>
      <label for="cyvi-code">Code d’accès</label>
      <input id="cyvi-code" v-model="answer" type="text" autocomplete="off" spellcheck="false"
        autofocus required :aria-invalid="incorrect" aria-describedby="code-feedback" />
      <p id="code-feedback" role="status">{{ incorrect ? 'Essaie encore. Observe la couleur des lettres dans les titres.' : '' }}</p>
      <button class="submit" type="submit">Valider</button>
    </form>

    <div v-else ref="player" class="player">
      <div class="bar">
        <button type="button" aria-label="Retour aux missions" @click="leave">
          <v-icon name="ri-arrow-left-line" scale="1.2" aria-hidden="true" /> Missions
        </button>
        <strong>{{ game.title }}</strong>
        <button v-if="isSupported" type="button" :aria-label="isFullscreen ? 'Quitter le plein écran' : 'Plein écran'"
          :title="isFullscreen ? 'Quitter le plein écran' : 'Plein écran'" @click="toggle()">
          <v-icon :name="isFullscreen ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'" scale="1.25" aria-hidden="true" />
        </button>
      </div>
      <iframe ref="frame" :src="src" :title="game.title" @load="loaded = true" allow="autoplay"
        sandbox="allow-scripts allow-forms allow-modals"></iframe>
    </div>
  </dialog>
</template>

<style scoped>
:global(body:has(.cyber-guide dialog[open])) { overflow: hidden; }
dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  background: #080f1c;
  color: var(--white);
  border: none;
}
dialog::backdrop { background: rgb(3 14 29 / 80%); }
.player { display: flex; flex-direction: column; width: 100%; height: 100%; }
.bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: env(safe-area-inset-top) .5rem 0;
  font: 1rem/1.2 var(--bold);
  background: var(--br2-dk-5);
  border-bottom: 1px solid var(--br2-dk-2);
}
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  min-height: 2.85rem;
  min-width: 2.85rem;
  padding-inline: .5rem;
  background: transparent;
  color: inherit;
  border: 0;
  cursor: pointer;
  font: inherit;
}
.bar button { justify-self: start; color: var(--gre-lt-3); }
.bar button:last-child { justify-self: end; }
.bar button:hover, .close:hover { color: var(--cya-lt-2); }
iframe { border: 0; width: 100%; flex: 1; min-height: 0; }
.locked {
  width: min(27rem, 92%);
  height: fit-content;
  max-height: 95%;
  margin: auto;
  border-radius: 1.5rem;
  text-align: center;
}
form { padding: 2.25rem 7%; }
.close { position: absolute; top: .45rem; right: .45rem; }
form > svg, code { color: var(--clue); }
h2 { font: 2.25rem/1.2 var(--bold); margin: .25rem 0 .75rem; }
.hint { margin-bottom: 1.5rem; }
code { margin-left: .4rem; font-weight: bold; }
label { display: block; font-family: var(--bold); text-align: left; }
input {
  width: 100%;
  padding: .8rem;
  margin: .5rem 0;
  background: var(--br2-dk-5);
  color: white;
  border: 1px solid var(--br2-lt-4);
  border-radius: .6rem;
}
#code-feedback { font-size: .95rem; color: var(--red-lt-2); }
.submit {
  width: 100%;
  margin-top: 1rem;
  background: var(--gre-lt-3);
  color: var(--br2-dk-5);
  border-radius: 2rem;
  font-family: var(--bold);
}
@media (max-width: 30rem) {
  .bar { grid-template-columns: auto 1fr auto; font-size: .91rem; gap: .4rem; text-align: center; }
}
</style>
