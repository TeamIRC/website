<script setup lang="ts">
import { responsiveImage } from '../images';

const props = defineProps<{ content: { images: string[] } }>();
</script>

<template>
  <div class="gallery">
    <img v-for="(img, i) in props.content.images" :key="i"
      :loading="i === 0 ? 'eager' : 'lazy'"
      v-bind="responsiveImage(img, i === 0 ? '100vw' : 'auto, 100vw', 344, 344)" alt="" />
  </div>
</template>

<style scoped>
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}
.gallery img {
  width: 100%;
  height: auto;
  border-radius: 0.5rem;
  object-fit: cover;
}
</style>
