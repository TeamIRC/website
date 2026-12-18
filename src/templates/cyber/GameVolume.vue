<script setup lang="ts">
import { ref } from 'vue';
import { addIcons } from 'oh-vue-icons';
import { RiVolumeUpLine, RiVolumeMuteLine } from 'oh-vue-icons/icons';

addIcons(RiVolumeUpLine, RiVolumeMuteLine);
const volume = defineModel<number>({ required: true });
const beforeMute = ref(80);
const testing = ref(false);

function toggleMute() {
  if (volume.value) {
    beforeMute.value = volume.value;
    volume.value = 0;
  } else volume.value = beforeMute.value;
}

function testSound() {
  const ctx = new AudioContext();
  testing.value = true;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + index * .18;
    osc.connect(gain).connect(ctx.destination);
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume.value * .0022, start + .05);
    gain.gain.exponentialRampToValueAtTime(.001, start + .5);
    osc.start(start);
    osc.stop(start + .5);
    if (index === notes.length - 1) osc.onended = () => {
      testing.value = false;
      ctx.close();
    };
  });
}
</script>

<template>
  <div class="sound">
    <button class="mute" :aria-label="volume ? 'Couper le son' : 'Activer le son'" @click="toggleMute">
      <v-icon :name="volume ? 'ri-volume-up-line' : 'ri-volume-mute-line'" scale="1.35" aria-hidden="true" />
    </button>
    <input v-model.number="volume" type="range" min="0" max="100" aria-label="Volume des jeux"
      :aria-valuetext="volume + ' %'" />
    <output>{{ volume }} %</output>
    <button :disabled="!volume || testing" @click="testSound">{{ testing ? 'Écoute…' : 'Tester le son' }}</button>
  </div>
</template>

<style scoped>
.sound, button { display: flex; align-items: center; color: var(--page-accent); }
button, input { cursor: pointer; min-height: 2.75rem; }
button {
  background: transparent;
  border: none;
  justify-content: center;
  font: .95rem/1.3 var(--bold);
  min-width: 5.75rem;
  text-decoration: underline;
  text-underline-offset: .24rem;
}
.mute { min-width: 2.6rem; }
button:hover { color: var(--cta-bg); }
button:disabled { opacity: .7; cursor: default; }
input { width: clamp(5rem, 8vw, 7rem); accent-color: var(--page-accent); }
output { min-width: 3.8rem; font: .92rem var(--bold); text-align: center; }
</style>
