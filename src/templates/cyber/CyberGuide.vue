<script setup lang="ts">
import { computed, onActivated, onMounted, ref, toRaw, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useLocalStorage, usePreferredReducedMotion } from '@vueuse/core';
import { addIcons } from 'oh-vue-icons';
import {
  RiArrowDownLine, RiArrowRightLine, RiGamepadLine, RiLock2Line, RiShieldCheckLine, RiTimeLine,
} from 'oh-vue-icons/icons';
import type guide from '../../pages/ressources/cyber.json';
import CyviHero from './CyviHero.vue';
import GameVolume from './GameVolume.vue';
import GamePlayer from './GamePlayer.vue';

addIcons(RiArrowDownLine, RiArrowRightLine, RiGamepadLine, RiLock2Line, RiShieldCheckLine, RiTimeLine);

type Content = typeof guide.content;
const props = defineProps<{ content: Content; edit: boolean }>();
const emit = defineEmits<{ (event: 'modified', template: string, value: Content): void }>();
const draft = ref(structuredClone(toRaw(props.content)));
watch(() => props.edit, editing => {
  if (!editing && JSON.stringify(props.content) !== JSON.stringify(draft.value)) {
    emit('modified', 'CyberGuide', structuredClone(toRaw(draft.value)));
  }
});

const route = useRoute();
const router = useRouter();
const path = route.path;
const reduced = usePreferredReducedMotion();
const volume = useLocalStorage('cybervigilance_volume', 80);
const missions = ref<HTMLElement>();
type Game = Content['missions'][number] | Content['secret'];
const games = computed<Game[]>(() => [...draft.value.missions, draft.value.secret]);
const activeGame = computed(() => route.path === path && games.value.find(game => '#' + game.id === route.hash));
// The four highlighted initials form the clue, even if an editor renames a game.
const passcode = computed(() => draft.value.missions.map(game => game.title.trim().charAt(0)).join('').toLowerCase());

function gameLink(id: string) {
  return { hash: '#' + id, query: route.query, state: { fromMissions: true } };
}

function closeGame() {
  if (history.state?.fromMissions) router.back();
  else router.replace({ hash: '#missions', query: route.query }).then(() => showMissions());
}

function showMissions(animate = false) {
  missions.value?.focus({ preventScroll: true });
  missions.value?.scrollIntoView({ behavior: animate && reduced.value !== 'reduce' ? 'smooth' : 'auto' });
}

function enter() {
  if (route.hash === '#missions') showMissions();
  else window.scrollTo(0, 0);
}
onMounted(enter);
onActivated(enter);
watch(() => route.hash, (hash, previous) => {
  if (route.path !== path) return;
  if (hash === '#missions' && !games.value.some(game => previous === '#' + game.id)) showMissions(true);
  if (!hash && previous === '#missions') window.scrollTo(0, 0);
}, { flush: 'post' });
</script>

<template>
  <main class="cyber-guide">
    <div v-if="edit" class="editor">
      <h1 tabindex="-1">Modifier la page Cyber-vigilance</h1>
      <details open>
        <summary>Introduction</summary>
        <label>Titre <input v-model="draft.title" /></label>
        <label>Partie en couleur <input v-model="draft.accent" /></label>
        <label>Introduction <textarea v-model="draft.intro" /></label>
      </details>
      <details v-for="game of games" :key="game.id">
        <summary>{{ game.title }}</summary>
        <label>Nom du jeu <input v-model="game.title" /></label>
        <template v-if="'audience' in game">
          <label>Public <input v-model="game.audience" /></label>
          <label>Durée <input v-model="game.duration" /></label>
        </template>
        <label>Description <textarea v-model="game.description" /></label>
      </details>
    </div>

    <template v-else>
      <header>
        <div class="welcome">
          <div class="eyebrow">
            <v-icon name="ri-shield-check-line" scale="1.4" aria-hidden="true" />
            CyVi · 5 jeux interactifs
          </div>
          <h1 tabindex="-1">{{ draft.title }}<span>{{ draft.accent }}
            <svg viewBox="0 0 360 28" aria-hidden="true">
              <path d="M2 23C70 3 271 -10 357 15Q360 18 347 17C262 6 120 11 7 27Q-3 28 2 23Z" />
            </svg>
          </span></h1>
          <p>{{ draft.intro }}</p>
          <div class="actions">
            <router-link class="start" :to="{ hash: '#missions', query: route.query }" aria-current-value="false"
              @click="route.hash === '#missions' && showMissions(true)">
              <v-icon name="ri-gamepad-line" scale="1.4" aria-hidden="true" />
              Choisir ma mission
              <v-icon name="ri-arrow-down-line" aria-hidden="true" />
            </router-link>
            <GameVolume v-model="volume" />
          </div>
        </div>
        <CyviHero />
      </header>

      <nav id="missions" ref="missions" tabindex="-1" aria-label="Les cinq missions de CyVi">
        <router-link v-for="game of draft.missions" :key="game.id" :to="gameLink(game.id)"
          class="mission" :class="game.id" aria-current-value="false" aria-haspopup="dialog">
          <div class="art">
            <img :src="'/contents/cyber/assets/' + game.image" alt="" />
            <span class="audience">{{ game.audience }}</span>
          </div>
          <div class="copy">
            <h2>{{ game.title }}</h2>
            <p>{{ game.description }}</p>
            <div class="play">
              <span>Jouer <v-icon name="ri-arrow-right-line" aria-hidden="true" /></span>
              <span class="duration"><v-icon name="ri-time-line" aria-hidden="true" />{{ game.duration }}</span>
            </div>
          </div>
        </router-link>

        <router-link class="mission secret" :to="gameLink(draft.secret.id)" aria-current-value="false" aria-haspopup="dialog">
          <img src="/contents/cyber/assets/cicada.webp" alt="" loading="lazy" />
          <div class="copy">
            <div class="eyebrow"><v-icon name="ri-lock-2-line" aria-hidden="true" /> Mission secrète</div>
            <h2>{{ draft.secret.title }}</h2>
            <p>{{ draft.secret.description }}</p>
          </div>
          <span class="play">Déverrouiller <v-icon name="ri-arrow-right-line" aria-hidden="true" /></span>
        </router-link>
      </nav>
      <p class="credits">CyVi · Les Parrains du Numérique · Stage BTS SIO · IDB (baart)</p>
      <GamePlayer v-if="activeGame" :key="activeGame.id" :game="activeGame" :volume="volume"
        :passcode="activeGame === draft.secret ? passcode : undefined"
        @volume="volume = $event" @close="closeGame" />
    </template>
  </main>
