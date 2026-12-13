<script setup lang="ts">
import { vElementVisibility } from '@vueuse/components';
import { ref, watch } from 'vue';
import { Content, ListContent } from '../types';
import Editor from '../components/Editor.vue';
import ListBase from '../components/ListBase.vue';
import { responsiveImage } from '../images';

const props = defineProps<{
	content: ListContent<Content>,
	edit: boolean
}>();
const emits = defineEmits<{ (event: "modified", template: string, content: ListContent<Content>): void }>()
const list = ref(structuredClone(props.content));
const isVisible = ref(new Array<boolean>(list.value.items.length).fill(false))
const current = ref(-1);
function onElementVisibility(state: boolean, element: number) {
	isVisible.value[element] = state;
	current.value = isVisible.value.indexOf(true)
}
watch(
    () => props.edit,
    () => {
		if (JSON.stringify(list.value.items) !== JSON.stringify(props.content.items))
			emits("modified", "List", list.value);
	}
);
</script>

<template>
	<ListBase :edit="edit" :items="content.items"
		:empty-item="{ image: '', title: '', description: '<p></p>' }">
		<template #editor="{ index }">
			<input type="text" v-model="list.items[index].image" />
			<input type="text" v-model="list.items[index].title" />
			<Editor v-model="list.items[index].description" />
		</template>
		<template #item="{ item, index }">
			<div class="item-container" :class="item.class" v-element-visibility="(state: boolean) => onElementVisibility(state, index)">
				<div class="image-container">
					<img v-if="item.image" :loading="index === 0 ? 'eager' : 'lazy'"
						v-bind="responsiveImage(item.image, '344px', 344, 344)" alt="" />
				</div>
				<Teleport v-if="index == current" to="#main-logo">
					<img v-if="item.image" class="image-ext" v-bind="responsiveImage(item.image, '344px', 344, 344)" alt="" />
				</Teleport>
				<div class="item">
					<h2>{{ item.title }}</h2>
					<div v-html="item.description"></div>
				</div>
			</div>
		</template>
	</ListBase>
</template>

<style scoped>
.item-container {
	display: flex;
    flex-grow: 1;
    margin: 8px;
}

:deep(.item-line) {
	min-height: 344px;
}

:deep(.item-line):nth-child(even) > .item-container {
	flex-direction: row-reverse;
}
.image-container {
	display: flex;
	width: 344px;
	min-height: 344px;
	align-items: center;
}

img {
	max-width: 344px;
	max-height: 344px;
	width: auto;
	height: auto;
	object-fit: contain;
}

.item {
	max-width: calc(80% - 344px);
	margin: auto;
	text-align: center;
}

.image-ext {
	display: none;
}

@media screen and (max-width: 720px) /*Phone media querie*/
{
	.image-container {
		display: none;
	}
	
	.image-ext {
		display: initial;
	}

	.item {
		max-width: 100%;
	}
}
</style>
