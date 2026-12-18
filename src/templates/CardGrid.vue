<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { responsiveImage } from '../images';
import GameCover from '../components/GameCover.vue';
import type { CardGridContent } from '../types';

const props = defineProps<{
  content: CardGridContent;
  edit: boolean;
}>();

const emit = defineEmits<{ 
  (event: "modified", template: string, content: any): void 
}>();

const grid = ref(structuredClone(props.content));
const selectedCategory = ref('Tous');

const gridClasses = computed(() => {
  const cols = grid.value.columns || 3;
  return `grid-cols-${cols}`;
});

const themeClasses = computed(() => {
  switch (grid.value.theme) {
    case 'warning':
      return 'warning-theme';
    case 'success':
      return 'success-theme';
    case 'info':
      return 'info-theme';
    case 'projects':
      return 'projects-theme';
    case 'brochures':
      return 'brochures-theme';
    case 'games':
      return 'games-theme';
    default:
      return '';
  }
});

// Filtrer les items
const filteredItems = computed(() => {
  if (selectedCategory.value === 'Tous') {
    return grid.value.items;
  }
  return grid.value.items.filter(item => 
    item.categories?.includes(selectedCategory.value)
  );
});

// Écouter les événements de filtre
const handleFilterChange = (event: CustomEvent) => {
  selectedCategory.value = event.detail.filter;
};

onMounted(() => {
  window.addEventListener('filter-changed', handleFilterChange as EventListener);
});

onUnmounted(() => {
  window.removeEventListener('filter-changed', handleFilterChange as EventListener);
});

watch(
  () => props.edit,
  () => {
    if (JSON.stringify(grid.value) !== JSON.stringify(props.content)) {
      emit("modified", "CardGrid", grid.value);
    }
  }
);

const addItem = () => {
  grid.value.items.push({
    title: 'Nouvel élément',
    description: 'Description ici...'
  });
};

const removeItem = (index: number) => {
  grid.value.items.splice(index, 1);
};
</script>

