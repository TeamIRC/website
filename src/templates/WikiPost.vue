<script setup lang="ts">
import { ref, computed, watch, h, type VNodeChild } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import WikiLinkPreview from '../components/WikiLinkPreview.vue';
import { Route, WikiPostContent } from '../types';

const props = defineProps<{ 
	content: WikiPostContent, 
	edit: boolean
}>();

const emit = defineEmits<{ (event: "modified", template: string, content: WikiPostContent): void }>();
const router = useRouter();
const sitemapData = useRoute().meta.sitemap as { $r: Route[] };
let mutable = ref(props.content);

watch(
    () => props.edit,
    () => {
		if (mutable.value.article != props.content.article)
			emit("modified", "WikiPost", mutable.value)
	}
);

// Resolve old page links to their chapter, including links inside lists.
function renderLink(path: string, text: string) {
  const redirect = router.resolve('/' + path).matched[0]?.redirect;
  const fullPath = typeof redirect === 'string' ? redirect : '/' + path;
  const parts = fullPath.split('#')[0].slice(1).split('/');
  const root = sitemapData.$r.find(item => item.path === parts[0]);
  const page = parts.length === 1 ? root : parts.length === 2
    ? root?.children?.find(item => item.path === parts[1]) : undefined;
  if (!page) return h('span', { class: 'wiki-broken-link', title: 'Page introuvable' }, text);

  return h(WikiLinkPreview, { path: fullPath, title: page.title, description: page.description }, {
    default: () => h(RouterLink, { to: fullPath, class: 'wiki-link' }, () => text),
  });
}

function renderNode(node: Node): VNodeChild {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? '';
    const children: VNodeChild[] = [];
    let start = 0;
    for (const match of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
      const path = match[1].trim();
      children.push(text.slice(start, match.index), renderLink(path, match[2]?.trim() || path.split('/').pop() || path));
      start = match.index! + match[0].length;
    }
    return [...children, text.slice(start)];
  }

  if (!(node instanceof HTMLElement) || node.matches('script, style')) return null;
  const attrs = Object.fromEntries(Array.from(node.attributes)
    .filter(attr => !attr.name.startsWith('on'))
    .map(attr => [attr.name, attr.value]));
  return h(node.localName, attrs, Array.from(node.childNodes, renderNode));
}

const renderContent = computed(() => {
  const template = document.createElement('template');
  template.innerHTML = mutable.value.article;
  return h('article', {}, Array.from(template.content.childNodes, renderNode));
});
</script>

<template>
	<div class="author">{{ mutable.author }} le {{ mutable.date }}</div>
	<div v-if="edit">
		<div class="wiki-syntax-help">
			💡 <strong>Syntaxe des liens internes :</strong> 
			<code>[[chemin/page|Texte]]</code> ou <code>[[chemin/page]]</code>
			<br>Exemple : <code>[[sensibilisation/emi|Éducation aux Médias]]</code>
		</div>
		<textarea v-model="mutable.article" rows="20"></textarea>
	</div>
	<component v-else :is="renderContent" />
</template>

<style scoped>
.author,
:deep(.author) {
	text-align: right;
	font-style: italic;
	margin-bottom: 40px;
	color: var(--page-meta);
}

article {
	text-align: justify;
	line-height: 1.8;
    max-width: 850px;
    margin: 0 auto;
}

/* --- LIENS INTERNES WIKI (HAUTE VISIBILITÉ) --- */
:deep(.wiki-link) {
	color: var(--page-accent);
	text-decoration: none;
	font-weight: 700;
    background-color: var(--card-bg-alt);
	border-bottom: 2px solid var(--page-accent);
	padding: 2px 8px;
    margin: 0 2px;
	border-radius: 4px;
	transition: all 0.2s ease-in-out;
    cursor: pointer;
    display: inline-block; /* Empêche le lien de se casser bizarrement */
}

:deep(.wiki-link:hover) {
    /* Inversion de contraste au survol pour une clarté totale */
	background-color: var(--page-accent);
	color: var(--page-bg);
	transform: translateY(-2px);
    box-shadow: 0 4px 12px -5px var(--shadow-strong);
}

/* Liens cassés : clairement identifiables comme inaccessibles */
:deep(.wiki-broken-link) {
	color: var(--error-text);
	text-decoration: line-through;
	border-bottom: 2px dashed var(--error-text);
    background-color: var(--error-bg);
	padding: 2px 6px;
    border-radius: 4px;
}

/* --- INFOBULLE SYNTAXE ÉDITEUR --- */
.wiki-syntax-help {
	background: linear-gradient(145deg, var(--page-bg), var(--card-bg-alt));
	border-left: 6px solid var(--page-accent);
	border-radius: 12px;
	padding: 24px;
	margin-bottom: 32px;
	font-size: 0.95em;
	color: var(--page-txt);
    box-shadow: 0 4px 15px -6px var(--shadow-soft);
}

/* --- ÉDITEUR TEXTAREA --- */
textarea {
	width: 100%;
	padding: 24px;
	background-color: var(--page-bg);
	border: 2px solid var(--card-bg);
	border-radius: 12px;
	color: var(--page-txt);
	font-family: 'Fira Code', 'Courier New', monospace;
	font-size: 15px;
	line-height: 1.6;
    min-height: 500px;
}

:deep(h2) { color: var(--page-accent); margin-top: 2.5em; }
:deep(p) { margin-bottom: 1.6em; }
</style>
