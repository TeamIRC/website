<script setup lang="ts">
import { ref, useId } from 'vue';
import { useNeoMotion } from './useNeoMotion';

const mascot = ref<HTMLElement>();
const { enabled, reduced, running } = useNeoMotion(mascot);
const id = useId();
const part = (name: string) => 'url(#' + id + '-' + name + ')';
const description = 'Néo, l’oiseau robot, déploie ses ailes blanches et turquoise. Un cœur brille sur sa poitrine.';
</script>

<template>
  <label ref="mascot" class="mascot" :class="{ running }"
    :title="reduced === 'reduce' ? undefined : enabled ? 'Mettre Néo en pause' : 'Animer Néo'">
    <img v-if="reduced === 'reduce'" src="/contents/ia/neo-robot.webp" width="1024" height="1024" :alt="description" />
    <template v-else>
      <input v-model="enabled" type="checkbox" role="switch" class="visually-hidden" aria-label="Animer Néo" />
      <svg class="robot" viewBox="0 0 1254 1254" role="img" :aria-label="description">
        <defs>
          <!-- Rigid parts meet behind the shoulder bearings and the collar. -->
          <image :id="id + '-art'" href="/contents/ia/neo-robot.webp" width="1254" height="1254" />
          <path :id="id + '-wing'" d="M0 173H170L453 549 505 573V636L492 660 482 681 473 704 415 805H0Z" />
          <clipPath :id="id + '-left'"><use :href="'#' + id + '-wing'" /></clipPath>
          <clipPath :id="id + '-right'"><use :href="'#' + id + '-wing'" transform="translate(1254 0) scale(-1 1)" /></clipPath>
          <clipPath :id="id + '-tail'"><path d="M575 887H680L900 1210V1254H350V1210Z" /></clipPath>
          <clipPath :id="id + '-body'">
            <path d="M550 555H704L734 568 757 573C813 567 819 648 772 665L773 682 781 701 827 797V870L700 902Q626 940 541 902L428 870V797L473 701 481 682 482 666C437 647 444 571 497 573L522 572Z" />
          </clipPath>
          <clipPath :id="id + '-head'">
            <path d="M245 0H1009V294L795 544 688 559Q628 573 562 559L452 545 245 294Z" />
          </clipPath>
          <clipPath :id="id + '-lens'"><ellipse rx="41" ry="56" /></clipPath>
          <radialGradient :id="id + '-iris'" cy=".36" r=".7">
            <stop stop-color="var(--br3-lt-5)" />
            <stop offset=".7" stop-color="var(--cya-lt-2)" />
            <stop offset="1" stop-color="var(--white)" />
          </radialGradient>
          <radialGradient :id="id + '-pupil'" cy=".3" r=".72">
            <stop stop-color="var(--br2-dk-5)" />
            <stop offset=".55" stop-color="var(--br1-dk-5)" />
            <stop offset=".83" stop-color="var(--cya-dk-3)" />
            <stop offset="1" stop-color="var(--cya-lt-3)" />
          </radialGradient>
        </defs>

        <g class="flight">
          <g class="wing left">
            <use :href="'#' + id + '-art'" :clip-path="part('left')" />
            <path class="circuit" pathLength="100" d="M325 563 301 554 290 538 155 486 139 452 97 430" />
            <path class="circuit" pathLength="100" d="M429 652 384 668 378 677 300 696 288 718 230 728" />
          </g>
          <g class="wing right">
            <use :href="'#' + id + '-art'" :clip-path="part('right')" />
            <path class="circuit" pathLength="100" d="M930 563 954 554 966 538 1100 486 1117 452 1158 430" />
            <path class="circuit" pathLength="100" d="M826 652 871 668 877 677 954 696 967 718 1025 728" />
          </g>
          <g class="tail"><use :href="'#' + id + '-art'" :clip-path="part('tail')" /></g>
          <use :href="'#' + id + '-art'" :clip-path="part('body')" />
          <path class="heart" d="M633 693 604 666C578 638 609 617 633 648C656 617 687 638 661 666Z" />
          <g class="head">
            <use :href="'#' + id + '-art'" :clip-path="part('head')" />
            <g v-for="(x, i) of [532, 730]" :key="x" :transform="'translate(' + x + ' 401)'">
              <g :clip-path="part('lens')">
                <ellipse rx="41" ry="56" :fill="part('iris')" />
                <path d="M-36 4Q-34 45-5 50" fill="none" stroke="var(--white)" opacity=".55"
                  stroke-width="4" :transform="i ? 'scale(-1 1)' : undefined" />
                <g class="gaze">
                  <ellipse :cx="i ? -5 : 5" rx="26" ry="40" :fill="part('pupil')" />
                </g>
                <g class="glint">
                  <circle :cx="i ? -11 : 11" cy="-20" r="9" fill="var(--white)" />
                  <circle :cx="i ? 1 : -1" cy="-9" r="3" fill="var(--white)" opacity=".75" />
                </g>
                <path class="lid" d="M-45 -120H45V50Q0 68-45 50Z" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <span class="key-tip" aria-hidden="true">{{ enabled ? 'Espace pour faire une pause' : 'Espace pour reprendre' }}</span>
    </template>
  </label>