<template>
  <section class="card-grid-section" :class="themeClasses">
    <div v-if="edit" class="card-grid-edit">
      <input v-model="grid.title" placeholder="Titre de la section" />
      <input v-model="grid.subtitle" placeholder="Sous-titre" />
      <select v-model="grid.theme">
        <option value="default">Par défaut</option>
        <option value="warning">Avertissement</option>
        <option value="success">Succès</option>
        <option value="info">Info</option>
        <option value="projects">Projets</option>
        <option value="brochures">Brochures PDF</option>
        <option value="games">Jeux</option>
      </select>
      <input type="number" v-model="grid.columns" min="1" max="6" placeholder="Colonnes" />
      <template v-if="grid.theme === 'brochures'">
        <input v-model="grid.catalogUrl" placeholder="URL du catalogue complet" />
        <input v-model="grid.catalogInfo" placeholder="Format, nombre de pages et taille du catalogue" />
      </template>
      
      <div v-for="(item, index) in grid.items" :key="index" class="item-edit">
        <input v-model="item.icon" placeholder="Icone" />
        <input v-model="item.logo" placeholder="URL du logo" />
        <input v-model="item.topic" placeholder="Thème" />
        <input v-model="item.title" placeholder="Titre" />
        <textarea v-model="item.description" placeholder="Description" />
        <input v-model="item.image" :placeholder="grid.theme === 'games' ? 'URL du bandeau' : 'URL de l’image'" />
        <input v-if="grid.theme === 'games'" v-model="item.cover" placeholder="URL de la jaquette" />
        <input v-model="item.color" placeholder="Couleur" />
        <template v-if="grid.theme === 'projects'">
          <fieldset v-for="(link, i) in item.links" :key="i">
            <legend>Lien {{ i + 1 }}</legend>
            <input v-model="link.label" placeholder="Libellé du lien" />
            <input v-model="link.url" placeholder="Chemin de la page" />
            <button type="button" @click="item.links?.splice(i, 1)">Supprimer ce lien</button>
          </fieldset>
          <button type="button" @click="(item.links ??= []).push({ label: '', url: '' })">Ajouter un lien</button>
        </template>
        <input v-else v-model="item.url" placeholder="URL" />
        <input v-model="item.ageRange" placeholder="Tranche d'âge" />
        <input v-model="item.safety" placeholder="Sécurité" />
        <button @click="removeItem(index)" class="remove-btn">Supprimer</button>
      </div>
      <button @click="addItem" class="add-btn">+ Ajouter un élément</button>
    </div>
    
    <div v-else class="card-grid-content">
      <div v-if="grid.title || grid.subtitle" class="section-header">
        <h2 v-if="grid.title" class="section-title">{{ grid.title }}</h2>
        <p v-if="grid.subtitle" class="section-subtitle" v-html="grid.subtitle"></p>
      </div>
      
      <div v-if="grid.theme === 'brochures' && grid.catalogUrl" class="catalog">
        <div class="catalog-actions">
          <a :href="grid.catalogUrl" target="_blank" rel="noopener"
            :aria-label="`Lire les ${grid.items.length} brochures (nouvel onglet)`">
            Lire les {{ grid.items.length }} brochures <span aria-hidden="true">↗</span>
          </a>
          <a :href="grid.catalogUrl" download>
            <v-icon name="fa-download" aria-hidden="true" />
            Télécharger les {{ grid.items.length }} brochures
          </a>
        </div>
        <p v-if="grid.catalogInfo">{{ grid.catalogInfo }}</p>
      </div>

      <div :class="['grid', gridClasses]">
        <div
          v-for="(item, index) in filteredItems"
          :key="index"
          class="card"
        >
          <!-- Aperçu de la brochure -->
          <div v-if="grid.theme === 'brochures'" class="brochure-header">
            <img v-if="item.image" :src="item.image" width="460" height="650" alt="" />
            <h2 class="card-title">{{ item.title }}</h2>
            <p class="card-topic">{{ item.topic }}</p>
          </div>
          <template v-else-if="grid.theme === 'games'">
            <GameCover v-if="item.image" :title="item.title" :banner="item.image"
              :logo="item.logo" :cover="item.cover" :lazy="index >= 2" />
            <h2 class="card-title">{{ item.title }}</h2>
          </template>
          <!-- En-tête de carte avec couleur -->
          <div v-else-if="item.color" :class="['color-header', `gradient-${item.color}`]">
            <div class="tool-meta">
              <div class="tool-name-wrapper">
                <span v-if="item.icon" class="tool-icon">{{ item.icon }}</span>
                <span class="tool-name">{{ item.title }}</span>
              </div>
              <span v-if="item.ageRange" class="tool-age">{{ item.ageRange }}</span>
            </div>
            <div v-if="item.categories" class="tool-categories">
              <span
                v-for="(cat, catIndex) in item.categories"
                :key="catIndex"
                class="category-tag"
              >
                {{ cat }}
              </span>
            </div>
          </div>
          
          <!-- En-tête simple pour les cartes sans couleur -->
          <div v-else class="simple-header">
            <img v-if="item.logo" :src="item.logo" class="card-logo" alt="" loading="lazy" />
            <div v-else-if="item.icon" class="card-icon">{{ item.icon }}</div>
            <div v-if="item.topic" class="card-topic">{{ item.topic }}</div>
            <h3 class="card-title">{{ item.title }}</h3>
          </div>
          
          <!-- Image optionnelle -->
          <img v-if="item.image && grid.theme !== 'brochures' && grid.theme !== 'games'" :loading="index === 0 ? 'eager' : 'lazy'"
            v-bind="responsiveImage(item.image, index === 0 ? '100vw' : 'auto, 100vw', 379, 200)"
            :alt="item.title" class="card-image" />
          
          <!-- Description -->
          <p class="card-description">{{ item.description }}</p>
          
          <!-- Fonctionnalités -->
          <div v-if="item.features" class="tool-features">
            <h3 v-if="grid.theme === 'games'">Thèmes abordés</h3>
            <h4 v-else>Fonctionnalités :</h4>
            <div class="feature-tags">
              <span v-for="(feature, fIndex) in item.features" :key="fIndex" class="feature-tag">
                {{ feature }}
              </span>
            </div>
          </div>
          
          <!-- Conseils -->
          <div v-if="item.tips" class="topic-tips">
            <h4>✅ Bonnes pratiques :</h4>
            <ul>
              <li v-for="(tip, tipIndex) in item.tips" :key="tipIndex">
                <span class="bullet"></span>
                {{ tip }}
              </li>
            </ul>
          </div>
          
          <!-- Recommandations -->
          <div v-if="item.recommendations" class="recommendations">
            <ul>
              <li v-for="(rec, recIndex) in item.recommendations" :key="recIndex">
                <span class="bullet"></span>
                {{ rec }}
              </li>
            </ul>
          </div>
          
          <!-- Actions -->
          <div v-if="item.actions" class="parent-actions">
            <div v-for="(action, actionIndex) in item.actions" :key="actionIndex" class="action-item">
              <span class="action-icon">❤️</span>
              {{ action }}
            </div>
          </div>
          
          <!-- Sécurité -->
          <div v-if="item.safety" class="tool-safety">
            <span class="safety-badge">🛡️ {{ item.safety }}</span>
          </div>
          
          <!-- Lien -->
          <div v-if="grid.theme === 'brochures' && item.url" class="brochure-actions">
            <a :href="item.url" target="_blank" rel="noopener"
              :aria-label="`Lire le PDF – ${item.title} (nouvel onglet)`">
              Lire le PDF <span aria-hidden="true">↗</span>
            </a>
            <a :href="item.url" download :aria-label="`Télécharger – ${item.title}`">
              Télécharger <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div v-else-if="item.links?.length" class="card-links">
            <RouterLink v-for="link in item.links" :key="link.url" :to="link.url">
              {{ link.label }} <span aria-hidden="true">→</span>
            </RouterLink>
          </div>
          <a v-else-if="item.url" :href="item.url" target="_blank" class="tool-link">
            Découvrir →
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-title {
  font-family: 'NeuePlak-Bold', sans-serif;
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: var(--page-title);
}

