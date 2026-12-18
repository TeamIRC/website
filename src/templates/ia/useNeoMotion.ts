import { computed, ref, watchEffect, type Ref } from 'vue';
import {
  createSharedComposable, useDocumentVisibility, useElementVisibility, usePreferredReducedMotion,
} from '@vueuse/core';

// Both appearances of Néo share the same switch while the guide is open.
const usePlayback = createSharedComposable(() => ref(true));

export function useNeoMotion(element: Ref<HTMLElement | undefined>) {
  const enabled = usePlayback();
  const reduced = usePreferredReducedMotion();
  const inView = useElementVisibility(element);
  const visibility = useDocumentVisibility();
  const running = computed(() => enabled.value && reduced.value !== 'reduce'
    && inView.value && visibility.value === 'visible');

  watchEffect(cleanup => {
    const node = element.value;
    if (!node || !running.value) return;

    let frame = 0;
    let pointer: { x: number; y: number } | undefined;
    const update = () => {
      frame = 0;
      if (!pointer) return;
      const box = node.getBoundingClientRect();
      // The midpoint of the two lenses is at (631, 401) in the artwork.
      const dx = pointer.x - box.left - box.width * 631 / 1254;
      const dy = pointer.y - box.top - box.height * 401 / 1254;
      const distance = Math.max(box.width * .42, Math.hypot(dx, dy), 1);
      node.style.setProperty('--look-x', 21 * dx / distance + 'px');
      node.style.setProperty('--look-y', 18 * dy / distance + 'px');
      node.style.setProperty('--tilt', 3 * dx / distance + 'deg');
    };
    function schedule() {
      if (!frame && pointer) frame = requestAnimationFrame(update);
    }
    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }
    const reset = () => {
      pointer = undefined;
      cancelAnimationFrame(frame);
      frame = 0;
      node.style.removeProperty('--look-x');
      node.style.removeProperty('--look-y');
      node.style.removeProperty('--tilt');
    };

    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    window.addEventListener('pointermove', follow, options);
    window.addEventListener('scroll', schedule, options);
    window.addEventListener('resize', schedule, options);
    window.addEventListener('blur', reset, options);
    document.documentElement.addEventListener('pointerleave', reset, options);
    cleanup(() => {
      controller.abort();
      reset();
    });
  });

  return { enabled, reduced, running };
}
