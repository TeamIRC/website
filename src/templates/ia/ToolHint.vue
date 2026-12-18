<script setup lang="ts">
import { computed, onDeactivated, ref, useId, watch } from 'vue';
import ToolIndicator from './ToolIndicator.vue';

defineProps<{
  icon: number | string;
  tool: string;
  label: string;
  hideTitle?: boolean;
  sources?: { label: string; url: string }[];
}>();
const active = defineModel<{ id: string; pinned: boolean } | null>({ required: true });
const id = useId();
const trigger = ref<HTMLButtonElement>();
const popup = ref<HTMLElement>();
const content = ref<HTMLElement>();
const scrollable = ref(false);
const visible = computed(() => active.value?.id === id);
let leaveTimer: ReturnType<typeof setTimeout>;

function stay() {
  clearTimeout(leaveTimer);
}

function close() {
  stay();
  if (visible.value) active.value = null;
}

function preview(event: PointerEvent) {
  stay();
  if (event.pointerType !== 'touch' && !active.value?.pinned) {
    active.value = { id, pinned: false };
  }
}

function leave() {
  // Allow the pointer to cross the gap between the icon and the tooltip.
  if (!visible.value || active.value?.pinned || trigger.value?.matches(':focus-visible')
    || popup.value?.contains(document.activeElement)) return;
  leaveTimer = setTimeout(close, 160);
}

function toggle() {
  stay();
  if (visible.value && active.value?.pinned) close();
  else pin();
}

function pin() {
  active.value = { id, pinned: true };
}

function place() {
  const tip = popup.value;
  if (!trigger.value || !tip || !content.value) return;
  const anchor = trigger.value.getBoundingClientRect();
  const viewport = window.visualViewport;
  const x = viewport?.offsetLeft ?? 0;
  const y = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? document.documentElement.clientHeight;
  if (anchor.bottom < y || anchor.top > y + height || anchor.right < x || anchor.left > x + width) return close();

  const gap = 10;
  const edge = 12;
  const center = anchor.left + anchor.width / 2;
  tip.style.maxWidth = width - 2 * edge + 'px';
  const left = Math.max(x + edge, Math.min(center - tip.offsetWidth / 2, x + width - tip.offsetWidth - edge));
  const roomAbove = anchor.top - y - gap - edge;
  const roomBelow = y + height - anchor.bottom - gap - edge;
  const above = roomAbove >= content.value.scrollHeight || roomAbove > roomBelow;
  const room = above ? roomAbove : roomBelow;
  scrollable.value = content.value.scrollHeight > Math.round(room);
  tip.dataset.side = above ? 'top' : 'bottom';
  tip.style.left = left + 'px';
  tip.style.setProperty('--pointer', center - left + 'px');
  tip.style.setProperty('--room', room + 'px');
  tip.style.top = (above ? anchor.top - gap : anchor.bottom + gap) + 'px';
}

function outside(event: Event) {
  const target = event.target as Node;
  if (!trigger.value?.contains(target) && !popup.value?.contains(target)) close();
}

function escape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  if (popup.value?.contains(document.activeElement)) trigger.value?.focus({ preventScroll: true });
  close();
}

function scrollText(event: KeyboardEvent) {
  const panel = content.value;
  if (!visible.value || !panel || !scrollable.value) return;
  panel.scrollTop += event.key === 'ArrowDown' ? 40 : -40;
  event.preventDefault();
}

watch(visible, (shown, _, cleanup) => {
  // Keep the panel directly after its button in the tab order, even in the top layer.
  if (!shown) {
    popup.value?.hidePopover?.();
    return;
  }
  popup.value?.showPopover?.();
  if (content.value) content.value.scrollTop = 0;
  place();
  const controller = new AbortController();
  const { signal } = controller;
  window.addEventListener('scroll', place, { passive: true, signal });
  window.addEventListener('resize', place, { signal });
  window.visualViewport?.addEventListener('resize', place, { signal });
  window.visualViewport?.addEventListener('scroll', place, { signal });
  document.addEventListener('pointerdown', outside, { capture: true, signal });
  document.addEventListener('focusin', outside, { signal });
  document.addEventListener('keydown', escape, { signal });
  cleanup(() => {
    stay();
    controller.abort();
  });
}, { flush: 'post' });