.section-subtitle {
  font-size: 1.1rem;
  color: var(--page-txt);
  max-width: 700px;
  margin: 0 auto;
}

/* Grille responsive */
.grid {
  --grid-columns: 3;
  --grid-gap: 2rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--grid-gap);
  max-width: 1200px;
  margin: 0 auto;
}

.grid-cols-1 { --grid-columns: 1; }
.grid-cols-2 { --grid-columns: 2; }
.grid-cols-3 { --grid-columns: 3; }
.grid-cols-4 { --grid-columns: 4; }

/* Carte */
.card {
  flex: 0 0 calc((100% - (var(--grid-columns) - 1) * var(--grid-gap)) / var(--grid-columns));
  min-width: 0;
  background-color: var(--card-bg-alt);
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 15px -6px var(--shadow-soft);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 25px -10px var(--shadow-strong);
}

/* En-têtes de carte avec gradient */
.color-header {
  padding: 1.5rem;
  color: var(--white);
}

.gradient-blue { background: linear-gradient(135deg, var(--gradient-blue-start) 0%, var(--gradient-blue-end) 100%); }
.gradient-purple { background: linear-gradient(135deg, var(--gradient-purple-start) 0%, var(--gradient-purple-end) 100%); }
.gradient-green { background: linear-gradient(135deg, var(--gradient-green-start) 0%, var(--gradient-green-end) 100%); }
.gradient-orange { background: linear-gradient(135deg, var(--gradient-orange-start) 0%, var(--gradient-orange-end) 100%); }
.gradient-red { background: linear-gradient(135deg, var(--gradient-red-start) 0%, var(--gradient-red-end) 100%); }
.gradient-pink { background: linear-gradient(135deg, var(--gradient-pink-start) 0%, var(--gradient-pink-end) 100%); }
.gradient-gray { background: linear-gradient(135deg, var(--gradient-gray-start) 0%, var(--gradient-gray-end) 100%); }

.tool-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.tool-name-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tool-icon {
  font-size: 1.5rem;
}

.tool-name {
  font-family: 'NeuePlak-Bold', sans-serif;
  font-size: 1.5rem;
}

.tool-age {
  background-color: var(--br2-dk-4);
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.85rem;
  white-space: nowrap;
}

.tool-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.category-tag {
  background-color: var(--br2-dk-4);
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
}

/* En-tête simple */
.simple-header {
  padding: 1.5rem 1.5rem 0 1.5rem;
}

.card-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.card-logo {
  display: block;
  height: 3.5rem;
  max-width: 100%;
  object-fit: contain;
  border-radius: .5rem;
  margin: 0 auto 1rem;
}

.card-topic {
  color: var(--page-accent);
  font: .9rem 'NeuePlak-Bold', sans-serif;
  margin-bottom: .5rem;
}

.card-links {
  display: grid;
  gap: .75rem;
  margin: 0 1.5rem 1.5rem;
}

.card-links a { color: var(--page-link); }

.projects-theme {
  padding-inline: clamp(0rem, 5vw - 1.5rem, 1rem);
}

.projects-theme .section-title {
  font-size: clamp(1.5rem, 3vw, 2rem);
  color: var(--page-accent);
  padding-bottom: 0;
  text-wrap: balance;
}

.projects-theme .section-header { margin-bottom: 2rem; }
.projects-theme .section-subtitle { line-height: 1.5; text-wrap: pretty; }
.projects-theme .card-description { white-space: pre-line; text-align: left; }
.projects-theme .card:has(.card-topic) { text-align: left; }
.projects-theme .simple-header:has(.card-topic) .card-logo {
  float: right;
  margin: 0 0 .5rem 1rem;
}
.projects-theme .card-topic + .card-title { font-size: 2rem; }

.card-title {
  font-family: 'NeuePlak-Bold', sans-serif;
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--page-title);
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  margin: 0 1.5rem;
  border-radius: 0.5rem;
}

.card-description {
  padding: 0 1.5rem;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  color: var(--page-txt);
  flex-grow: 1;
}

.catalog {
  margin-bottom: 2rem;
  font-size: .95rem;
  color: var(--page-meta);
  text-wrap: balance;
}

.catalog-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: .75rem;
  margin-bottom: .6rem;
}

