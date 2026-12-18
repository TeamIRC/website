<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import sitemap from "../pages/sitemap.json";
import DropdownMenu from "./DropdownMenu.vue";
import { useWindowScroll } from "@vueuse/core";

const isMenuOpen = ref(false);
const isDarkMode = ref(false);
const isNavVisible = ref(true);
const lastScrollY = ref(0);
const { y: scrollY } = useWindowScroll();

const socialLinks = [
  { icon: "fa-twitter", url: "https://x.com/parrainsdunum" },
  {
    icon: "fa-linkedin-in",
    url: "https://www.linkedin.com/company/parrainsdunum/",
  },
  { icon: "fa-instagram", url: "https://www.instagram.com/team_irc/" },
  {
    icon: "fa-facebook-f",
    url: "https://www.facebook.com/profile.php?id=100066600245148",
  },
];

const toggleMenu = () => { isMenuOpen.value = !isMenuOpen.value; };
const closeMenu = () => { isMenuOpen.value = false; };

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  document.documentElement.classList.toggle("dark");
};

const handleScroll = () => {
  const currentScrollY = scrollY.value;
  isNavVisible.value =
    currentScrollY < lastScrollY.value || currentScrollY < 50;
  lastScrollY.value = currentScrollY;
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<template>
  <nav
    :class="[
      'nav-container',
      { 'nav-hidden': !isNavVisible },
      { dark: isDarkMode },
    ]"
  >
    <!-- Logo -->
    <a href="/" class="logo">
      <img src="/LPDNLogo.svg" width="48" height="48" alt="Les Parrains du Numérique" />
    </a>

    <!-- Desktop Menu -->
    <nav id="nav-links" class="nav-links" :class="{ active: isMenuOpen }">
      <DropdownMenu :routes="sitemap.$r">
        <template #default="{ item, active }">
          <router-link :to="'/' + item.path" class="nav-button" @click="closeMenu">
            {{ item.title }}
            <div class="nav-button-line" :class="{ active }"></div>
          </router-link>
        </template>
        <template #folder="{ item, active }">
          <div class="nav-button">
            {{ item.title }}
            <div class="nav-button-line" :class="{ active }"></div>
          </div>  
        </template>
        <template #subitem="{ item, subItem }">
          <router-link :to="'/' + item.path + '/' + subItem.path" @click="closeMenu">
            <h3>{{ subItem.title }}</h3>
            <p>{{ subItem.description }}</p>
          </router-link>
        </template>
      </DropdownMenu>
      <!-- Adhesion Button -->
      <a href="#" class="adhesion-button">J'adhère !</a>
    </nav>

    <!-- Right Section -->
    <div class="nav-right">
      <!-- Social Icons -->
      <div class="social-icons">
        <a
          v-for="(social, index) in socialLinks"
          :key="index"
          :href="social.url"
          class="social-icon"
          target="_blank"
        >
          <v-icon :name="social.icon" />
        </a>
      </div>

      <!-- Dark Mode Toggle -->
      <button @click="toggleDarkMode" class="theme-toggle">
        <v-icon :name="isDarkMode ? 'fa-sun' : 'fa-moon'" />
      </button>

      <!-- Mobile Menu Toggle -->
      <button class="mobile-menu-toggle" @click="toggleMenu" aria-controls="nav-links"
        :aria-expanded="isMenuOpen" :aria-label="isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'">
        <v-icon :name="isMenuOpen ? 'fa-times' : 'fa-bars'" />
      </button>
    </div>
  </nav>
</template>

<style scoped>
.nav-container {
  display: flex;
  padding: 1rem 2rem;
  max-width: 100vw !important;
  top: 0;
  left: 0;
  width: 100%;
  background-color: var(--nav-bg);
  box-shadow: 0 2px 10px var(--nav-box);
  z-index: 1;
  transition: transform 0.3s ease;
  box-sizing: border-box;
  font-family: "NeuePlak-Bold";
  font-weight: bold;
  font-style: normal;
}

.nav-container > * {
  flex: 0.5;
}

.nav-hidden {
  transform: translateY(-100%);
}

.logo {
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
}

.logo img {
  height: 100%;
  transition: transform 0.3s ease;
}

.logo:hover img {
  transform: scale(1.1);
}

