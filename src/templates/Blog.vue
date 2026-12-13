<script setup lang="ts">
import { ref, watch } from 'vue';
import { BlogSection } from '../types';
import Editor from '../components/Editor.vue';
import ListBase from '../components/ListBase.vue';
import SVGIcon from '../components/SVGIcon.vue';

const props = defineProps<{
	content: BlogSection,
	edit: boolean
}>();

const emits = defineEmits<{
	(event: "modified", content: BlogSection): void
}>();

const list = ref(props.content);

watch(
    () => props.edit,
    () => {
		if (list.value.items.toString() !== props.content.items.toString())
			emits("modified", list.value);
	}
);
</script>

<template>
    <ListBase class="article-theme" :edit="edit" :items="content.items" :empty-item="{
        title: '',
        thumbnail: '',
        author: '',
        date: '',
        summary: '',
        content: '',
        links: []
    }">
        <template #editor="{ index }">
			<input type="text" v-model="list.items[index].thumbnail" placeholder="Image (ex: solo.webp)" />
			<input type="text" v-model="list.items[index].title" placeholder="Titre de l'article" />
			<input type="text" v-model="list.items[index].author" placeholder="Auteur" />
			<input type="text" v-model="list.items[index].date" placeholder="Date (JJ/MM/AAAA)" />
			<textarea v-model="list.items[index].summary" placeholder="Résumé de l'article" rows="3"></textarea>
			<Editor v-model="list.items[index].content" />
		</template>
        <template #item="{ item, index }">
            <router-link class="item-container card v-center" :to="'/' + content.name + '/' + index">
                <img v-if="item.thumbnail" :loading="index === 0 ? 'eager' : 'lazy'"
                    width="156" height="156" :src="`/contents/${item.thumbnail}`" :alt="item.title">
                <div class="description">
				    <h2>{{ item.title }}</h2>
                    <div class="meta">
                        <span class="author">Par {{ item.author }}</span>
                        <span class="date">{{ item.date }}</span>
                    </div>
                    <p class="summary">{{ item.summary }}</p>
                    
                    <!-- Afficher les liens internes -->
                    <div v-if="item.links && item.links.length > 0" class="related-links">
                        <SVGIcon name="link" />
                        <span>{{ item.links.length }} lien{{ item.links.length > 1 ? 's' : '' }} interne{{ item.links.length > 1 ? 's' : '' }}</span>
                    </div>
                </div>
			</router-link>
        </template>
    </ListBase>
</template>

<style scoped>
/* ============================================
   STYLES DE BASE - Blog.vue
   ============================================ */

.item-container {
    display: flex;
    gap: 20px;
    width: 100%;
    text-decoration: none;
}

.item-container:hover {
    transform: translateY(-2px);
}

img {
    width: 156px;
    height: 156px;
    object-fit: cover;
	border-radius: 50%;
    border: 2px solid var(--page-meta);
}

.description {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.description h2 {
    margin: 0 0 4px 0;
    color: var(--page-accent);
    font-size: 1.3em;
}

.meta {
    display: flex;
    gap: 16px;
    font-size: 0.9em;
    color: var(--page-meta);
    margin-bottom: 4px;
}

.author {
    font-weight: 600;
}

.date {
    font-style: italic;
}

.summary {
    margin: 8px 0;
    color: var(--page-txt);
    line-height: 1.6;
}

.related-links {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--card-bg);
    font-size: 0.85em;
    color: var(--page-link);
    font-weight: 500;
}

.related-links svg {
    width: 16px;
    height: 16px;
    fill: var(--page-link);
}

.v-center {
    align-items: center;
}

.card {
    text-align: left;
	background-color: var(--card-bg-alt);
	border: 1px solid var(--page-meta);
	border-radius: 16px;
    padding: 20px;
    margin-bottom: 20px;
    transition: 200ms ease-in-out;
}

.card:hover {
    border-color: var(--page-accent);
    box-shadow: 0 4px 16px -6px var(--shadow-strong);
}

/* Styles pour l'éditeur */
input, textarea {
    width: 100%;
    padding: 10px 14px;
    margin-bottom: 12px;
    background-color: var(--page-bg);
    border: 1px solid var(--page-meta);
    border-radius: 4px;
    color: var(--page-txt);
    font-family: inherit;
}

input:focus, textarea:focus {
    outline: none;
    border-color: var(--page-accent);
    box-shadow: 0 0 0 3px var(--page-link);
}

input::placeholder, textarea::placeholder {
    color: var(--page-meta);
}

textarea {
    resize: vertical;
}

/* ============================================
   RESPONSIVE
   ============================================ */

@media screen and (max-width: 768px) {
    .item-container {
        flex-direction: column;
    }
    
    img {
        width: 100%;
        height: 200px;
        border-radius: 8px;
    }
    
    .card {
        padding: 16px;
        margin-bottom: 16px;
    }
    
    .description {
        gap: 10px;
    }
}
</style>