.catalog-actions a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .75rem;
  padding: .9rem 1rem;
  border-radius: .75rem;
  background: var(--page-link);
  color: var(--card-bg-alt);
  font-size: 1.1rem;
}

.catalog-actions a[download] {
  background: var(--cta-bg);
  color: var(--cta-text);
}

@media (max-width: 560px) {
  .catalog-actions a {
    width: min(100%, 20rem);
  }
}

.brochures-theme .grid {
  --grid-gap: 1.5rem;
  padding-inline: clamp(0rem, 5vw - 1.5rem, 1rem);
}

.brochures-theme .card {
  flex: 1 1 19rem;
  max-width: 26rem;
}

.brochure-header img {
  display: block;
  width: auto;
  height: clamp(12rem, 26vh, 16rem);
  margin: 1.5rem auto;
  box-shadow: 0 5px 14px -4px var(--shadow-strong);
}

.brochure-header .card-title {
  padding: 0 1rem;
  margin-bottom: .5rem;
  color: var(--page-accent);
  text-wrap: balance;
}

@media (min-width: 700px) {
  .brochure-header .card-title {
    display: grid;
    align-items: center;
    min-height: 2lh;
  }
}

.brochures-theme .card-description {
  margin-top: .5rem;
  text-align: left;
  text-wrap: pretty;
}

.brochure-actions {
  display: flex;
  flex-wrap: wrap;
  gap: .75rem;
  padding: 0 1.5rem 1.5rem;
}

.brochure-actions a {
  flex: 1 0 auto;
  padding: .8rem .6rem;
  border: 1px solid var(--page-link);
  border-radius: .5rem;
  color: var(--page-link);
}

.brochure-actions a:first-child {
  background: var(--page-link);
  color: var(--card-bg-alt);
}

.games-theme {
  padding-inline: clamp(0rem, 5vw - 1.5rem, 1rem);
  text-align: left;
}

.games-theme .card-title {
  padding: 1.25rem 1.5rem 0;
  margin-bottom: .5rem;
}

/* Fonctionnalités */
.tool-features {
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
}

.tool-features h3,
.tool-features h4 {
  font-weight: 600;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  color: var(--page-title);
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.feature-tag {
  background-color: var(--br2-lt-2);
  color: var(--feature-tag-text);
  padding: 0.4rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.85rem;
}

/* Conseils */
.topic-tips {
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
}

.topic-tips h4 {
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--page-title);
}

.topic-tips ul {
  list-style: none;
  padding: 0;
}

.topic-tips li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--page-txt);
}

.bullet {
  display: inline-block;
  width: 8px;
  height: 8px;
  background-color: var(--gre-dk-1);
  border-radius: 50%;
  margin-top: 0.5rem;
  flex-shrink: 0;
}

/* Recommandations */
.recommendations {
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
}

.recommendations ul {
  list-style: none;
  padding: 0;
}

.recommendations li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--page-txt);
}

/* Actions */
.parent-actions {
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--page-txt);
}

.action-icon {
  font-size: 1rem;
}

/* Sécurité */
.tool-safety {
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
}

.safety-badge {
  display: inline-block;
  background-color: var(--gre-lt-2);
  color: var(--gre-dk-4);
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
}

/* Lien */
.tool-link {
  display: block;
  margin: 0 1.5rem 1.5rem 1.5rem;
  text-align: center;
  background-color: var(--br2-lt-2);
  color: var(--page-title);
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.tool-link:hover {
  background-color: var(--br2-dk-2);
  color: var(--white);
}

/* Mode édition */
.card-grid-edit {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  background-color: var(--card-bg-alt);
  border-radius: 1rem;
  border: 2px dashed var(--br2-lt-3);
}

.item-edit {
  border: 1px solid var(--br2-lt-3);
  padding: 1rem;
  border-radius: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card-grid-edit input,
.card-grid-edit select,
.card-grid-edit textarea {
  padding: 0.75rem;
  border: 1px solid var(--br2-lt-3);
  border-radius: 0.5rem;
  font-family: 'NeuePlak-Light', sans-serif;
  font-size: 1rem;
  background-color: var(--page-bg);
  color: var(--page-txt);
}

.card-grid-edit textarea {
  min-height: 6rem;
  resize: vertical;
}

.remove-btn {
  background-color: var(--red-dk-2);
  color: var(--white);
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-family: 'NeuePlak-Light', sans-serif;
}

.add-btn {
  background-color: var(--gre-dk-1);
  color: var(--white);
  border: none;
  padding: 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-weight: 600;
  font-family: 'NeuePlak-Light', sans-serif;
}

@media (max-width: 768px) {
  .section-title {
    font-size: 2rem;
  }

  .grid {
    --grid-columns: 1;
  }

  .card-grid-edit {
    padding: 1rem;
  }
}
</style>
