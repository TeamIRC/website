<template>
  <div class="cyvi" aria-hidden="true">
    <svg viewBox="0 0 540 440" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="cyvi-glass" x2=".28" y2="1">
          <stop stop-color="#88fff0" />
          <stop offset=".54" stop-color="#00d9eb" />
          <stop offset="1" stop-color="#087ec9" />
        </linearGradient>
        <path id="cyvi-shield" d="M270 50Q336 94 418 102V184Q418 311 270 386Q122 311 122 184V102Q204 94 270 50Z" />
        <g id="cyvi-board">
          <path d="M169 146H105L77 118H46M145 174H67L38 203H4M168 205H82L58 229H28M171 230H102L57 275H-13M178 256H118L76 298H47M215 307H128L100 335H76" />
          <g fill="var(--page-bg)">
            <circle cx="46" cy="118" r="5" /><circle cx="4" cy="203" r="5" />
            <circle cx="28" cy="229" r="4" /><circle cx="-13" cy="275" r="5" />
            <circle cx="47" cy="298" r="4" /><circle cx="76" cy="335" r="5" />
          </g>
        </g>
      </defs>
      <g stroke="currentColor" stroke-width="2.5" opacity=".58">
        <use href="#cyvi-board" />
        <use href="#cyvi-board" transform="translate(540 0) scale(-1 1)" />
      </g>
      <g class="signal" stroke="var(--cta-bg)" stroke-width="4">
        <path d="M-13 275H57L102 230H171" />
        <path d="M536 203H502L473 174H395" />
      </g>
      <use href="#cyvi-shield" stroke="currentColor" stroke-width="3" transform="translate(-19 -15) scale(1.07)" />
      <use href="#cyvi-shield" fill="url(#cyvi-glass)" stroke="var(--br2-dk-3)" stroke-width="5" />
      <use href="#cyvi-shield" stroke="white" opacity=".88" stroke-width="3" transform="translate(19 15) scale(.93)" />
      <path d="M270 54Q335 96 415 105V184Q415 308 270 382Z" fill="#004771" opacity=".19" />
      <g class="sparks" stroke="currentColor" stroke-width="4">
        <path d="M89 70h18m-9-9v18M415 369h24m-12-12v24M455 65h12m-6-6v12M128 371h14m-7-7v14" />
        <path stroke="var(--cta-bg)" d="M193 41h10m-5-5v10M27 155h13m-6.5-6.5v13M504 145h20m-10-10v20M380 350h12m-6-6v12" />
      </g>
    </svg>
    <img src="/contents/cyber/assets/cyvi.webp" width="720" height="1080" alt="" fetchpriority="high" />
  </div>
</template>

<style scoped>
.cyvi {
  position: relative;
  color: var(--page-link);
  aspect-ratio: 540 / 440;
  width: 100%;
  pointer-events: none;
}
.cyvi::before {
  content: '';
  position: absolute;
  inset: -10% -30%;
  background: radial-gradient(currentColor 1.3px, transparent 1.6px) center / 15px 15px;
  opacity: .24;
  mask-image: radial-gradient(ellipse, black 12%, transparent 70%);
}
svg { position: absolute; inset: 0; width: 100%; overflow: visible; }
img {
  position: absolute;
  height: 106%;
  width: auto;
  left: 52%;
  top: -4%;
  translate: -50% 0;
  filter: drop-shadow(0 13px 10px rgb(3 35 73 / 35%));
}
.signal { stroke-dasharray: 14 210; }
@media (prefers-reduced-motion: no-preference) {
  img { animation: hover 4.5s ease-in-out infinite; }
  .signal { animation: signal 2.8s linear infinite; }
  .sparks { animation: twinkle 3s ease-in-out infinite; }
}
@keyframes hover { 50% { transform: translateY(-2.2%); } }
@keyframes signal { to { stroke-dashoffset: -224; } }
@keyframes twinkle { 50% { opacity: .45; } }
</style>
