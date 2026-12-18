<script lang="ts">
// Both guides can be cached by KeepAlive. Capture the site's title only once.
const siteTitle = document.title;
</script>

<script setup lang="ts">
import { ref, shallowRef, computed, onActivated, onDeactivated, onMounted } from "vue";
import { useRoute } from "vue-router";
import { usePreferredReducedMotion, useWindowScroll } from "@vueuse/core";
import { Base, default as templates } from "../templates";
import { savePage } from "../savePage";
import type { PageData, TemplateItem } from "../types";

const route = useRoute();
const { root, page, title } = route.meta;
const pageData = shallowRef((await import(`../pages/${root}/${page}.json`)).default as PageData);
const edit = ref(false);
localStorage.setItem('origin', route.fullPath);
const login = localStorage.getItem('login');
const isGuide = pageData.value.template === 'AiGuide' || pageData.value.template === 'CyberGuide';

if (isGuide) {
  const guideTitle = title + ' – ' + siteTitle;
  const setTitle = () => { document.title = guideTitle; };
  onMounted(setTitle);
  onActivated(setTitle);
  onDeactivated(() => {
    if (document.title === guideTitle) document.title = siteTitle;
  });
}

const pageElement = ref<HTMLElement>();
const { y: scrollY } = useWindowScroll();
const showBackToTop = computed(() => scrollY.value > 400);
const reducedMotion = usePreferredReducedMotion();

const scrollToTop = () => {
  pageElement.value?.querySelector('h1')?.focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: reducedMotion.value === "reduce" ? "auto" : "smooth",
  });
};

// Enhanced data handling for both single template and template arrays
const isTemplateArray = computed(() => {
	return pageData.value.templates && Array.isArray(pageData.value.templates) && pageData.value.templates.length > 0;
});

const templateItems = computed(() => {
	if (isTemplateArray.value) {
		return pageData.value.templates!;
	} else if (pageData.value.template || pageData.value.content) {
		// Backward compatibility: convert single template to array format
		return [{
			template: pageData.value.template || '',
			content: pageData.value.content,
			id: 'single-template'
		}] as TemplateItem[];
	}
	return [];
});

const hasValidTemplates = computed(() => {
	return templateItems.value.length > 0;
});

// Validation for template items
const validateTemplateItem = (item: TemplateItem): boolean => {
	if (!item) return false;

	// Check if template name is valid (either exists in templates or is empty for Base fallback)
	if (item.template && !templates[item.template]) {
		console.warn(`Template "${item.template}" not found. Falling back to Base template.`);
	}

	// Content can be any type, so we just check it's not undefined
	return item.content !== undefined;
};

const validatedTemplateItems = computed(() => {
	return templateItems.value.filter(validateTemplateItem);
});

const hasErrors = computed(() => {
	const totalItems = templateItems.value.length;
	const validItems = validatedTemplateItems.value.length;
	return totalItems > 0 && validItems === 0;
});

const persistModification = async (templateName: string, c: any, templateId?: string) => {
	try {
		let updatedPage: PageData;

		if (isTemplateArray.value) {
			// Handle array template updates
			const updatedTemplates = templateItems.value.map(item => {
				if (templateId ? item.id === templateId : item.template === templateName) {
					return { ...item, template: templateName, content: c };
				}
				return item;
			});

			// Validate that we actually found and updated a template
			const wasUpdated = updatedTemplates.some((item, index) => {
				const originalItem = templateItems.value[index];
				return item.content !== originalItem.content || item.template !== originalItem.template;
			});

			if (!wasUpdated) {
				console.warn(`Template with ID "${templateId}" or name "${templateName}" not found for update`);
				return;
			}

			updatedPage = { templates: updatedTemplates };
		} else {
			// Handle single template updates (backward compatibility)
			updatedPage = {
				template: templateName,
				content: c
			};
		}

		await savePage(String(root), String(page), updatedPage);
		pageData.value = JSON.parse(JSON.stringify(updatedPage));
		console.log('Template updated successfully');
	} catch (error) {
		console.error('Error updating template:', error);
		// You could add user notification here
		alert('Erreur lors de la mise à jour du template. Veuillez réessayer.');
	}
};

// Each block saves the whole page. Preserve earlier changes and avoid competing GitHub SHAs.
let modificationQueue = Promise.resolve();
const onModified = (templateName: string, content: any, templateId?: string) => {
	modificationQueue = modificationQueue.then(() => persistModification(templateName, content, templateId));
	return modificationQueue;
};
</script>

