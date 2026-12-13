<script setup lang="ts">
import { ref } from "vue";
import Footer2 from "./components/Footer2.vue";
import Navigation from "./components/Navigation.vue";

// Keep the partner logos out of the viewport until the first page has its layout.
const pageReady = ref(false);
</script>

<template>
  <Navigation />
  <router-view v-slot="{ Component }">
    <template v-if="Component">
        <KeepAlive>
            <Suspense @resolve="pageReady = true">
                <component :is="Component" :key="$route.path" />
                <template #fallback>
                    Chargement...
                </template>
            </Suspense>
        </KeepAlive>
    </template>
  </router-view>
  <Footer2 v-if="pageReady" />
</template>