</template>

<style scoped>
.mascot {
  display: block;
  position: relative;
  justify-self: center;
  width: min(91%, 31rem);
  aspect-ratio: 1;
  cursor: pointer;
  --beat: 2.4s;
}
.mascot:has(:focus-visible) {
  outline: 3px solid var(--white);
  outline-offset: 3px;
  box-shadow: 0 0 0 8px var(--br2-dk-5);
  border-radius: 2rem;
}
.key-tip {
  display: none;
  position: absolute;
  left: 50%;
  bottom: 0;
  translate: -50% 50%;
  width: max-content;
  max-width: 76vw;
  padding: .45rem .8rem .55rem;
  background: var(--card-bg-alt);
  color: var(--page-txt);
  border: 1px solid;
  border-radius: .65rem;
  font: .9rem/1.3 var(--bold);
  text-align: center;
}
.mascot:has(:focus-visible) .key-tip { display: block; }
.mascot img, .robot {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 13px 15px var(--shadow-strong));
}
.flight { animation: hover var(--beat) ease-in-out infinite; }
.left { transform-origin: 497px 620px; --lift: 6deg; --drop: -8deg; }
.right { transform-origin: 757px 620px; --lift: -6deg; --drop: 8deg; }
.wing { animation: flap var(--beat) -.25s ease-in-out infinite; }
.tail { transform-origin: 627px 893px; animation: steer 5.8s ease-in-out infinite; }
.head {
  transform-origin: 628px 560px;
  transform: rotate(var(--tilt, 0deg));
  transition: transform .32s ease-out;
}
.gaze, .glint {
  transform: translate(var(--look-x, 0px), var(--look-y, 0px));
  transition: transform .12s ease-out;
}
.glint {
  transform: translate(calc(var(--look-x, 0px) * .66), calc(var(--look-y, 0px) * .66));
}
.lid {
  fill: var(--br1-dk-5);
  animation: blink 5.6s ease-in-out infinite;
}
.circuit {
  fill: none;
  stroke: var(--white);
  stroke-width: 8;
  stroke-linecap: round;
  stroke-dasharray: 12 120;
  filter: drop-shadow(0 0 10px var(--cya-lt-2));
  animation: light var(--beat) ease-in-out infinite;
}
.circuit:last-child { animation-delay: -.3s; }
.heart {
  fill: var(--white);
  filter: drop-shadow(0 0 16px var(--cya-lt-2));
  animation: glow var(--beat) ease-in-out infinite;
}
.mascot:not(.running) .robot * { animation-play-state: paused; }
.mascot:not(.running) .lid { visibility: hidden; }
@keyframes hover {
  0%, 100% { transform: translateY(20px); }
  50% { transform: translateY(-20px); }
}
@keyframes flap {
  0%, 100% { transform: rotate(var(--lift)); }
  50% { transform: rotate(var(--drop)); }
}
@keyframes steer {
  0%, 100% { transform: rotate(3deg); }
  50% { transform: rotate(-3deg); }
}
@keyframes blink {
  0%, 47%, 51%, 100% { transform: translateY(-120px); }
  49% { transform: translateY(3px); }
}
@keyframes light {
  0% { stroke-dashoffset: 13; }
  65%, 100% { stroke-dashoffset: -110; }
}
@keyframes glow { 0%, 100% { opacity: 0; } 45% { opacity: .68; } }
@media (min-width: 1081px) and (max-height: 860px) {
  .mascot { max-width: clamp(22rem, 55svh, 30rem); }
}
@media (max-width: 760px) {
  .mascot { margin-top: 1.3rem; width: min(82%, 20rem); }
}
@media (prefers-reduced-motion: reduce) {
  .mascot { cursor: auto; }
}
@media (forced-colors: active) {
  .mascot:has(:focus-visible) { outline-color: Highlight; }
  .robot { forced-color-adjust: none; }
}
</style>
