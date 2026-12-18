<script setup lang="ts">
import { defineAsyncComponent, onActivated, onMounted, reactive, ref, toRaw, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePreferredReducedMotion } from '@vueuse/core';
import { addIcons } from 'oh-vue-icons';
import {
  FaBriefcase, FaCopyright, FaEye, FaHeart, FaLeaf, FaLock, FaUsers, FaPlus,
  FaCheck, FaTimes, RiArrowRightLine, RiExternalLinkLine,
} from 'oh-vue-icons/icons';
import type guide from '../../pages/ressources/ia.json';
import ethicsData from '../../pages/ressources/ia-ethics.json';
import toolsData from '../../pages/ressources/ia-tools.json';
import adviceData from '../../pages/ressources/ia-recommendations.json';
import { savePage } from '../../savePage';
import GuideLaunch from './GuideLaunch.vue';
import GuideSymbol from './GuideSymbol.vue';
import ToolFinder from './ToolFinder.vue';
import FamilyTips from './FamilyTips.vue';
import GuideQuiz from './GuideQuiz.vue';

addIcons(FaBriefcase, FaCopyright, FaEye, FaHeart, FaLeaf, FaLock, FaUsers, FaPlus,
  FaCheck, FaTimes, RiArrowRightLine, RiExternalLinkLine);

type Content = typeof guide.content;
const GuideEditor = defineAsyncComponent(() => import('./GuideEditor.vue'));
const props = defineProps<{ content: Content; edit: boolean }>();
const emit = defineEmits<{ (event: 'modified', template: string, value: Content): void }>();
const draft = ref(structuredClone(toRaw(props.content)));
const files = { 'ia-ethics': ethicsData, 'ia-tools': toolsData, 'ia-recommendations': adviceData };
const chapters = reactive(structuredClone(files));
const ethics = chapters['ia-ethics'];
const saved = new Map(Object.entries(files).map(([name, value]) => [name, JSON.stringify(value)]));

watch(() => props.edit, editing => {
  if (editing) return;
  if (JSON.stringify(props.content) !== JSON.stringify(draft.value)) {
    emit('modified', 'AiGuide', structuredClone(toRaw(draft.value)));
  }
  for (const [name, content] of Object.entries(chapters)) {
    const snapshot = JSON.stringify(content);
    if (snapshot === saved.get(name)) continue;
    savePage('ressources', name, content)
      .then(() => saved.set(name, snapshot))
      .catch(() => alert(`Impossible d’enregistrer ${name}. Veuillez réessayer.`));
  }
});

const pictures = [
  { word: 'origami', alt: 'Les plis du papier dessinent les ailes blanches et turquoise de Néo au-dessus des fleurs.' },
  { word: 'laine', alt: 'Néo est crocheté en laine. On distingue chaque boucle de ses plumes blanches et turquoise.' },
  { word: 'pixels', alt: 'De petits carrés bleus et blancs dessinent Néo en plein vol, comme dans un jeu vidéo.' },
];
const picture = ref(pictures[0]);

const reduced = usePreferredReducedMotion();

const route = useRoute();
const router = useRouter();
const page = ref<HTMLElement>();
function jump(hash: string, animate = false) {
  const section = document.getElementById(hash.slice(1));
  if (section && page.value?.contains(section)) {
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: animate && reduced.value !== 'reduce' ? 'smooth' : 'auto' });
  } else {
    window.scrollTo(0, 0);
  }
}

// Keep the hash shareable, including repeat visits to the same section.
function onLink(event: MouseEvent) {
  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  event.preventDefault();
  if (route.hash === link.hash) jump(link.hash, true);
  else router.push({ hash: link.hash, query: route.query });
}

function enterGuide() {
  jump(route.hash);
}
onMounted(enterGuide);
onActivated(enterGuide);
watch(() => route.hash, hash => {
  if (page.value?.isConnected && route.path === '/ressources/ia') jump(hash, true);
}, { flush: 'post' });
</script>

