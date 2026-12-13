<script setup lang="ts">
import { computed, onDeactivated, ref, toRaw, watch } from 'vue';
import { addIcons, OhVueIcon } from 'oh-vue-icons';
import { FaChevronLeft, FaChevronRight, FaExpandAlt, FaPlay, FaTimes } from 'oh-vue-icons/icons';
import type { TournamentMedia, TournamentTimelineContent } from '../types';

addIcons(FaChevronLeft, FaChevronRight, FaExpandAlt, FaPlay, FaTimes);

const props = defineProps<{ content: TournamentTimelineContent; edit: boolean }>();
const emit = defineEmits<{
  (event: 'modified', template: string, content: TournamentTimelineContent): void;
}>();

const clone = (content: TournamentTimelineContent) => structuredClone(toRaw(content));
const draft = ref(clone(props.content));
const selected = ref(Math.max(0, draft.value.items.findIndex(item => item.featured)));
const edition = computed(() => draft.value.items[selected.value]);
const cover = computed(() => edition.value?.media[0]);
const viewer = ref<HTMLDialogElement>();
const mediaIndex = ref(-1);
const current = computed(() => edition.value?.media[mediaIndex.value]);
const isVideo = (media: TournamentMedia) => Boolean(media.video || media.youtube);

function openMedia(index: number) {
  mediaIndex.value = index;
  viewer.value?.showModal();
}

function step(direction: number) {
  const count = edition.value.media.length;
  mediaIndex.value = (mediaIndex.value + direction + count) % count;
}

function onViewerKey(event: KeyboardEvent) {
  // Leave the native player's seek controls intact.
  if (event.target instanceof HTMLVideoElement) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
}

onDeactivated(() => viewer.value?.close());

watch(() => props.content, content => {
  draft.value = clone(content);
  selected.value = Math.min(selected.value, Math.max(0, content.items.length - 1));
});

watch(() => props.edit, (editing, wasEditing) => {
  if (!editing && wasEditing && JSON.stringify(draft.value) !== JSON.stringify(props.content)) {
    emit('modified', 'TournamentTimeline', clone(draft.value));
  }
});

function addEdition() {
  draft.value.items.push({
    title: 'Nouvelle édition', period: '', game: '', description: '', stats: [], media: [],
  });
  selected.value = draft.value.items.length - 1;
}

function removeEdition() {
  draft.value.items.splice(selected.value, 1);
  selected.value = Math.max(0, selected.value - 1);
}

function featureEdition() {
  draft.value.items.forEach(item => { item.featured = item === edition.value; });
}
</script>

