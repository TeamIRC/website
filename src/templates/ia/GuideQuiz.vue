<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type guide from '../../pages/ressources/ia.json';
import type ethics from '../../pages/ressources/ia-ethics.json';

const props = defineProps<{ questions: typeof guide.content.questions; rules: typeof ethics.rules }>();
const current = ref(0);
const question = computed(() => props.questions[current.value]);
const choice = ref<number>();
const score = ref(0);
const heading = ref<HTMLHeadingElement>();

function answer(index: number) {
  if (choice.value !== undefined) return;
  choice.value = index;
  if (index === question.value.answer) score.value++;
}

async function advance() {
  current.value = question.value ? current.value + 1 : 0;
  if (!current.value) score.value = 0;
  choice.value = undefined;
  await nextTick();
  heading.value?.focus();
}
</script>

<template>
  <div class="quiz">
    <div v-if="question" :key="current">
      <h3 tabindex="-1" ref="heading">
        <span>Question {{ current + 1 }} sur {{ questions.length }}</span>
        {{ question.question }}
      </h3>
      <button v-for="(text, i) of question.choices" :key="i"
        :aria-disabled="choice !== undefined" :tabindex="choice === undefined || choice === i ? 0 : -1"
        class="choice"
        :class="{ correct: choice !== undefined && i === question.answer, incorrect: choice === i && i !== question.answer }"
        @click="answer(i)">
        <span aria-hidden="true">{{ 'ABC'[i] }}</span>
        {{ text }}
        <v-icon v-if="choice !== undefined && i === question.answer" name="fa-check" aria-label="Bonne réponse" />
        <v-icon v-if="choice === i && i !== question.answer" name="fa-times" aria-label="Ta réponse" />
      </button>
      <div role="status" aria-atomic="true">
        <div class="feedback" v-if="choice !== undefined">
          <strong v-if="choice === question.answer">Bien joué !</strong>
          <strong v-else>La bonne réponse était « {{ question.choices[question.answer] }} »</strong>
          {{ question.explanation }}
        </div>
      </div>
      <button class="continue" v-if="choice !== undefined" @click="advance">
        {{ current === questions.length - 1 ? 'Voir mon résultat' : 'Question suivante' }}
        <v-icon name="ri-arrow-right-line" aria-hidden="true" />
      </button>
    </div>
    <div class="result" v-else>
      <div class="reward" aria-hidden="true">
        <img src="/contents/ia/neo-robot.webp" width="140" height="140" alt="" />
        <i v-for="i of 10" :key="i" :style="{ '--angle': i * 36 + 'deg' }" />
      </div>
      <h3 tabindex="-1" ref="heading">
        {{ score === questions.length ? 'Sans faute !' : 'Bravo pour ce parcours !' }}
        Tu as {{ score }} bonne{{ score === 1 ? '' : 's' }} réponse{{ score === 1 ? '' : 's' }} sur {{ questions.length }}.
      </h3>
      <p>En famille, choisissez une règle d’or à appliquer lors de votre prochaine aventure avec l’IA.</p>
      <button class="continue" @click="advance">Rejouer</button>
    </div>
    <aside aria-label="Les règles d’or">
      <h3>Les règles d’or</h3>
      <ul>
        <li v-for="rule in rules" :key="rule.title">
          <v-icon name="fa-check" aria-hidden="true" />
          <span><strong>{{ rule.title }}</strong>{{ rule.description }}</span>
        </li>
      </ul>
    </aside>
  </div>
</template>

<style scoped>
.quiz {
  padding: clamp(1.25rem, 3.5vw, 3.2rem);
  border-radius: 2rem;
  color: var(--page-txt);
  background: var(--card-bg-alt);
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: clamp(2rem, 5vw, 5rem);
}
.quiz h3 { margin-top: 0; font-size: 1.6rem; }
h3 span { display: block; color: var(--page-link); font-size: 1rem; margin-bottom: .6rem; }
.quiz .choice {
  width: 100%;
  display: flex;
  align-items: center;
  gap: .85rem;
  margin-top: .85rem;
  background: var(--page-bg);
  border: 2px solid var(--page-meta);
  border-radius: 1rem;
  text-align: left;
  padding: .8rem 1rem .9rem;
  font-family: inherit;
  font-size: 1.01rem;
  line-height: 1.45;
}
.choice span { font: 1.2rem/1.2 var(--bold); }
.choice[aria-disabled=true] { cursor: default; }
.quiz .choice[aria-disabled=false]:hover { background: var(--card-hover); translate: 4px; }
.quiz .choice.correct { background: var(--valid-bg); color: var(--valid-text); border-color: currentColor; }
.quiz .choice.incorrect { background: var(--error-bg); color: var(--error-text); border-color: var(--error-border); }
.choice svg { margin-left: auto; flex: none; }
.feedback { font-size: 1rem; margin-top: 1rem; animation: feedback .35s ease-out; }
.feedback strong { color: var(--page-accent); }
.quiz .continue {
  display: inline-flex;
  align-items: center;
  gap: .65rem;
  background: var(--cta-bg);
  color: var(--cta-text);
  border-color: var(--cta-bg);
  margin-top: 1rem;
  padding-inline: 1.3rem;
}
.quiz .continue:hover { text-decoration: underline; }
aside { padding-left: 2.5rem; border-left: 1px solid var(--line); }
aside h3 { color: var(--page-accent); }
aside svg { color: var(--cta-bg); }
li { display: flex; gap: .8rem; font-size: 1rem; line-height: 1.45; }
li + li { margin-top: .9rem; }
li strong { display: block; font-size: 1.1rem; }
li svg { margin-top: .25rem; flex-shrink: 0; }
.result { align-self: center; text-align: center; }
.result h3 { text-wrap: balance; }
.reward { position: relative; margin: 0 auto 1rem; width: fit-content; }
.reward img { display: block; animation: celebrate .7s cubic-bezier(.15,1.8,.4,1); }
.reward i {
  position: absolute;
  left: 50%;
  top: 50%;
  color: var(--cta-bg);
  opacity: 0;
  animation: burst 1.2s ease-out;
}
.reward i::after {
  content: '';
  display: block;
  width: .5rem;
  height: 1.15rem;
  background: currentColor;
  border-radius: 100% 0;
}
.reward i:nth-child(even) { color: var(--page-link); animation-delay: .15s; }
@keyframes burst {
  0% { transform: rotate(var(--angle)) translateY(1.7rem); }
  30% { opacity: 1; }
  100% { transform: rotate(var(--angle)) translateY(5rem); }
}
@keyframes celebrate { from { transform: scale(.2) rotate(-40deg); } }
@keyframes feedback { from { translate: 0 .45rem; opacity: .3; } }
@media (max-width: 860px) {
  .quiz { grid-template-columns: minmax(0, 1fr); }
  aside { padding: 1.5rem 0 0; border-top: 1px solid var(--line); border-left: none; }
  .quiz h3 { font-size: 1.32rem; }
}
</style>
