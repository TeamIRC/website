<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import type tools from '../../pages/ressources/ia-tools.json';
import ToolIndicator, { languageIcons, offerIcons } from './ToolIndicator.vue';
import ToolHint from './ToolHint.vue';

const props = defineProps<{ content: typeof tools }>();
const { reviewedOn, guidelines } = props.content;
const reviewDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
const legend = {
  'Âge minimum': 13,
  'Niveaux scolaires': 'fa-graduation-cap',
  ...languageIcons,
  ...Object.fromEntries(Object.entries(offerIcons).filter(([offer]) =>
    props.content.items.some(tool => tool.offer === offer))),
};
const items = props.content.items.map(tool => {
  const change = tool.ageChange;
  if (change && Date.now() >= Date.parse(change.from + 'T00:00:00')) {
    return { ...tool, minimumAge: change.minimumAge, ageDetails: change.ageDetails };
  }
  return tool;
});
const categories = ['Tous', ...new Set(items.flatMap(item => item.categories))];
const filter = ref('Tous');
const listId = useId();
const hint = ref<{ id: string; pinned: boolean } | null>(null);
const expanded = ref(new Set<string>());
function toggleTool(name: string) {
  if (!expanded.value.delete(name)) expanded.value.add(name);
}
watch(filter, () => {
  hint.value = null;
  expanded.value.clear();
});
const byCategory = (category: string) => category === 'Tous'
  ? items : items.filter(item => item.categories.includes(category));
const results = computed(() => byCategory(filter.value));
// Keep each tool in its column when its description opens.
const groups = computed(() => {
  const halfway = Math.ceil(results.value.length / 2);
  return [results.value.slice(0, halfway), results.value.slice(halfway)];
});
</script>

<template>
  <p>Pour créer un jeu, composer une chanson ou préparer un exposé, quel outil choisir en famille ?</p>
  <p class="note">
    <strong>France<template v-if="reviewedOn"> · Vérifié le
      <time :datetime="reviewedOn">{{ reviewDate.format(new Date(reviewedOn)) }}</time>
    </template></strong>
  </p>
  <div class="options filters" role="group" aria-label="Filtrer les outils par catégorie">
    <button v-for="category in categories" :key="category"
      :aria-pressed="filter === category" @click="filter = category">
      {{ category }} <span>{{ byCategory(category).length }}</span>
    </button>
  </div>
  <p role="status" class="visually-hidden">
    {{ filter }}, {{ results.length }} {{ results.length === 1 ? 'outil' : 'outils' }}
  </p>
  <ul class="legend" aria-label="Légende des icônes">
    <li v-for="(icon, label) in legend" :key="label">
      <ToolIndicator :icon="icon" :label="label" legend />
    </li>
  </ul>
  <div class="tools" :key="filter">
    <ul v-for="(group, index) of groups" :key="index">
      <li v-for="(tool, i) in group" :key="tool.name">
        <div class="tool-row">
          <button type="button" class="tool-toggle" :aria-expanded="expanded.has(tool.name)"
            :aria-controls="listId + '-' + index + '-' + i" @click="toggleTool(tool.name)">
            <img class="app-icon" :src="'/contents/ia/outils/' + tool.icon" width="36" height="36" alt="" loading="lazy" />
            <span>{{ tool.name }}</span>
            <v-icon name="fa-plus" aria-hidden="true" />
          </button>
          <div class="facts">
            <ToolHint v-model="hint" :tool="tool.name" :sources="tool.sources"
              :icon="tool.schoolLevels ? 'fa-graduation-cap' : tool.minimumAge"
              :label="tool.schoolLevels ? 'Niveaux scolaires' : tool.minimumAge + ' ans minimum'">
              <ul v-if="tool.schoolLevels" class="classes">
                <li v-for="row in tool.schoolLevels" :key="row.level">
                  <strong>{{ row.level }}</strong> · {{ row.classes }} ({{ row.ages }})
                </li>
              </ul>
              {{ tool.ageDetails }}
            </ToolHint>
            <ToolHint v-model="hint" :tool="tool.name" :icon="languageIcons[tool.language]"
              label="Interface en français ?">
              {{ tool.languageDetails }}
            </ToolHint>
            <ToolHint v-model="hint" :tool="tool.name" :icon="offerIcons[tool.offer]" :label="tool.offer" hide-title>
              {{ tool.offerDetails }}
            </ToolHint>
          </div>
        </div>
        <div v-show="expanded.has(tool.name)" :id="listId + '-' + index + '-' + i" class="sheet">
          <p>{{ tool.description }}</p>
          <ul class="features">
            <li v-for="feature of tool.features" :key="feature">{{ feature }}</li>
          </ul>
          <ul v-if="tool.schoolLevels" class="levels">
            <li v-for="row in tool.schoolLevels" :key="row.level">
              <strong>{{ row.classes }}</strong> · {{ row.activity }}
            </li>
          </ul>
          <p class="note"><strong>En famille</strong> · {{ tool.safety }}</p>
          <a class="visit" :href="tool.url">
            Voir {{ tool.name }} <v-icon name="ri-external-link-line" aria-hidden="true" />
          </a>
        </div>
      </li>
    </ul>
  </div>
  <p class="note">
    En France, quand un site demande l’autorisation d’utiliser des données personnelles,
    l’enfant de moins de 15 ans et son parent doivent donner leur accord ensemble.
  </p>
  <ul class="reminders">
    <li v-for="rule of guidelines" :key="rule.title">
      <strong>{{ rule.title }}</strong> {{ rule.description }}.
    </li>
  </ul>
