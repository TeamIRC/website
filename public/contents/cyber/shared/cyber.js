// Le lecteur Vue conserve le volume. Les jeux n'ont pas accès au stockage du site.
window.CYBER = {
  volume: 80,

  // Les saisies du joueur restent du texte dans les écrans simulés.
  escapeText(value) {
    const node = document.createElement('span');
    node.textContent = value;
    return node.innerHTML;
  },

  getVolume() {
    return this.volume;
  },

  setVolume(v) {
    v = Math.max(0, Math.min(100, parseInt(v, 10) || 0));
    this.volume = v;
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'cyvi:volume', value: v }, location.origin);
    }

    // Applique à tout l'audio/video déjà dans la page
    document.querySelectorAll('audio, video').forEach(el => {
      try { el.volume = v / 100; } catch {}
    });

    // Met à jour tous les sliders et affichages présents
    document.querySelectorAll('[data-cyber-vol-slider]').forEach(el => {
      if (parseInt(el.value, 10) !== v) el.value = v;
    });
    document.querySelectorAll('[data-cyber-vol-val]').forEach(el => {
      el.textContent = v + '%';
    });
  },

  mountVolumeWidget(target) {
    const el = document.querySelector(target);
    const v = this.getVolume();

    el.innerHTML = `
      <div class="cyber-volume">
        <span class="cyber-volume-icon">🔊</span>
        <input type="range" min="0" max="100" value="${v}" data-cyber-vol-slider aria-label="Volume" />
        <span class="cyber-volume-val" data-cyber-vol-val>${v}%</span>
      </div>
    `;

    el.querySelector('[data-cyber-vol-slider]').addEventListener('input', e => {
      this.setVolume(e.target.value);
    });
  },

  /* Joue le son "Faah" sur les mauvaises réponses (commun à tous les jeux). */
  playFail() {
    try {
      // On instancie à chaque fois pour permettre les sons rapprochés (overlap)
      const audio = new Audio('../assets/Faah.mp3');
      audio.volume = this.getVolume() / 100;
      audio.play().catch(() => {});
    } catch (e) { /* silencieux */ }
  },

  exit() {
    if (window.parent === window) location.assign('/ressources/cyber#missions');
    else window.parent.postMessage({ type: 'cyvi:exit' }, location.origin);
  },

  /* Joue la vidéo d'intro plein écran. Appelle onEnd à la fin (ou skip). */
  playIntro(src, onEnd) {
    const overlay = document.createElement('div');
    overlay.className = 'intro-video-overlay';
    const v0 = this.getVolume();
    overlay.innerHTML = `
      <video class="intro-video" src="${src}" autoplay playsinline></video>
      <div class="intro-volume">
        <span>🔊</span>
        <input type="range" min="0" max="100" value="${v0}" data-cyber-vol-slider aria-label="Volume vidéo" />
        <span data-cyber-vol-val>${v0}%</span>
      </div>
      <button class="intro-skip" type="button">⏭ Passer l'intro</button>
    `;
    document.body.appendChild(overlay);

    const video = overlay.querySelector('video');
    const skip = overlay.querySelector('.intro-skip');
    const slider = overlay.querySelector('[data-cyber-vol-slider]');
    video.volume = v0 / 100;
    slider.addEventListener('input', e => this.setVolume(e.target.value));

    let done = false;
    const finish = () => {
      if (done) return; done = true;
      overlay.classList.add('exit');
      try { video.pause(); } catch {}
      setTimeout(() => {
        overlay.remove();
        if (onEnd) onEnd();
      }, 350);
    };

    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    skip.addEventListener('click', finish);

    // Le navigateur peut bloquer la lecture sonore dans un cadre isolé.
    video.play().catch(() => {
      if (done) return;
      const play = document.createElement('button');
      play.className = 'intro-play';
      play.textContent = '▶ Lire l’intro';
      play.onclick = () => video.play().then(() => play.remove(), finish);
      overlay.appendChild(play);
    });
  },

  init() {
    const volume = new URLSearchParams(location.search).get('volume');
    this.setVolume(volume ?? this.volume);
    if (window.parent === window) return;

    document.documentElement.classList.add('embedded');
    window.addEventListener('message', event => {
      if (event.source !== window.parent || event.origin !== location.origin || event.data !== 'cyvi:leave') return;
      // Réutiliser la confirmation du jeu uniquement pendant la partie.
      if (document.querySelector('#hud:not(.hidden)') && !document.querySelector('.tg-overlay')) {
        document.querySelector('#btnHome').click();
      } else {
        this.exit();
      }
    });
  },

  /* =========================================================
     HISTORIQUE & MODE LECTURE (snapshots)
     Utilisable dans tous les jeux qui ont un bouton #btnBack
     ========================================================= */
  HISTORY: [],
  _reviewIdx: -1,

  snapshot(label, selector) {
    const sel = selector || '.screen.active .mg-stage, .screen.active .mg-content, .screen.active section, .screen.active';
    const el = document.querySelector(sel);
    if (!el) return;
    const clone = el.cloneNode(true);
    clone.inert = true;
    clone.querySelectorAll('.feedback-next').forEach(b => b.remove());
    this.HISTORY.push({ html: clone.outerHTML, label });
    this._updateBackBtn();
  },

  _updateBackBtn() {
    const btn = document.getElementById('btnBack');
    if (btn) btn.disabled = this.HISTORY.length === 0;
  },

  resetHistory() {
    this.HISTORY = [];
    this._updateBackBtn();
  },

  openReview(idx) {
    if (idx === undefined) idx = this.HISTORY.length - 1;
    if (idx < 0 || idx >= this.HISTORY.length) return;
    this._reviewIdx = idx;

    let modal = document.getElementById('cyberReviewModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cyberReviewModal';
      modal.className = 'cyber-review-modal';
      modal.innerHTML = `
        <div class="cyber-review-card">
          <div class="cyber-review-head">
            <span class="cyber-review-tag">📖 Mode lecture — étape passée</span>
            <button class="cyber-review-close" id="cyberReviewClose" aria-label="Fermer">✕</button>
          </div>
          <div class="cyber-review-label" id="cyberReviewLabel"></div>
          <div class="cyber-review-body" id="cyberReviewBody"></div>
          <div class="cyber-review-nav">
            <button id="cyberReviewPrev">← Encore avant</button>
            <button id="cyberReviewReturn">▶ Revenir au jeu</button>
            <button id="cyberReviewNext">Après →</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById('cyberReviewPrev').onclick = () => CYBER.openReview(CYBER._reviewIdx - 1);
      document.getElementById('cyberReviewNext').onclick = () => CYBER.openReview(CYBER._reviewIdx + 1);
      document.getElementById('cyberReviewReturn').onclick = () => CYBER.closeReview();
      document.getElementById('cyberReviewClose').onclick = () => CYBER.closeReview();
      modal.addEventListener('click', e => { if (e.target === modal) CYBER.closeReview(); });
      document.addEventListener('keydown', e => {
        const m = document.getElementById('cyberReviewModal');
        if (!m || m.classList.contains('hidden')) return;
        if (e.key === 'Escape') CYBER.closeReview();
        else if (e.key === 'ArrowLeft') CYBER.openReview(CYBER._reviewIdx - 1);
        else if (e.key === 'ArrowRight') CYBER.openReview(CYBER._reviewIdx + 1);
      });
    }
    modal.classList.remove('hidden');
    const item = this.HISTORY[idx];
    document.getElementById('cyberReviewLabel').textContent = `${item.label}  ·  (${idx + 1} / ${this.HISTORY.length})`;
    const body = document.getElementById('cyberReviewBody');
    body.innerHTML = item.html;
    body.scrollTop = 0;
    document.getElementById('cyberReviewPrev').disabled = idx <= 0;
    document.getElementById('cyberReviewNext').disabled = idx >= this.HISTORY.length - 1;
  },

  closeReview() {
    const m = document.getElementById('cyberReviewModal');
    if (m) m.classList.add('hidden');
  },
};

document.addEventListener('DOMContentLoaded', () => window.CYBER.init());