<template>
  <section class="timeline" aria-label="Éditions du tournoi">
    <p v-if="!edit" class="intro">{{ draft.intro }}</p>
    <textarea v-else v-model="draft.intro" aria-label="Introduction" rows="3" />

    <div class="editions" role="group" aria-label="Choisir une édition">
      <button v-for="(item, i) in draft.items" :key="i" :aria-pressed="i === selected" @click="selected = i">
        <span>{{ item.period }}</span>
        <strong>{{ item.title }}</strong>
      </button>
    </div>

    <div v-if="edit" class="editor">
      <button @click="addEdition">Ajouter une édition</button>
      <template v-if="edition">
        <button @click="removeEdition">Retirer cette édition</button>
        <button :disabled="edition.featured" @click="featureEdition">Afficher cette édition par défaut</button>
        <input v-model="edition.title" aria-label="Titre" placeholder="Titre" />
        <input v-model="edition.period" aria-label="Dates" placeholder="Dates" />
        <input v-model="edition.game" aria-label="Jeu et plateforme" placeholder="Jeu et plateforme" />
        <textarea v-model="edition.description" aria-label="Description" rows="4" />
        <div v-for="(_, i) in edition.stats" :key="i">
          <input v-model="edition.stats[i]" aria-label="Chiffre et libellé" placeholder="16 équipes" />
          <button @click="edition.stats.splice(i, 1)">Retirer ce chiffre</button>
        </div>
        <button @click="edition.stats.push('')">Ajouter un chiffre</button>
        <div v-for="(media, i) in edition.media" :key="i">
          <input v-model="media.title" aria-label="Légende" placeholder="Légende" />
          <input v-model="media.image" aria-label="Adresse de l’image" placeholder="Image ou miniature" />
          <input v-model="media.thumbnail" aria-label="Adresse de la miniature" placeholder="Miniature facultative" />
          <input v-model="media.video" aria-label="Adresse de la vidéo" placeholder="Vidéo MP4" />
          <input v-model="media.youtube" aria-label="Identifiant YouTube" placeholder="Identifiant YouTube" />
          <button v-if="i" @click="edition.media.unshift(...edition.media.splice(i, 1))">Mettre en couverture</button>
          <button @click="edition.media.splice(i, 1)">Retirer ce média</button>
        </div>
        <button @click="edition.media.push({ image: '', title: '' })">Ajouter un média</button>
      </template>
    </div>

    <article v-else-if="edition" class="stage">
      <div class="summary" aria-live="polite">
        <span class="game">{{ edition.game }}</span>
        <h2>{{ edition.title }}</h2>
        <strong class="period">{{ edition.period }}</strong>
        <p>{{ edition.description }}</p>
        <ul v-if="edition.stats.length">
          <li v-for="(stat, i) in edition.stats" :key="i">
            <strong>{{ stat.split(' ')[0] }}</strong> {{ stat.split(' ').slice(1).join(' ') }}
          </li>
        </ul>
      </div>
      <button v-if="cover" class="cover" @click="openMedia(0)">
        <img :src="cover.image" alt="" />
        <span>
          <OhVueIcon :name="isVideo(cover) ? 'fa-play' : 'fa-expand-alt'" />
          {{ cover.title }}
        </span>
      </button>
      <div v-if="edition.media.length > 1" class="strip" :class="{ captioned: edition.media.length <= 4 }"
        role="group" aria-label="Autres images et vidéos">
        <button v-for="(media, i) in edition.media.slice(1)" :key="media.image"
          :title="media.title" :aria-label="(isVideo(media) ? 'Lire la vidéo ' : 'Agrandir l’image ') + media.title"
          @click="openMedia(i + 1)">
          <img :src="media.thumbnail || media.image" :class="{ preview: media.thumbnail }" alt="" loading="lazy" />
          <OhVueIcon v-if="isVideo(media)" name="fa-play" />
          <span v-if="edition.media.length <= 4">{{ media.title }}</span>
        </button>
      </div>
    </article>

    <dialog ref="viewer" :aria-label="current?.title" @close="mediaIndex = -1"
      @click.self="viewer?.close()" @keydown="onViewerKey">
      <div class="toolbar">
        <span>{{ edition?.title }} · {{ mediaIndex + 1 }} / {{ edition?.media.length }}</span>
        <button aria-label="Fermer" autofocus @click="viewer?.close()"><OhVueIcon name="fa-times" /></button>
      </div>
      <template v-if="current">
        <div class="screen" :key="mediaIndex">
          <video v-if="current.video" :src="current.video" :poster="current.image" :aria-label="current.title"
            playsinline controls autoplay />
          <iframe v-else-if="current.youtube" :title="current.title" allow="autoplay; fullscreen; picture-in-picture"
            :src="'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(current.youtube) + '?autoplay=1&rel=0'" />
          <img v-else :src="current.image" :alt="current.title" />
        </div>
        <div class="toolbar">
          <button v-if="edition.media.length > 1" aria-label="Média précédent" @click="step(-1)">
            <OhVueIcon name="fa-chevron-left" />
          </button>
          <span aria-live="polite">{{ current.title }}
            <a v-if="current.youtube" :href="'https://www.youtube.com/watch?v=' + encodeURIComponent(current.youtube)"
              target="_blank" rel="noopener">Voir sur YouTube ↗</a>
            <a v-else-if="!current.video" :href="current.image" target="_blank" rel="noopener">Ouvrir en pleine résolution ↗</a>
          </span>
          <button v-if="edition.media.length > 1" aria-label="Média suivant" @click="step(1)">
            <OhVueIcon name="fa-chevron-right" />
          </button>
        </div>
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.timeline {
  --mint: var(--gre-lt-2);
  width: min(100%, 1240px);
  padding-inline: clamp(0px, 2vw, 24px);
  line-height: 1.5;
}
.intro { max-width: 860px; margin: auto; font-size: 1.1rem; text-wrap: balance; }
button {
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
strong, .game, h2, .cover span, .toolbar { font-family: NeuePlak-Bold, sans-serif; }
.editions {
  display: flex;
  flex-wrap: wrap;
  row-gap: .85rem;
  margin: 1.5rem auto;
}
.editions button { display: grid; grid-template-rows: 1fr auto; flex: 1 1 20%; text-wrap: balance; }
.editions span { align-self: end; font-size: .92rem; padding: 0 .25rem .75rem; }
.editions strong {
  display: block;
  position: relative;
  padding: .8rem 0 .45rem;
  font-size: 1.06rem;
  border-top: 2px solid var(--br2-lt-4);
}
.editions strong::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 50%;
  transform: translate(-50%, -50%);
  width: .68rem;
  height: .68rem;
  border: 3px solid var(--page-bg);
  background: var(--page-title);
  border-radius: 50%;
}
.editions button:hover, .editions [aria-pressed=true] { color: var(--cta-bg); }
.editions [aria-pressed=true] strong { border-color: currentColor; }
.editions button:hover strong::before, .editions [aria-pressed=true] strong::before {
  box-shadow: 0 0 0 2px currentColor;
  background: currentColor;
}
.stage {
  --gap: clamp(1.25rem, 3vw, 2.5rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.18fr);
  align-items: center;
  gap: var(--gap);
  padding: var(--gap);
  border-radius: 1rem;
  background: linear-gradient(120deg, var(--br2-dk-5), var(--br1-dk-5) 65%, #103c47);
  color: var(--white);
  text-align: left;
}
.summary:only-child, .strip { grid-column: 1 / -1; }
.game {
  display: inline-block;
  color: var(--mint);
  text-transform: uppercase;
  letter-spacing: .12em;
  font-size: .85rem;
}
.game::before {
  content: '';
  display: inline-block;
  width: .8rem;
  height: .85rem;
  margin-right: .55rem;
  transform: skew(-20deg);
  border-inline: .28rem solid;
  box-sizing: border-box;
  vertical-align: middle;
}
.timeline .stage h2 {
  padding: .45rem 0 .3rem;
  text-wrap: balance;
  color: inherit;
  font-size: clamp(2rem, 4vw, 3.4rem);
  line-height: 1.08;
}
.period { font-size: 1.12rem; }
.summary p { margin: 1.15rem 0; font-size: 1.06rem; color: var(--br2-lt-2); }
.summary ul {
  display: flex;
  gap: 1rem;
  list-style: none;
  border-top: 1px solid #ffffff36;
  padding-top: 1rem;
}
.summary li { flex: 1; line-height: 1.25; text-wrap: balance; }
.summary li strong { display: block; color: var(--mint); font-size: 1.75rem; }
.cover, .strip button {
  position: relative;
  border-radius: .6rem;
  overflow: hidden;
  background: #070f1c;
  box-shadow: 0 0 0 1px #ffffff36;
}
.cover:hover, .strip button:hover { box-shadow: 0 0 0 2px var(--mint); }
.cover img, .strip img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: contain; }
.cover img { aspect-ratio: auto 16 / 9; max-height: 25rem; }
.cover span {
  display: flex;
  gap: .85rem;
  align-items: center;
  padding: .85rem 1rem;
  text-align: left;
}
.cover svg, .strip svg {
  background: var(--mint);
  color: var(--br2-dk-5);
  border-radius: 50%;
  width: 2rem;
  height: 2rem;
  padding: .55rem;
  flex: none;
}
.strip { display: flex; flex-wrap: wrap; gap: .7rem; }
.strip button { flex: 1 1 8.5%; max-width: 12rem; }
.strip img { object-fit: cover; }
.strip:not(.captioned) img.preview { aspect-ratio: 1; object-fit: contain; }
.strip.captioned button {
  display: flex;
  align-items: center;
  gap: .85rem;
  flex: 1;
  max-width: none;
  text-align: left;
  padding-right: .75rem;
}
.captioned img { width: 36%; height: 6rem; object-fit: contain; background: #020609; }
.captioned span { font-size: .95rem; line-height: 1.3; }
.strip svg {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 1.6rem;
  height: 1.6rem;
  padding: .45rem;
  background: #071321df;
  color: white;
}
.captioned svg { right: 64%; }
dialog {
  margin: auto;
  width: min(1100px, 96vw);
  max-width: 96vw;
  max-height: 96dvh;
  border: none;
  border-radius: .75rem;
  color: var(--white);
  background: var(--br2-dk-5);
}
dialog::backdrop { background: #020912e8; }
:global(body:has(.timeline dialog[open])) { overflow: hidden; }
.screen { background: #020609; }
.screen > * {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 72dvh;
  border: none;
  object-fit: contain;
}
.screen img { height: 72dvh; }
.toolbar {
  display: flex;
  align-items: center;
  padding: .5rem .85rem;
  gap: .5rem;
}
.toolbar span { flex: 1; }
.toolbar:first-child { text-align: left; }
.toolbar a { display: block; color: var(--mint); }
.toolbar button {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--br1-dk-3);
}
.toolbar button:hover { color: var(--mint); }
.editor, .editor > div { display: flex; flex-wrap: wrap; gap: .6rem; }
.editor > div, textarea { width: 100%; }
.editor input, textarea, .editor button {
  font: inherit;
  padding: .6rem;
  border: 1px solid var(--page-title);
  border-radius: .35rem;
  flex: auto;
  min-width: 0;
}
.editor button { background: var(--card-bg); color: var(--card-text); }
.editor button:disabled { opacity: .6; }
@media (max-width: 1080px) {
  .editions button { flex-basis: 33.33%; }
  .strip button { flex-basis: 16%; max-width: 22%; }
}
@media (min-width: 581px) and (max-width: 1080px) {
  .strip:has(> :nth-child(6):last-child) button { flex-basis: 30%; max-width: none; }
}
@media (max-width: 850px) {
  .stage { grid-template-columns: minmax(0, 1fr); }
  .timeline { max-width: 680px; padding-inline: 0; }
  .strip.captioned { flex-direction: column; }
  .captioned img { height: 4.5rem; }
}
@media (max-width: 580px) {
  .intro { font-size: 1rem; text-align: left; text-wrap: pretty; }
  .editions { margin: 1.4rem 0 1rem; gap: .4rem; }
  .editions button {
    flex-basis: 46%;
    background: var(--card-bg-alt);
    border-radius: .4rem;
    padding: .55rem .2rem;
    grid-template-rows: auto 1fr;
  }
  .editions button[aria-pressed=true], .editions button:hover { background: var(--br2-dk-5); color: var(--mint); }
  .editions strong { border: none; font-size: .92rem; }
  .editions span { font-size: .8rem; }
  .editions strong, .editions span { padding: 0; }
  .editions strong::before { display: none; }
  .stage { --gap: 1rem; }
  .summary p { font-size: 1rem; }
  .summary ul { gap: .5rem; font-size: .9rem; }
  .strip { gap: .45rem; }
  .strip button { flex-basis: 40%; max-width: 49%; }
  .toolbar { padding: .4rem; font-size: .9rem; }
  .cover span { font-size: .92rem; padding: .6rem; }
}
</style>
