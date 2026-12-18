<script setup lang="ts">
import { onMounted, ref, toRaw, watch } from 'vue';
import Editor from '../components/Editor.vue';

interface Article {
  title: string;
  authors: string;
  intro: string;
  sections: Array<{
    id: string;
    title: string;
    body: string;
    figure?: { src: string; alt: string; caption: string; width: number; height: number };
  }>;
}

const props = defineProps<{ content: Article; edit: boolean }>();
const emit = defineEmits<{
  (event: 'modified', template: string, content: Article): void;
}>();
const article = ref(structuredClone(toRaw(props.content)));

watch(() => props.edit, editing => {
  if (!editing && JSON.stringify(article.value) !== JSON.stringify(props.content)) {
    emit('modified', 'ResearchArticle', toRaw(article.value));
  }
});

onMounted(() => {
  const section = article.value.sections.find(s => '#' + s.id === location.hash);
  if (section) document.getElementById(section.id)?.scrollIntoView();
  else window.scrollTo(0, 0);
});
</script>

<template>
  <article class="research">
    <div v-if="edit" class="article-editor">
      <label>Titre<input v-model="article.title" /></label>
      <label>Auteurs<input v-model="article.authors" /></label>
      <label>Introduction<textarea v-model="article.intro" rows="4" /></label>
      <fieldset v-for="section in article.sections" :key="section.id">
        <legend>{{ section.title }}</legend>
        <label>Titre de la section<input v-model="section.title" /></label>
        <Editor v-model="section.body" />
        <template v-if="section.figure">
          <label>Illustration<input v-model="section.figure.src" /></label>
          <label>Texte alternatif<input v-model="section.figure.alt" /></label>
          <label>Légende<input v-model="section.figure.caption" /></label>
        </template>
      </fieldset>
    </div>
    <template v-else>
      <header>
        <p class="category">Dossier de recherche et développement</p>
        <h2>{{ article.title }}</h2>
        <p class="authors">{{ article.authors }}</p>
        <p class="intro">{{ article.intro }}</p>
      </header>
      <div class="reading-layout">
        <nav aria-label="Sommaire du dossier">
          <h2>Sommaire</h2>
          <ol>
            <li v-for="section in article.sections" :key="section.id">
              <a :href="'#' + section.id">{{ section.title }}</a>
            </li>
          </ol>
        </nav>
        <div class="chapters">
          <section v-for="section in article.sections" :key="section.id" :aria-labelledby="section.id">
            <h2 :id="section.id" tabindex="-1">{{ section.title }}</h2>
            <div class="body" v-html="section.body"></div>
            <figure v-if="section.figure">
              <a :href="section.figure.src" target="_blank" rel="noopener">
                <img :src="section.figure.src" :alt="section.figure.alt" loading="lazy"
                  :width="section.figure.width" :height="section.figure.height" />
                Agrandir l’illustration ↗
              </a>
              <figcaption>{{ section.figure.caption }}</figcaption>
            </figure>
          </section>
        </div>
      </div>
    </template>
  </article>
</template>

<style scoped>
.research {
  padding: 0 clamp(.5rem, 3vw, 3rem);
  text-align: left;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.research h2 {
  padding: 0;
  color: var(--page-accent);
  font: clamp(1.45rem, 2.4vw, 2rem)/1.2 'NeuePlak-Bold', sans-serif;
  text-wrap: balance;
  scroll-margin-top: 6rem;
}
header { max-width: 54rem; margin: 0 auto 2.5rem; text-align: center; }
.category { color: var(--page-accent); font: 1rem 'NeuePlak-Bold', sans-serif; margin-bottom: .75rem; }
.authors { margin-top: .75rem; text-wrap: balance; }
.intro { font-size: 1.15rem; text-wrap: pretty; }
.reading-layout {
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) minmax(0, 48rem);
  justify-content: center;
  align-items: start;
  gap: clamp(2rem, 5vw, 5rem);
}
nav { position: sticky; top: 6rem; padding: 1.5rem; background: var(--card-bg-alt); border-radius: 1rem; }
.research nav h2 { font-size: 1.25rem; }
nav ol { margin: 1rem 0 0; padding-left: 1.5rem; list-style-type: decimal-leading-zero; }
nav li { padding-left: .4rem; line-height: 1.35; }
nav a { display: block; padding-block: .45rem; color: var(--page-link); }
section + section { margin-top: 2.25rem; padding-top: 2.25rem; border-top: 1px solid var(--page-meta); }
.body { margin-top: 1rem; font-size: 1.06rem; }
.body :deep(h3) { font: 1.25rem/1.3 'NeuePlak-Bold', sans-serif; margin: 1.6rem 0 .6rem; }
.body :deep(strong) { font-family: 'NeuePlak-Bold', sans-serif; }
.body :deep(ul), .body :deep(ol) { margin: 1rem 0; padding-left: 1.5rem; }
.body :deep(li + li) { margin-top: .55rem; }
.body :deep(blockquote) {
  margin: 1.25rem 0;
  border-left: .3rem solid var(--page-link);
  background: var(--card-bg-alt);
  padding: 1rem 1.25rem;
}
.body :deep(a), figure a { color: var(--page-accent); text-decoration: underline; text-underline-offset: .15em; }
figure { margin: 1.5rem 0 0; }
figure img { display: block; width: 100%; height: auto; border-radius: .75rem; margin-bottom: .5rem; }
figcaption { font-size: .95rem; }
.article-editor, fieldset { display: grid; gap: 1rem; padding: 1rem; min-width: 0; }
input, textarea { width: 100%; padding: .5rem; font: inherit; }
@media (max-width: 820px), (max-height: 590px) {
  .reading-layout { grid-template-columns: minmax(0, 48rem); }
  nav { position: static; }
}
</style>
