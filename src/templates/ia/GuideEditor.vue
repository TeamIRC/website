<script setup lang="ts">
import type guide from '../../pages/ressources/ia.json';
import type ethicsData from '../../pages/ressources/ia-ethics.json';
import type toolsData from '../../pages/ressources/ia-tools.json';
import type adviceData from '../../pages/ressources/ia-recommendations.json';
import { languageIcons, offerIcons } from './ToolIndicator.vue';

const props = defineProps<{
  draft: typeof guide.content;
  ethics: typeof ethicsData;
  tools: typeof toolsData;
  advice: typeof adviceData;
}>();

const lists = {
  'Pièges à éviter': props.ethics.warnings,
  'Conseils de sécurité': props.tools.guidelines,
  'Bons réflexes': props.advice.practices,
  'Limites à connaître': props.advice.warnings,
  'Règles d’or': props.ethics.rules,
};
</script>

<template>
  <div class="guide-editor">
    <h1 tabindex="-1">Modifier le guide en famille</h1>
    <details open>
      <summary>Introduction</summary>
      <label>Titre <input v-model="draft.title" /></label>
      <label>Seconde ligne <input v-model="draft.accent" /></label>
      <label>Introduction <textarea v-model="draft.intro" /></label>
    </details>
    <details>
      <summary>Définitions et éthique</summary>
      <label>Intelligence artificielle <textarea v-model="ethics.definition" /></label>
      <label>Éthique <textarea v-model="ethics.introduction" /></label>
      <fieldset v-for="(topic, i) of ethics.topics" :key="i">
        <legend>{{ topic.label }}</legend>
        <label>Thème <input v-model="topic.label" /></label>
        <label>Titre <input v-model="topic.title" /></label>
        <label>Description <textarea v-model="topic.description" /></label>
        <label v-for="(_, j) of topic.tips" :key="j">Conseil {{ j + 1 }} <textarea v-model="topic.tips[j]" /></label>
      </fieldset>
    </details>
    <details>
      <summary>Fiches des outils</summary>
      <label>Dernière vérification <input type="date" v-model="tools.reviewedOn" /></label>
      <fieldset v-for="(tool, i) of tools.items" :key="i">
        <legend>{{ tool.name }}</legend>
        <label>Nom <input v-model="tool.name" /></label>
        <label>Lien <input type="url" v-model="tool.url" /></label>
        <label>Description <textarea v-model="tool.description" /></label>
        <template v-if="tool.schoolLevels">
          <fieldset v-for="(row, j) of tool.schoolLevels" :key="j">
            <legend>Niveau scolaire {{ j + 1 }}</legend>
            <label>Niveau <input v-model="row.level" /></label>
            <label>Classes <input v-model="row.classes" /></label>
            <label>Âges indicatifs <input v-model="row.ages" /></label>
            <label>Activité <textarea v-model="row.activity" /></label>
          </fieldset>
        </template>
        <label v-else>Âge minimum <input type="number" min="1" v-model="tool.minimumAge" /></label>
        <label>Conditions d’utilisation <textarea v-model="tool.ageDetails" /></label>
        <fieldset v-for="(source, j) of tool.sources" :key="j">
          <legend>Source sur l’âge ou le niveau scolaire {{ j + 1 }}</legend>
          <label>Libellé <input v-model="source.label" /></label>
          <label>Lien <input type="url" v-model="source.url" /></label>
        </fieldset>
        <fieldset v-if="tool.ageChange">
          <legend>Changement des conditions</legend>
          <label>Date d’entrée en vigueur <input type="date" v-model="tool.ageChange.from" /></label>
          <label>Nouvel âge minimum <input type="number" min="1" v-model="tool.ageChange.minimumAge" /></label>
          <label>Nouvelles conditions <textarea v-model="tool.ageChange.ageDetails" /></label>
        </fieldset>
        <label>Langue affichée
          <select v-model="tool.language">
            <option v-for="(_, label) in languageIcons" :key="label">{{ label }}</option>
          </select>
        </label>
        <label>Interface en français <textarea v-model="tool.languageDetails" /></label>
        <label>Offre affichée
          <select v-model="tool.offer">
            <option v-for="(_, label) in offerIcons" :key="label">{{ label }}</option>
          </select>
        </label>
        <label>Version gratuite <textarea v-model="tool.offerDetails" /></label>
        <label>Conseil <input v-model="tool.safety" /></label>
        <label v-for="(_, j) of tool.categories" :key="j">
          Catégorie {{ j + 1 }} <input v-model="tool.categories[j]" />
        </label>
        <label v-for="(_, j) of tool.features" :key="j">
          Fonction {{ j + 1 }} <input v-model="tool.features[j]" />
        </label>
      </fieldset>
    </details>
    <details v-for="(items, title) in lists" :key="title">
      <summary>{{ title }}</summary>
      <fieldset v-for="(item, i) of items" :key="i">
        <legend>{{ item.title }}</legend>
        <label>Titre <input v-model="item.title" /></label>
        <label>Description <textarea v-model="item.description" /></label>
      </fieldset>
    </details>
    <details>
      <summary>Coin des parents</summary>
      <fieldset v-for="(item, i) of [...advice.ages, ...advice.parents]" :key="i">
        <legend>{{ item.title }}</legend>
        <label>Titre <input v-model="item.title" /></label>
        <label>Description <textarea v-model="item.description" /></label>
        <template v-if="'actions' in item">
          <label v-for="(_, j) of item.actions" :key="j">Action {{ j + 1 }} <input v-model="item.actions[j]" /></label>
        </template>
        <template v-else>
          <label>Activité <textarea v-model="item.activity" /></label>
          <label v-for="(_, j) of item.recommendations" :key="j">
            Conseil {{ j + 1 }} <input v-model="item.recommendations[j]" />
          </label>
        </template>
      </fieldset>
    </details>
    <details>
      <summary>Quiz</summary>
      <fieldset v-for="(q, i) of draft.questions" :key="i">
        <legend>Question {{ i + 1 }}</legend>
        <label>Énoncé <textarea v-model="q.question" /></label>
        <label v-for="(_, j) of q.choices" :key="j">Choix {{ j + 1 }} <input v-model="q.choices[j]" /></label>
        <label>Bonne réponse
          <select v-model="q.answer">
            <option v-for="(_, j) of q.choices" :key="j" :value="j">{{ j + 1 }}</option>
          </select>
        </label>
        <label>Explication <textarea v-model="q.explanation" /></label>
      </fieldset>
    </details>
  </div>
</template>

<style scoped>
.guide-editor { max-width: 52rem; margin: auto; padding: 1rem; }
h1, summary, legend { font-family: var(--bold); }
summary { font-size: 1.25rem; padding: .8rem 0; cursor: pointer; color: var(--page-link); }
fieldset { padding: 1rem; min-width: 0; margin-top: 1rem; }
input, textarea, select {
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
</style>
