<script setup lang="ts">
import { ref } from 'vue';
import type recommendations from '../../pages/ressources/ia-recommendations.json';
import NeoBird from './NeoBird.vue';

const props = defineProps<{ content: typeof recommendations }>();
const { practices, warnings, ages, parents } = props.content;
const checked = ref<string[]>([]);
const selected = ref(0);
</script>

<template>
  <div class="columns">
    <div>
      <p>Coche les gestes que tu as déjà adoptés. Lesquels aimerais-tu essayer la prochaine fois ?</p>
      <div class="progress">
        <progress :max="practices.length" :value="checked.length" aria-label="Gestes adoptés" />
        <span role="status">{{ checked.length }} sur {{ practices.length }}</span>
      </div>
      <label v-for="item of practices" :key="item.title">
        <input type="checkbox" v-model="checked" :value="item.title" />
        <span><strong>{{ item.title }}</strong>{{ item.description }}</span>
      </label>
    </div>
    <div class="careful">
      <h3>Les limites à connaître</h3>
      <div v-for="item of warnings" :key="item.title">
        <strong>{{ item.title }}</strong>
        <p>{{ item.description }}</p>
      </div>
    </div>
  </div>
  <section class="parents" aria-labelledby="parents">
    <header>
      <div class="copy">
        <h3 id="parents" tabindex="-1">Le coin des parents</h3>
        <p>Choisissez une tranche d’âge pour préparer une activité avec votre enfant.</p>
      </div>
      <div class="scene">
        <img src="/contents/ia/atelier.webp" width="1600" height="640" loading="lazy"
          alt="Une mère et son enfant regardent Néo en vol au-dessus de leur tablette." />
        <NeoBird />
      </div>
    </header>
    <div class="columns">
      <div>
        <div class="options" role="group" aria-label="Conseils par âge">
          <button v-for="(age, i) of ages" :key="age.title" :aria-pressed="i === selected"
            @click="selected = i">{{ age.title }}</button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div class="age" :key="selected">
            <strong>{{ ages[selected].description }}</strong>
            <ul class="points">
              <li v-for="tip in ages[selected].recommendations" :key="tip">{{ tip }}</li>
            </ul>
            <p class="activity"><strong>À essayer ensemble</strong>{{ ages[selected].activity }}</p>
          </div>
        </div>
      </div>
      <div class="folds">
        <details v-for="tip of parents" :key="tip.title">
          <summary>{{ tip.title }}<v-icon name="fa-plus" aria-hidden="true" /></summary>
          <div>
            <p>{{ tip.description }}</p>
            <ul class="points">
              <li v-for="action of tip.actions" :key="action">{{ action }}</li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin: 1.4rem 0 .65rem;
  font: 1rem/1.3 var(--bold);
}
progress { flex: 1; width: 0; height: .9rem; accent-color: var(--cta-bg); }
.columns label {
  display: flex;
  align-items: baseline;
  padding: .8rem 0;
  gap: 1rem;
  cursor: pointer;
  font-size: 1rem;
  border-bottom: 1px solid var(--line);
}
strong { display: block; font-size: 1.16rem; }
input { flex: none; width: 1.22rem; height: 1.22rem; align-self: flex-start; margin-top: .25rem; accent-color: var(--cta-bg); }
label:hover strong, input:checked + span strong { color: var(--page-link); }
.careful {
  border-radius: 1.7rem;
  padding: clamp(1.25rem, 3vw, 2.5rem);
  background: var(--warning-bg);
  color: var(--warning-text);
}
.careful h3 { margin-top: 0; }
.careful div { margin-top: 1.45rem; }
.parents { margin-top: 4.5rem; }
.parents header {
  position: relative;
  isolation: isolate;
  overflow: clip;
  margin-bottom: 2.5rem;
  border-radius: 2rem;
  background: var(--card-bg);
  color: var(--card-text);
  padding: clamp(2rem, 6vw, 5rem) 6%;
  min-height: min(29vw, 22rem);
  align-content: center;
}
.scene {
  --x: 75.5%;
  --y: 58.5%;
  position: absolute;
  inset: 0;
  z-index: -1;
  mask-image: linear-gradient(to right, transparent 47%, var(--white) 58%);
}
.scene > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--x) var(--y);
}
.scene .mascot {
  position: absolute;
  left: var(--x);
  top: var(--y);
  translate: -50% -50%;
  width: 12.35%;
  margin: 0;
  filter: drop-shadow(0 0 .45rem var(--cya-lt-2));
}
.parents .copy { width: 46%; background: var(--card-bg); }
.parents #parents {
  font-size: clamp(2.1rem, 4vw, 3.6rem);
  line-height: 1.08;
  margin: 0 0 1.1rem;
  text-wrap: balance;
  scroll-margin-top: 6rem;
}
.options { margin-bottom: 1.5rem; }
.age { animation: select-age .35s ease-out; }
.activity { border-left: 3px solid var(--cta-bg); padding-left: 1rem; margin-top: 1.5rem; }
@keyframes select-age { from { opacity: .4; translate: .5rem; } }
@media (max-width: 760px) {
  .parents header { padding-bottom: 59%; }
  .scene {
    aspect-ratio: 5 / 2;
    width: 166%;
    inset: auto 0 0 auto;
    mask-image: linear-gradient(transparent 14%, var(--white) 32%);
  }
  .parents .copy { width: 100%; }
}
</style>
