<script setup lang="ts">
import { addIcons } from 'oh-vue-icons';
import { FaFeatherAlt, RiCpuLine, RiParentLine } from 'oh-vue-icons/icons';
import type guide from '../../pages/ressources/ia.json';
import GuideSymbol from './GuideSymbol.vue';
import NeoBird from './NeoBird.vue';

addIcons(FaFeatherAlt, RiCpuLine, RiParentLine);
defineProps<{ content: typeof guide.content }>();

const stops = [
  { id: 'comprendre', label: 'Comprendre l’IA' },
  { id: 'ethique', label: 'Éthique et sécurité' },
  { id: 'outils', label: 'Les outils' },
  { id: 'conseils', label: 'Les bons réflexes' },
  { id: 'quiz', label: 'Quiz en famille' },
] as const;
</script>

<template>
  <header class="template-item launch">
    <div class="flight">
      <div class="welcome">
        <div class="eyebrow">
          <v-icon name="ri-cpu-line" scale="1.25" aria-hidden="true" /> Guide interactif
        </div>
        <h1 id="depart" tabindex="-1">
          {{ content.title }}
          <span>
            {{ content.accent }}
            <svg viewBox="0 0 360 28" aria-hidden="true">
              <path d="M2 23C70 3 271 -10 357 15Q360 18 347 17C262 6 120 11 7 27Q-3 28 2 23Z" />
            </svg>
          </span>
        </h1>
        <p>{{ content.intro }}</p>
        <div class="actions">
          <a class="start" href="#comprendre">
            <v-icon name="fa-feather-alt" scale="1.3" aria-hidden="true" />
            Commencer l’aventure
          </a>
          <a class="parents" href="#parents">
            <v-icon name="ri-parent-line" scale="1.3" aria-hidden="true" />
            Coin des parents
          </a>
        </div>
      </div>
      <NeoBird />
    </div>

    <nav id="parcours" aria-label="Les étapes du guide" tabindex="-1">
      <svg class="trail circuit" preserveAspectRatio="none" viewBox="0 0 1000 80"
        stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">
        <path d="M100 40H168L184 24H216L232 40H368L384 56H416L432 40H568L584 24H616L632 40H768L784 56H816L832 40H900" />
        <path d="M100 49H168L179 38H221L232 49H300M300 31H368L379 42H421L432 31H500M500 49H568L579 38H621L632 49H700M700 31H768L779 42H821L832 31H900" />
        <g fill="var(--page-bg)">
          <circle cx="200" cy="24" r="5" /><circle cx="400" cy="56" r="5" />
          <circle cx="600" cy="24" r="5" /><circle cx="800" cy="56" r="5" />
        </g>
      </svg>
      <a v-for="(stop, i) of stops" :key="stop.id" :href="'#' + stop.id"
        :style="{ '--delay': i * .12 + 's' }">
        <GuideSymbol :name="stop.id" />
        <span>{{ stop.label }}</span>
      </a>
    </nav>
  </header>
</template>