<template>
  <div ref="pageElement" class="page" :class="{ 'guide-page': isGuide }">
    <div v-if="!isGuide || login" id="title">
      <h1 v-if="!isGuide" tabindex="-1">{{ title }}</h1>
      <button v-if="login"
        @click="edit = !edit">
        {{ edit ? "Mettre-à-jour" : "Editer" }}
      </button>
    </div>

    <!-- Error handling for empty or invalid template data -->
    <div v-if="hasErrors" class="error-message">
      <p>❌ Erreur: Aucun template valide trouvé pour cette page.</p>
      <p class="error-details">Vérifiez que les données de la page contiennent des templates valides.</p>
    </div>

    <!-- Warning for no templates -->
    <div v-else-if="!hasValidTemplates" class="warning-message">
      <p>⚠️ Aucun contenu à afficher pour cette page.</p>
    </div>

    <!-- Template array rendering -->
    <div v-else class="template-container">
      <div
        v-for="(templateItem, index) in validatedTemplateItems"
        :key="templateItem.id || `template-${index}`"
        class="template-item"
        :class="`template-${templateItem.template || 'base'}`"
      >
        <!-- Render specific template component if it exists -->
        <component
          v-if="templateItem.template && templates[templateItem.template]"
          :is="templates[templateItem.template]"
          :content="templateItem.content"
          :edit="edit"
          @modified="(template: string, content: any) => onModified(template, content, templateItem.id)"
        />

        <!-- Fallback to Base template if specific template not found -->
        <Base
          v-else
          :content="templateItem.content"
          :edit="edit"
          @modified="(template: string, content: any) => onModified(template, content, templateItem.id)"
        />
      </div>
    </div>

    <button
      v-if="showBackToTop"
      type="button"
      class="back-to-top"
      aria-label="Retour en haut de page"
      title="Retour en haut de page"
      @click="scrollToTop"
    >
      <v-icon name="fa-arrow-up" scale="1.25" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.page {
  font-family: "NeuePlak-Light";
  width: 100%;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  background-color: var(--page-bg);
  color: var(--page-txt);
}

#title {
  align-self: center;
  padding: 0;
  color: var(--page-title);
  position: relative;
  font-family: "NeuePlak-Bold";
  font-size: 1.6em;
  line-height: 1.1;
}

#title::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 2rem;
  width: 100%;
  height: 3px;
  background-color: var(--page-title);
  box-shadow: 0 0 10px var(--page-title),
    0 0 10px var(--page-title),
    0 0 10px var(--page-title),
    0 0 10px var(--page-title);
}

.page:has(.projects-theme, .brochures-theme, .games-theme, .template-ResearchArticle) #title::after {
  bottom: 1em;
}

/* Enhanced styles for template arrays */
.template-container {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  width: 100%;
}

.template-item {
  padding-top: 3rem;
  padding-bottom: 3rem;
}

.template-item:first-child {
  padding-top: 1rem;
}

.template-item:last-child {
  flex-grow: 1;
  width: 100%;
  position: relative;
}

/* Include sections rendered inside a composite template. */
.template-container :deep(.template-item:nth-child(even)) {
  background-color: var(--page-bg-alt);
}

.template-item > * {
  max-width: 1440px;
  margin: auto;
}

.template-item:where(:not(.template-ResearchArticle, .template-AiGuide, .template-CyberGuide)) :deep(h2) {
  padding-bottom: 2rem;
}

.page.guide-page, .guide-page .template-item { padding: 0; }
.guide-page .template-item > * { max-width: none; }
.guide-page #title::after { display: none; }

.back-to-top {
  --size: 3rem;
  --gap: 1rem;
  position: sticky;
  bottom: max(var(--gap), env(safe-area-inset-bottom));
  align-self: flex-end;
  z-index: 3;
  /* Keep the button above the footer without adding height to the page. */
  margin: calc(-1 * (var(--size) + var(--gap))) var(--gap) var(--gap) 0;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  border: none;
  border-radius: 50%;
  background: var(--foot-text);
  color: var(--foot-bg);
  box-shadow: 0 2px 8px -2px var(--shadow-strong);
  cursor: pointer;
}

.back-to-top:hover {
  background: var(--br2-dk-3);
  color: var(--br2-lt-1);
}

.back-to-top:focus-visible {
  outline: 3px solid var(--page-txt);
  outline-offset: 3px;
}

/* Error and warning message styles */
.error-message {
  background-color: var(--error-bg);
  border: 1px solid var(--error-border);
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
  color: var(--error-text);
}

.warning-message {
  background-color: var(--warning-bg);
  border: 1px solid var(--warning-border);
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
  color: var(--warning-text);
}

.error-details {
  font-size: 0.9em;
  margin-top: 0.5rem;
}

/* Responsive design for template arrays */
@media (max-width: 768px) {
  .page:has(.template-ResearchArticle) #title {
    font-size: clamp(.85rem, 4.5vw, 1.3rem);
  }

  .page:has(.template-TournamentTimeline) #title {
    font-size: clamp(.9rem, 3.95vw, 1.3rem);
  }

  .page:has(.template-TournamentTimeline) #title::after {
    bottom: 1.15em;
  }

  #title {
    font-size: 1.3rem;
    text-align: left;
  }

  #title::after {
    bottom: 2.5rem;
    height: 2.5px;
  }

  .page {
    padding: 15px 15px 0;
  }

  .error-message,
  .warning-message {
    padding: 0.75rem;
    margin: 0.75rem 0;
    font-size: 0.9rem;
  }
}
</style>
