<script setup lang="ts">
import { ref, watch } from "vue";
import { responsiveImage } from '../images';
import Editor from '../components/Editor.vue';
import ListBase from '../components/ListBase.vue';
import { Card, ListContent } from "../types";
const props = defineProps<{
	content: ListContent<Card>,
	edit: boolean
}>();
const emits = defineEmits<{ (event: "modified", template: string, content: ListContent<Card>): void }>();
const list = ref(structuredClone(props.content));
// With object-fit: cover, the fixed card height sets the minimum photo width.
const cardSizes = '(max-width: 768px) 456px, (min-width: 1280px) 610px, max(554px, 50vw - 30px)';
function cardImage(path: string) {
  const src = path.startsWith('/') ? path : new URL(path, import.meta.url).href;
  return responsiveImage(src, cardSizes, 610, 346);
}
watch(
    () => props.edit,
    () => {
      if (JSON.stringify(list.value.items) !== JSON.stringify(props.content.items))
        emits("modified", "cards", list.value);
    }
);
</script>

<template>
  <section class="mission-section">
    <ListBase
      :edit="edit"
      :items="content.items"
      :empty-item="{}"
    >
      <template #editor="{ index }">
        <input type="text" v-model="list.items[index].image" />
        <input type="text" v-model="list.items[index].title" />
        <input type="checkbox" v-model="list.items[index].isBlue" />
        <Editor v-model="list.items[index].content" />
      </template>
      <template #item="{ item, index }">
        <div class="card" :class="{ 'blue-card': item.isBlue }">
          <h2 v-if="item.title" class="card-title">{{ item.title }}</h2>
          <img
            v-if="item.image"
            :loading="index === 0 ? 'eager' : 'lazy'"
            :fetchpriority="index === 0 ? 'high' : undefined"
            v-bind="cardImage(item.image)"
            class="card-image"
            alt="Image illustration"
          />
          <div v-if="item.content" v-html="item.content" class="card-content"></div>
        </div>
      </template>
    </ListBase>
  </section>
</template>

<style scoped>
.mission-section {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

:deep(.list) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
  max-width: 1440px;
  width: 100%;
}

:deep(.list > div) {
  display: unset;
}

.card {
  position: relative;
  border-radius: 1rem;
  overflow: hidden;
  height: 364px;
  background-color: var(--card-bg);
  border: 1px var(--card-bg) solid;
  box-shadow: 0 0 #0000, 0 0 #0000, 0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1);
}

.card-image {
  width: 100%;
  height: 100%;
  padding: 0.5rem;
  object-fit: cover;
  border-radius: 1rem;
}

.blue-card {
  background-color: var(--card-bg-alt);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 1rem;
}

.card-title {
  font-family: "NeuePlak-Bold", sans-serif;
  margin-bottom: 0.5rem;
  text-decoration: underline;
}

@media (max-width: 768px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }

  .card {
    height: 300px;
  }

  .mission-title {
    font-size: 2rem;
  }
}
</style>