<style scoped>
.launch {
  --edge: max(6%, (100% - 74rem) / 2);
  position: relative;
  isolation: isolate;
  overflow: clip;
  padding-inline: var(--edge);
}
.flight {
  display: grid;
  grid-template-columns: 52% 48%;
  align-items: center;
  min-height: clamp(32rem, 42vw, 39rem);
  position: relative;
  padding-block: clamp(3rem, 5vw, 5rem);
}
.welcome { text-align: left; position: relative; z-index: 1; }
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
  color: var(--page-title);
  margin: .55rem 0 max(.4em, 2.35rem);
  font: clamp(4.5rem, 7.3vw, 6.95rem)/.98 var(--bold);
  letter-spacing: -.008em;
  text-wrap: balance;
}
h1 span {
  display: block;
  width: fit-content;
  max-width: 100%;
  color: var(--cta-bg);
  position: relative;
}
h1 svg {
  position: absolute;
  width: 82%;
  bottom: -.3em;
  left: 13%;
  fill: currentColor;
  clip-path: inset(0);
  animation: draw .65s .22s ease-out backwards;
}
.welcome p {
  font-size: 1.28rem;
  line-height: 1.52;
  max-width: 31rem;
  text-wrap: pretty;
}
.actions { display: flex; flex-wrap: wrap; gap: .95rem; margin-top: 1.9rem; }
.actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .65rem;
  padding: .95rem 1.35rem 1.1rem;
  font: 1.1rem/1.3 var(--bold);
  border-radius: 3rem;
  border: 1.5px solid;
  transition: background .2s, transform .2s, box-shadow .2s;
}
.actions :deep(svg) { margin-top: .16rem; }
.actions a:hover { transform: translateY(-3px); text-decoration: none; }
.actions .start {
  background: var(--cta-bg);
  border-color: var(--cta-bg);
  color: var(--cta-text);
  box-shadow: 0 6px 18px var(--shadow-soft);
}
.start:hover { box-shadow: 0 8px 20px var(--shadow-strong); }
.start:hover :deep(svg) { animation: lift .6s; }
.actions .parents { color: var(--page-accent); }
.parents:hover { background: var(--card-bg-alt); }
nav {
  --size: clamp(4rem, 6.3vw, 5.5rem);
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin: 0 auto;
  max-width: 69rem;
  padding-bottom: 3.25rem;
}
.trail { position: absolute; width: 100%; height: var(--size); color: var(--page-title); top: 0; }
nav a {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  gap: .65rem;
  color: var(--page-accent);
  font: 1.12rem/1.35 var(--bold);
  text-align: center;
  text-wrap: balance;
  transition: color .25s;
  border-radius: 1rem;
}
nav .symbol {
  height: var(--size);
  width: auto;
  transition: transform .45s cubic-bezier(.3,1.8,.4,1);
  animation: bob 1.2s var(--delay) ease-in-out;
}
nav a:is(:hover, :focus-visible) { color: var(--page-link); text-decoration: underline; text-underline-offset: .3em; }
nav a:is(:hover, :focus-visible) .symbol { transform: translateY(-4px) scale(1.09); }
@keyframes lift { 50% { transform: translate(3px,-4px); } }
@keyframes draw { from { clip-path: inset(0 100% 0 0); } }
@keyframes bob { 50% { translate: 0 -8%; } }

@media (min-width: 1081px) and (max-height: 860px) {
  .flight {
    min-height: clamp(30rem, calc(100svh - 18rem), 36rem);
    padding-block: clamp(2.2rem, calc(20svh - 7rem), 4rem);
  }
  h1 { font-size: clamp(4.5rem, 12.5svh, min(7.3vw, 6.95rem)); }
  nav { padding-bottom: 2rem; }
}
@media (max-width: 1080px) {
  .flight { grid-template-columns: 56% 44%; }
  .welcome p { font-size: 1.13rem; }
  .actions { gap: .7rem; }
  .actions a { font-size: 1rem; padding: .8rem 1rem .95rem; }
  nav a { font-size: 1rem; padding-inline: .4rem; }
}
@media (max-width: 760px) {
  .flight { grid-template-columns: minmax(0,1fr); padding: 2rem 0 1.75rem; }
  .eyebrow { font-size: clamp(.72rem, 3.4vw, .79rem); }
  h1 { font-size: clamp(3.1rem, 13vw, 4.5rem); margin: 1rem 0 1.8rem; }
  .welcome p { font-size: 1.03rem; }
  .actions { margin-top: 1.3rem; }
  .actions a { font-size: .97rem; padding: .77rem .88rem .9rem; gap: .4rem; }
  nav { --size: 3.7rem; grid-template-columns: repeat(6,minmax(0,1fr)); gap: 1.6rem 0; padding-bottom: 2.25rem; }
  nav a { grid-column: span 2; font-size: clamp(.88rem, 4.4vw, .98rem); gap: .3rem; padding-inline: 0; }
  nav a:nth-last-child(2) { grid-column: 2 / span 2; }
  .trail { display: none; }
}
@media (max-width: 449px) {
  .actions { flex-direction: column; }
  .actions a { font-size: 1.05rem; }
}
</style>