</template>

<style scoped>
.filters { margin: 1.65rem 0 2rem; }
.filters span {
  font-family: 'NeuePlak-Light', sans-serif;
  font-size: .96rem;
  line-height: 1.35;
  display: inline-block;
  margin-left: .2rem;
  font-variant-numeric: tabular-nums;
}
.legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .75rem 1.4rem;
  padding-block: 1rem;
  border-block: 1px solid var(--line);
  list-style: none;
  font-size: .96rem;
}
.legend li { display: flex; }
.tools {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 4rem;
  animation: results .32s ease-out;
}
.tools > ul { container-type: inline-size; list-style: none; }
.tools > ul > li { border-bottom: 1px solid var(--line); }
.tool-row {
  position: relative;
  display: flex;
  align-items: center;
  padding: .85rem 2.65rem .85rem 0;
  gap: .75rem;
}
.tools .tool-toggle {
  display: flex;
  align-items: center;
  gap: .75rem;
  flex: 1;
  min-width: 0;
  border: none;
  border-radius: .4rem;
  font-size: 1.25rem;
  text-align: left;
  padding: 0;
}
.app-icon {
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 24%;
  object-fit: contain;
}
.app-icon:is([src$="/vittascience.png"], [src$="/comparia.png"]) {
  padding: .22rem;
  background: white;
}
.app-icon[src$="/createai.svg"] { background: white; }
.tool-toggle svg {
  position: absolute;
  right: 0;
  top: 50%;
  translate: 0 -50%;
  padding: .7rem;
  width: 2.6rem;
  height: 2.8rem;
  color: var(--page-accent);
  transition: transform .25s;
}
.tool-toggle[aria-expanded="true"] svg { transform: rotate(45deg); }
.tool-toggle:hover { text-decoration: underline; }
.facts {
  display: flex;
  align-items: center;
  gap: clamp(.2rem, .75vw, .65rem);
}
.classes { margin-bottom: .65rem; list-style: none; }
.classes li + li { margin-top: .2rem; }
.classes strong { font-family: 'NeuePlak-Bold', sans-serif; }
.sheet { font-size: 1.02rem; padding-bottom: 1.25rem; }
.features { margin-top: .5rem; padding-left: 1.25rem; }
.levels { list-style: none; }
.levels li { margin-top: .55rem; }
.visit {
  display: inline-flex;
  align-items: center;
  min-height: 2.8rem;
  gap: .45rem;
  margin-top: .4rem;
  color: var(--page-meta);
  text-decoration: underline;
  text-underline-offset: .2em;
}
.reminders {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  padding: 1.4rem 1.7rem 1.7rem;
  border-radius: 1.5rem;
  background: var(--card-bg-alt);
  margin-top: 2.6rem;
  list-style: none;
  font-size: 1rem;
}
.reminders strong { display: block; color: var(--page-accent); font-size: 1.15rem; }
@keyframes results { from { opacity: .45; translate: 0 .65rem; } }
@media (max-width: 800px) {
  .tools { grid-template-columns: 1fr; }
  .reminders { grid-template-columns: 1fr; }
}
@media (max-width: 30rem) {
  .legend { gap: .6rem 1rem; }
}
@container (max-width: 23rem) {
  .tools .tool-toggle { font-size: 1.05rem; gap: .45rem; }
  .app-icon { width: 1.875rem; height: 1.875rem; }
  .tool-row { gap: .3rem; }
}
@container (max-width: 21rem) {
  .tools .tool-toggle { font-size: 1rem; }
  .tool-row, .facts { gap: 0; }
}
@container (max-width: 19.25rem) {
  .tool-row { flex-direction: column; align-items: flex-start; padding-block: .5rem; }
  .facts { flex-wrap: wrap; margin-left: 1.95rem; }
  .tool-toggle svg { top: 1.9rem; }
}
</style>