.nav-links {
  display: flex;
  flex: 2;
  justify-content: center;
  gap: 2rem;
  height: 48px;
}

.nav-button {
  color: var(--nav-item);
  font-size: 0.9rem;
  cursor: pointer;
  user-select: none;
  text-decoration: none;
}

.nav-button-line {
  position: relative;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: var(--nav-item-ul);
  transform: translateX(-50%);
  transition: width 0.3s ease;
}

.nav-button-line.active {
  width: 100%;
}

:deep(.overlay) {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  min-width: 384px;
  left: 50%;
  translate: -50%;
  padding: 1rem;
  background: var(--menu-bg);
  border-radius: 8px;
  box-shadow: 0 4px 20px var(--menu-box);
  transform: translateY(20px);
  transition: all 0.3s ease;
}

:deep(.overlay.active) {
  transform: translateY(0);
}

:deep(.subitem) {
  text-align: left;
}

.subitem h3 {
  display: inline-block;
  position: relative;
  margin-bottom: 0.5rem;
  color: var(--menu-item);
  font-size: 1rem;
}

.subitem h3::after {
  content: "";
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 30px;
  height: 2px;
  background: var(--menu-bg-hover);
  transition: width 0.3s ease;
}

.subitem:hover h3::after {
  width: 100%;
}

.subitem a {
  text-decoration: none;
}

.subitem p {
  color: var(--menu-item-desc);
  font-size: 0.85rem;
  line-height: 1.4;
}

.nav-right {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1.5rem;
}

.social-icons {
  display: flex;
  gap: 0.5rem;
}

.social-icon {
  color: var(--nav-item);
  transition: all 0.3s ease;
  position: relative;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.social-icon::before {
  background: var(--nav-item);
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  transform: scale(0);
  transition: transform 0.3s ease;
}

.social-icon:hover {
  color: var(--nav-item-hover);
}

.social-icon:hover::before {
  transform: scale(1);
}

.social-icon svg {
  z-index: 1;
}

.theme-toggle {
  background: var(--nav-bg);
  color: var(--nav-item);
  border: none;
  border-radius: 50%;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-toggle:hover {
  background: var(--nav-item);
  color: var(--nav-item-hover);
  transform: rotate(180deg);
}

.adhesion-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border: none;
  box-sizing: border-box;
  width: 128px;
  background: var(--cta-bg);
  color: var(--cta-text);
  font-weight: 500;
  overflow: hidden;
  z-index: 1;
  border-radius: 32px;
  transition: transform 0.3s ease;
  text-decoration: none;
  font-size: 18px;
  padding: 0 0 4px 0;
  animation-name: pop;
  animation-duration: 3s;
  animation-iteration-count: infinite;
}

@keyframes pop {
  0% {transform: scale(1);}
  50% {transform: scale(1.05);}
  100% {transform: scale(1);}
}

.adhesion-button:hover {
  animation-name: none;
  transform: scale(1.1);
}

.mobile-menu-toggle {
  display: none;
  background: none;
  border: none;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 1.5rem;
  z-index: 1;
  color: var(--br1-dk-5);
}

/* Mobile Styles */
@media (max-width: 1024px) {
  :deep(.overlay) {
    min-width: 400px;
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  :global(body:has(.nav-links.active)) {
    overflow: hidden;
  }

  .nav-container {
    /* Keep the off-screen menu from widening the viewport as the header slides away. */
    overflow-x: clip;
  }

  .nav-links {
    position: fixed;
    top: 80px;
    right: -100%;
    height: calc(100dvh - 80px);
    justify-content: flex-start;
    width: 100%;
    background: var(--nav-mobile-bg);
    flex-direction: column;
    padding: 2rem;
    margin: 0;
    transition: right 0.3s ease;
    overflow-y: auto;
  }

  .nav-links.active {
    right: 0;
  }

  .nav-links .adhesion-button {
    flex: 0 0 48px;
    align-self: center;
  }

  .mobile-menu-toggle {
    display: block;
  }

  .social-icons {
    display: none;
  }

  .nav-item {
    width: 100%;
  }

  :deep(.overlay) {
    position: static;
    min-width: 100%;
    transform: none;
    box-shadow: none;
    padding: 1rem 0;
    margin-top: 1rem;
    opacity: 1;
    visibility: visible;
    translate: 0px;
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}
</style>