</template>

<style scoped>
.cyber-guide {
  --bold: 'NeuePlak-Bold', sans-serif;
  --clue: #f97316;
  --gap: clamp(1rem, 1.65vw, 1.5rem);
  padding-inline: max(6%, (100% - 74rem) / 2);
  overflow: clip;
  isolation: isolate;
  font-size: 1.08rem;
  text-align: left;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.cyber-guide :deep(:is(a, button, summary, input, textarea):focus-visible) {
  outline: 3px solid var(--white);
  outline-offset: 2px;
  box-shadow: 0 0 0 7px var(--br2-dk-5);
}
header {
  display: grid;
  grid-template-columns: 57% 43%;
  align-items: center;
  padding-block: clamp(1rem, 2.2vw, 2rem) clamp(1.75rem, 3vw, 2.6rem);
}
.welcome { position: relative; z-index: 1; padding-block: 1.5rem; }
.eyebrow {
  display: flex;
  align-items: center;
  gap: .55rem;
  color: var(--page-link);
  font: .88rem/1.5 var(--bold);
  letter-spacing: .15em;
  text-transform: uppercase;
}
h1 {
  margin: .7rem 0 max(.56em, 1.65rem);
  color: var(--page-title);
  font: min(6.08vw, 5.12rem)/1.06 var(--bold);
  letter-spacing: -.025em;
}
h1 span { color: var(--cta-bg); position: relative; display: inline-block; }
h1 svg { position: absolute; width: 96%; bottom: -.44em; left: 3%; fill: currentColor; }
.welcome p { max-width: 34rem; font-size: clamp(1.1rem, 1.55vw, 1.28rem); text-wrap: pretty; }
.actions, .start, .play, .play span { display: flex; align-items: center; }
.actions { flex-wrap: wrap; gap: .5rem 1.35rem; margin-top: 1.8rem; }
.start {
  justify-content: center;
  gap: .7rem;
  padding: .95rem 1.35rem 1.05rem;
  font: 1.1rem/1.3 var(--bold);
  background: var(--cta-bg);
  color: var(--cta-text);
  border-radius: 3rem;
  box-shadow: 0 6px 18px var(--shadow-soft);
}
.start svg, .play svg { margin-top: .13rem; }
.start:hover { text-decoration: none; transform: translateY(-3px); box-shadow: 0 8px 20px var(--shadow-strong); }
nav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--gap);
  scroll-margin-top: 2.5rem;
  outline: none;
}
.mission {
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--br2-dk-5);
  color: var(--white);
  overflow: hidden;
  border-radius: 1.3rem;
  text-decoration: none;
  box-shadow: 0 6px 18px -8px var(--shadow-strong);
}
.mission:hover { transform: translateY(-5px); box-shadow: 0 14px 28px -8px var(--shadow-strong); }
.art { position: relative; aspect-ratio: 1.85; overflow: hidden; }
.art img { width: 100%; height: 100%; display: block; object-fit: cover; transition: scale .4s; }
.cyber-boy .art {
  background: repeating-conic-gradient(from 6deg at 54% 60%, #ffffff12 0deg 7deg, transparent 7deg 17deg),
              radial-gradient(circle, #4bf3ff, #0d82ce 60%, #173c87);
}
.cyber-boy img { object-position: 50% 20%; width: 78%; height: 160%; margin: -7% auto 0; }
.prima-trix img { scale: 1.55; transform-origin: 50% 40%; }
.forensic img { object-position: 80% 50%; }
.mission:is(:hover, :focus-visible) .art img { scale: 1.06; }
.prima-trix:is(:hover, :focus-visible) img { scale: 1.65; }
.audience {
  position: absolute;
  top: .8rem;
  left: .85rem;
  padding: .28rem .8rem .38rem;
  border-radius: 2rem;
  background: var(--br2-lt-1);
  color: var(--br2-dk-5);
  font: .9rem/1.25 var(--bold);
  box-shadow: 0 2px 6px #0003;
}
.copy { display: flex; flex-direction: column; padding: 1.2rem 1.3rem; flex: 1; }
h2 { font: clamp(1.35rem, 1.8vw, 1.58rem)/1.2 var(--bold); }
.mission:not(.secret) h2::first-letter { color: var(--clue); }
.copy p { margin: .7rem 0 0; color: var(--br2-lt-2); font: 1rem/1.5 'NeuePlak-Light', sans-serif; }
.play { justify-content: space-between; gap: .55rem; margin-top: auto; padding-top: 1.25rem; color: var(--gre-lt-3); }
.play span { gap: .45rem; }
.play svg { transition: transform .25s; }
.mission:is(:hover, :focus-visible) .play > svg,
.mission:is(:hover, :focus-visible) .play span:first-child svg { transform: translateX(.28rem); }
.duration { color: var(--br2-lt-2); font-size: .92rem; }
.secret {
  grid-column: 1 / -1;
  background: linear-gradient(105deg, #000 18%, #0c1523 65%, #301a21);
  flex-direction: row;
  align-items: center;
  padding-right: 2.5rem;
  gap: 1rem;
}
.secret img { width: 24%; max-height: 12rem; object-fit: cover; mask-image: linear-gradient(90deg, black 80%, transparent); }
.secret .eyebrow { font-size: .75rem; color: #ffb57d; margin-bottom: .35rem; }
.secret .play { padding: .7rem 1.3rem .85rem; margin: 0; border: 1px solid; border-radius: 2rem; color: #ffb57d; }
.credits { text-align: center; color: var(--page-meta); font-size: .92rem; margin: 2rem 0 3rem; }
.editor { max-width: 52rem; margin: auto; padding: 1rem; }
.editor h1 { font-size: 2rem; }
summary { font: 1.25rem/1.5 var(--bold); padding: .8rem 0; cursor: pointer; color: var(--page-link); }
.editor input, textarea {
  display: block;
  font: inherit;
  padding: .5rem;
  width: 100%;
  margin-bottom: .8rem;
  background: var(--card-bg-alt);
  color: var(--page-txt);
  border: 1px solid var(--page-meta);
}
textarea { min-height: 6rem; }
@media (min-width: 1141px) and (max-height: 840px) {
  header { padding-block: 1.15rem 1.65rem; }
  .welcome { padding-block: 1rem; }
  .cyvi { width: min(100%, 59svh); justify-self: center; }
}
@media (max-width: 1140px) {
  nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .art { aspect-ratio: 2.3; }
  .actions { margin-top: 1.25rem; }
  .welcome p { max-width: 27rem; }
  .secret { gap: 0; padding-right: 1.4rem; }
}
@media (max-width: 800px) {
  header { grid-template-columns: minmax(0, 1fr); padding-bottom: 1rem; }
  .welcome { padding-block: 1rem 0; }
  h1 { font-size: 11.6vw; }
  .welcome p { font-size: 1.05rem; max-width: none; }
  .actions { justify-content: center; }
  .start { font-size: 1rem; padding: .85rem 1.1rem .95rem; }
  .cyvi { width: min(86%, 21rem); margin: .5rem auto 0; }
  .secret { flex-wrap: wrap; padding: 0 1.3rem 1.25rem; }
  .secret .copy { padding-inline: 1rem 0; }
  .secret .play { font-size: 1rem; padding: .5rem 1rem .6rem; margin-left: calc(24% + 1rem); }
}
@media (max-width: 620px) {
  nav { grid-template-columns: minmax(0, 1fr); }
  .start { width: 100%; }
  .eyebrow { font-size: .78rem; }
  .art { aspect-ratio: 2; }
  h2 { font-size: 1.55rem; }
  .secret { flex-direction: column; align-items: start; padding: 0; }
  .secret img { width: 100%; height: 9rem; mask-image: linear-gradient(black 75%, transparent); }
  .secret .copy { padding: 1rem 1.3rem; }
  .secret .play { margin: 0 1.3rem 1.3rem; }
}
@media (prefers-reduced-motion: reduce) {
  .cyber-guide :deep(*) { transition: none; }
  .mission:hover, .start:hover { transform: none; }
}
</style>