onDeactivated(close);
</script>

<template>
  <button ref="trigger" class="hint" type="button" :aria-describedby="id + '-text'" :aria-expanded="visible"
    :aria-controls="sources?.length ? id : undefined"
    @pointerenter="preview" @pointerleave="leave" @click="toggle"
    @keydown.up.down="scrollText"
    @focus="trigger?.matches(':focus-visible') && (active = { id, pinned: false })">
    <ToolIndicator :icon="icon" :label="tool + ' · ' + label" />
  </button>
  <div ref="popup" :id="id" popover="manual" :hidden="!visible" class="tool-tip"
    :role="sources?.length ? 'group' : 'tooltip'" :aria-label="sources?.length ? tool + ' · ' + label : undefined"
    @pointerenter="stay" @pointerleave="leave" @focusin="pin">
    <div ref="content" class="content" :tabindex="visible && scrollable && !sources?.length ? 0 : undefined">
      <strong v-if="!hideTitle" aria-hidden="true">{{ tool }} · {{ label }}</strong>
      <div :id="id + '-text'"><slot /></div>
      <div v-if="sources?.length" class="sources">
        <strong>{{ sources.length === 1 ? 'Source' : 'Sources' }}</strong>
        <a v-for="source of sources" :key="source.url" :href="source.url">
          {{ source.label }}<span class="visually-hidden"> ({{ tool }})</span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
button.hint[aria-describedby] {
  display: grid;
  place-items: center;
  width: 2.8rem;
  height: 2.8rem;
  padding: 0;
  border: none;
  border-radius: .75rem;
}
button.hint[aria-expanded="true"], button.hint:focus-visible {
  background: var(--card-bg-alt);
  box-shadow: 0 2px 6px var(--shadow-soft);
}
.tool-tip {
  position: fixed;
  z-index: 20;
  inset: auto;
  margin: 0;
  border: none;
  padding: 0;
  overflow: visible;
  width: 22rem;
  color: var(--page-txt);
  background: var(--card-bg-alt);
  border-radius: 1rem;
  box-shadow: 0 6px 24px color-mix(in srgb, var(--br2-dk-5) 25%, transparent);
  font: 1rem/1.5 'NeuePlak-Light', sans-serif;
  overflow-wrap: anywhere;
}
.content {
  padding: min(.85rem, 4vw) min(1.1rem, 5vw) min(1.1rem, 5vw);
  max-height: var(--room);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.content:focus-visible { outline: 3px solid currentColor; outline-offset: -3px; border-radius: inherit; }
.content > strong {
  display: block;
  color: var(--page-accent);
  font-family: 'NeuePlak-Bold', sans-serif;
  margin-bottom: .35rem;
}
.sources {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: .15rem 1rem;
  margin-top: .75rem;
  padding-top: .5rem;
  border-top: 1px solid var(--line);
  font-size: .95rem;
}
.sources a {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  color: var(--page-meta);
  text-decoration: underline;
  text-underline-offset: .2em;
}
.tool-tip::before {
  content: '';
  position: absolute;
  left: clamp(1.25rem, var(--pointer), 100% - 1.25rem);
  width: 14px;
  height: 14px;
  background: inherit;
  transform: translateX(-50%) rotate(45deg);
}
.tool-tip[data-side="top"] { transform: translateY(-100%); }
.tool-tip[data-side="top"]::before { bottom: -7px; }
.tool-tip[data-side="bottom"]::before { top: -7px; }
.tool-tip::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  height: 10px;
}
.tool-tip[data-side="top"]::after { top: 100%; }
.tool-tip[data-side="bottom"]::after { bottom: 100%; }
@media (forced-colors: active) {
  .tool-tip, button.hint[aria-expanded="true"] { outline: 2px solid; }
}
</style>