<template>
  <main id="guide-ia" tabindex="-1" ref="page" class="ai-guide" @click="onLink">
    <GuideEditor v-if="edit" :draft="draft" :ethics="ethics"
      :tools="chapters['ia-tools']" :advice="chapters['ia-recommendations']" />
    <template v-else>
      <GuideLaunch :content="draft" />
      <section class="template-item chapter" aria-labelledby="comprendre">
        <div class="columns">
          <div>
            <div class="step"><GuideSymbol name="comprendre" />Étape 01</div>
            <h2 tabindex="-1" id="comprendre">C’est quoi, l’IA ?</h2>
            <p>{{ ethics.definition }}</p>
            <p>On appelle <strong>prompt</strong> la consigne que tu donnes à l’IA. Change le dernier mot pour transformer les plumes de Néo.</p>
            <div class="prompt">
              <h3>Dessine un oiseau en…</h3>
              <div class="options" role="group" aria-label="Choisir le dernier mot de la consigne">
                <button v-for="item of pictures" :key="item.word" :aria-pressed="picture.word === item.word"
                  @click="picture = item">{{ item.word }}</button>
              </div>
            </div>
            <p class="note">Ces trois images ont été préparées à l’avance avec une IA à partir de notre logo. Tu peux jouer sans compte et sans envoyer ta consigne.</p>
          </div>
          <figure aria-live="polite" aria-atomic="true">
            <img :key="picture.word" width="720" height="720" :src="'/contents/ia/' + picture.word + '.webp'"
              :alt="picture.alt" />
          </figure>
        </div>
        <a class="next" href="#ethique">Explorer les questions d’éthique <v-icon name="ri-arrow-right-line" aria-hidden="true" /></a>
      </section>

      <section class="template-item chapter" aria-labelledby="ethique">
        <div class="columns">
          <div>
            <div class="step"><GuideSymbol name="ethique" />Étape 02</div>
            <h2 tabindex="-1" id="ethique">Éthique et sécurité</h2>
            <p>{{ ethics.introduction }}</p>
            <h3>Quatre pièges à éviter</h3>
            <ul class="points">
              <li v-for="item of ethics.warnings" :key="item.title">{{ item.description }}</li>
            </ul>
          </div>
          <div class="folds">
            <details v-for="topic of ethics.topics" :key="topic.label">
              <summary>
                <v-icon :name="topic.icon" aria-hidden="true" />
                {{ topic.label }}
                <v-icon name="fa-plus" aria-hidden="true" />
              </summary>
              <div>
                <strong>{{ topic.title }}</strong>
                <p>{{ topic.description }}</p>
                <ul class="points">
                  <li v-for="tip of topic.tips" :key="tip">{{ tip }}</li>
                </ul>
              </div>
            </details>
          </div>
        </div>
        <a class="next" href="#outils">Découvrir les outils <v-icon name="ri-arrow-right-line" aria-hidden="true" /></a>
      </section>

      <section class="template-item chapter" aria-labelledby="outils">
        <div class="step"><GuideSymbol name="outils" />Étape 03</div>
        <h2 tabindex="-1" id="outils">La boîte à outils</h2>
        <ToolFinder :content="chapters['ia-tools']" />
        <a class="next" href="#conseils">Adopter les bons réflexes <v-icon name="ri-arrow-right-line" aria-hidden="true" /></a>
      </section>

      <section class="template-item chapter" aria-labelledby="conseils">
        <div class="step"><GuideSymbol name="conseils" />Étape 04</div>
        <h2 tabindex="-1" id="conseils">Les bons réflexes</h2>
        <FamilyTips :content="chapters['ia-recommendations']" />
        <a class="next" href="#quiz">Passer au quiz <v-icon name="ri-arrow-right-line" aria-hidden="true" /></a>
      </section>

      <section class="template-item chapter" aria-labelledby="quiz">
        <div class="step"><GuideSymbol name="quiz" />Étape 05</div>
        <h2 tabindex="-1" id="quiz">Le quiz en famille</h2>
        <GuideQuiz :questions="draft.questions" :rules="ethics.rules" />
        <a class="next" href="#parcours">Revoir le parcours <v-icon name="ri-arrow-right-line" aria-hidden="true" /></a>
      </section>
    </template>
  </main>
