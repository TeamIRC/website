<script setup lang="ts">
import { ref, computed } from 'vue';
import type { CSSProperties } from 'vue';

defineProps<{
	path: string;
	title: string;
	description?: string;
}>();

const preview = ref<HTMLElement | null>(null);
const isVisible = ref(false);
const position = ref({ x: 0, y: 0 });

const previewStyle = computed<CSSProperties>(() => ({
	left: `${position.value.x}px`,
	top: `${position.value.y}px`,
	opacity: isVisible.value ? '1' : '0',
	pointerEvents: isVisible.value ? 'auto' : 'none'
}));

const showPreview = (event: MouseEvent) => {
	const element = event.currentTarget as HTMLElement;
	const rect = element.getBoundingClientRect();
	
	position.value = {
		x: rect.right + 10,
		y: rect.top + window.scrollY
	};
	
	isVisible.value = true;
};

const hidePreview = () => {
	isVisible.value = false;
};

const updatePosition = (event: MouseEvent) => {
	if (!isVisible.value) return;
	
	const element = event.currentTarget as HTMLElement;
	const rect = element.getBoundingClientRect();
	
	let x = rect.right + 10;
	let y = rect.top + window.scrollY;
	
	if (preview.value) {
		const previewRect = preview.value.getBoundingClientRect();
		
		if (x + previewRect.width > window.innerWidth) {
			x = rect.left - previewRect.width - 10;
		}
		
		if (y + previewRect.height > window.scrollY + window.innerHeight) {
			y = window.scrollY + window.innerHeight - previewRect.height - 10;
		}
	}
	
	position.value = { x, y };
};
</script>

<template>
	<span 
		class="wiki-link-wrapper"
		@mouseenter="showPreview"
		@mouseleave="hidePreview"
		@mousemove="updatePosition"
	>
		<slot></slot>
		
		<Teleport to="body">
			<div 
				ref="preview"
				class="wiki-link-preview article-theme"
				:style="previewStyle"
			>
				<div class="preview-header">
					<h3>{{ title }}</h3>
				</div>
				<div class="preview-content">
					<p v-if="description">{{ description }}</p>
					<p v-else class="no-description">Aucune description disponible</p>
				</div>
				<div class="preview-footer">
					<span class="preview-path">{{ path }}</span>
				</div>
			</div>
		</Teleport>
	</span>
</template>

<style scoped>
/* ============================================
   STYLES DE BASE - WikiLinkPreview.vue
   ============================================ */

.wiki-link-wrapper {
	display: inline;
	position: relative;
}

/* ============================================
   TOOLTIP
   PLUS GRAND et moderne
   ============================================ */

.wiki-link-preview {
	position: absolute;
	z-index: 9999;
	width: 520px; /* Augmenté de 420px à 520px */
	max-width: 95vw;
	
	background-color: var(--card-bg-alt);
	border: 2px solid var(--page-meta);
	border-top: 5px solid var(--page-accent); /* Barre d'accentuation plus épaisse */
	
	border-radius: 16px;
	box-shadow: 0 12px 28px -12px var(--shadow-strong), 0 4px 10px -5px var(--shadow-soft);
	transition: opacity 0.25s ease-in-out, transform 0.25s ease-in-out;
	overflow: hidden;
}

/* En-tête */
.preview-header {
	background: linear-gradient(135deg, var(--page-bg) 0%, var(--card-bg-alt) 100%);
	padding: 24px 28px; /* Augmenté de 20px 24px */
	border-bottom: 1px solid var(--card-bg);
}

.preview-header h3 {
	margin: 0;
	font-size: 1.5em; /* Augmenté de 1.35em */
	color: var(--page-accent);
	font-weight: 700;
	letter-spacing: -0.02em;
}

/* Contenu */
.preview-content {
	padding: 28px; /* Augmenté de 24px */
	max-height: 320px; /* Augmenté de 280px */
	overflow-y: auto;
	color: var(--page-txt);
	line-height: 1.75; /* Augmenté de 1.7 */
	font-size: 1.05em; /* Texte légèrement plus grand */
}

.preview-content p {
	margin: 0;
}

.preview-content .no-description {
	font-style: italic;
	color: var(--page-meta);
}

/* Scrollbar personnalisée */
.preview-content::-webkit-scrollbar {
	width: 8px;
}

.preview-content::-webkit-scrollbar-track {
	background: var(--page-bg);
	border-radius: 4px;
}

.preview-content::-webkit-scrollbar-thumb {
	background: var(--page-meta);
	border-radius: 4px;
}

.preview-content::-webkit-scrollbar-thumb:hover {
	background: var(--page-link);
}

/* Footer */
.preview-footer {
	padding: 16px 28px; /* Augmenté de 12px 24px */
	background: linear-gradient(135deg, var(--page-bg) 0%, var(--card-bg-alt) 100%);
	border-top: 1px solid var(--card-bg);
}

.preview-path {
	font-size: 0.9em; /* Augmenté de 0.85em */
	color: var(--page-link);
	font-family: 'Fira Code', 'Courier New', monospace;
	font-weight: 600;
	display: flex;
	align-items: center;
}

.preview-path::before {
	content: "🔗";
	margin-right: 10px; /* Augmenté de 8px */
	font-size: 1em;
}

/* ============================================
   ANIMATIONS ET EFFETS
   ============================================ */

.wiki-link-preview {
	animation: fadeInScale 0.25s ease-out;
}

@keyframes fadeInScale {
	from {
		opacity: 0;
		transform: scale(0.95) translateY(-5px);
	}
	to {
		opacity: 1;
		transform: scale(1) translateY(0);
	}
}

/* ============================================
   RESPONSIVE
   ============================================ */

@media screen and (max-width: 768px) {
	.wiki-link-preview {
		width: 420px; /* Réduit sur mobile */
		max-width: 90vw;
	}
	
	.preview-header {
		padding: 20px 24px;
	}
	
	.preview-header h3 {
		font-size: 1.3em;
	}
	
	.preview-content {
		padding: 24px;
		max-height: 280px;
		font-size: 1em;
	}
	
	.preview-footer {
		padding: 14px 24px;
	}
	
	.preview-path {
		font-size: 0.85em;
	}
}

@media screen and (max-width: 480px) {
	.wiki-link-preview {
		width: 100%;
		max-width: 95vw;
		left: 2.5vw !important;
		right: 2.5vw !important;
	}
}
</style>