</template>

<style scoped>
.ai-guide {
  --bold: 'NeuePlak-Bold', sans-serif;
  --line: color-mix(in srgb, var(--page-txt) 30%, transparent);
  text-align: left;
  font-size: 1.09rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.ai-guide :deep(:is(a, button, summary, input, select, textarea):focus-visible) {
  outline: 3px solid var(--white);
  outline-offset: 2px;
  box-shadow: 0 0 0 7px var(--br2-dk-5);
  scroll-margin-block: 4rem;
}
.ai-guide :deep(:where([tabindex="-1"])) { scroll-margin-top: 2rem; }
.ai-guide :deep(:is(h1,h2,h3)[tabindex="-1"]:focus-visible) {
  position: relative;
  outline: none;
}
.ai-guide :deep(:is(h1,h2,h3)[tabindex="-1"]:focus-visible::before) {
  content: '';
  position: absolute;
  left: -.85rem;
  top: .15em;
  bottom: 0;
  width: .25rem;
  border-radius: 1rem;
  background: currentColor;
}
.ai-guide :deep(.visually-hidden) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.chapter {
  padding: clamp(3rem, 6vw, 6rem) max(6%, (100% - 69rem) / 2);
}
.chapter :deep(.columns) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(2rem, 6vw, 6rem);
  align-items: start;
}
.step {
  font: .9rem/1.4 var(--bold);
  color: var(--page-meta);
  letter-spacing: .14em;
  text-transform: uppercase;
  display: flex;
  align-items: center;
  gap: .75rem;
}
.step .symbol {
  width: 3.75rem;
  height: 3.5rem;
}
.step::after { content: ''; width: 3rem; height: 2px; background: currentColor; }
.chapter h2 {
  color: var(--page-accent);
  font: clamp(2.2rem, 4vw, 3.6rem)/1.07 var(--bold);
  letter-spacing: -.012em;
  margin: .55rem 0 1.65rem;
  scroll-margin-top: 6rem;
  text-wrap: balance;
}
.chapter :deep(h3) { font: 1.45rem/1.25 var(--bold); margin: 1.65rem 0 1rem; }
.chapter :deep(strong) { font-family: var(--bold); }
.chapter :deep(.note) { font-size: .96rem; margin-top: 1rem; }
.chapter :deep(.options) { display: flex; flex-wrap: wrap; gap: .875rem 1rem; }
.prompt .options { margin-block: 1.25rem 1.5rem; }
.chapter :deep(button) {
  min-height: 2.8rem;
  border: 1px solid var(--page-meta);
  border-radius: 2rem;
  background: transparent;
  cursor: pointer;
  font: 1.04rem/1.35 var(--bold);
  color: var(--page-txt);
  padding: .55rem 1rem .7rem;
  transition: background .2s, color .2s, translate .2s;
}
.chapter :deep(.options button) {
  --edge: clamp(.7rem, 1.8vw, 1.125rem);
  --check-space: 1.3rem;
  position: relative;
  min-height: 3rem;
  padding-inline: calc(var(--edge) + var(--check-space) / 2);
}
.chapter :deep(button[aria-pressed="false"]:hover) { background: var(--card-bg-alt); }
.chapter :deep(.options button[aria-pressed="true"]) {
  padding-inline: calc(var(--edge) + var(--check-space)) var(--edge);
  background: var(--cta-bg);
  color: var(--cta-text);
}
.chapter :deep(.options button[aria-pressed="true"]::before) {
  content: '';
  position: absolute;
  inset-inline-start: var(--edge);
  top: 50%;
  width: .72rem;
  height: .36rem;
  border: solid currentColor;
  border-width: 0 0 .14rem .14rem;
  transform: translateY(-75%) rotate(-45deg);
}
.next {
  display: flex;
  align-items: center;
  gap: .65rem;
  width: fit-content;
  min-height: 2.9rem;
  margin-top: 2rem;
  color: var(--page-meta);
  text-decoration: underline;
  text-underline-offset: .2em;
}
.next svg { transition: translate .25s; flex-shrink: 0; margin-top: .2rem; }
.next:hover svg { translate: .4rem; }
figure { margin: 0; align-self: center; position: relative; }
figure::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--cta-bg);
  transform: rotate(4deg);
  border-radius: 2rem;
}
figure img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 2rem;
  position: relative;
  box-shadow: 0 15px 32px var(--shadow-strong);
  animation: picture .55s cubic-bezier(.15,.9,.3,1);
}
@keyframes picture { from { opacity: .5; transform: scale(.94) rotate(-3deg); } }
.chapter :deep(.folds) { border-top: 1px solid var(--line); }
.chapter :deep(details) { border-bottom: 1px solid var(--line); }
.chapter :deep(summary) {
  display: flex;
  align-items: center;
  gap: .9rem;
  cursor: pointer;
  padding: 1.25rem 0;
  font: 1.25rem/1.35 var(--bold);
  list-style: none;
}
.chapter :deep(summary::-webkit-details-marker) { display: none; }
.chapter :deep(summary:hover) { color: var(--page-meta); text-decoration: underline; }
.chapter :deep(summary svg) { color: var(--page-accent); flex-shrink: 0; }
.chapter :deep(summary svg:last-child) { margin-left: auto; transition: transform .25s; }
.chapter :deep(details[open] summary svg:last-child) { transform: rotate(45deg); }
.chapter :deep(details[open] > div) { padding: 0 0 1.5rem; animation: show .28s ease-out; }
.chapter :deep(.points) { padding-left: 1.3rem; margin-top: .75rem; }
.chapter :deep(.points li) { margin-top: .6rem; padding-left: .25rem; }
.chapter :deep(.points li::marker) { color: var(--page-accent); }
@keyframes show { from { opacity: .35; translate: 0 -.5rem; } }
@supports (animation-timeline: view()) {
  .step .symbol {
    animation: land linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 25%;
  }
  .step::after {
    transform-origin: left;
    animation: trace linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 25%;
  }
  figure::before {
    animation: tilt linear both;
    animation-timeline: view();
  }
}
@keyframes land { from { transform: translateX(4rem) rotate(65deg) scale(.6); } }
@keyframes trace { from { transform: scaleX(0); } }
@keyframes tilt { from { transform: rotate(-6deg); } to { transform: rotate(7deg); } }
@media (max-width: 800px) {
  .chapter :deep(.columns) { grid-template-columns: minmax(0, 1fr); }
  .ai-guide { font-size: 1rem; }
  figure { width: min(96%, 27rem); margin: auto; }
  .chapter :deep(.options) { gap: .75rem; }
  .chapter :deep(.options button) {
    --edge: clamp(.625rem, 3vw, 1rem);
    font-size: .96rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ai-guide :deep(*),
  .ai-guide :deep(*::after),
  .ai-guide :deep(*::before) {
    animation: none !important;
    transition: none !important;
  }
  .ai-guide :deep(:is(a,button):hover),
  .ai-guide :deep(a:is(:hover, :focus-visible) :is(img,svg)) {
    transform: none;
    translate: none;
  }
}
@media (forced-colors: active) {
  .ai-guide :deep(:is(a, button, summary, input, select, textarea):focus-visible) {
    outline-color: Highlight;
  }
  .ai-guide :deep(.options button[aria-pressed="true"]) { border: 3px double ButtonText; }
  .ai-guide :deep(.circuit), .ai-guide :deep(.parents .scene) { display: none; }
}
</style>
