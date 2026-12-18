/* ============== CICADA — Initiation des nouveaux agents ==============
   10 phases. Validation client par SHA-256(salt + answer).
   Ne contient AUCUNE réponse en clair — seulement les hashes.
   Pour un vrai déploiement, déplacer la validation côté serveur.
*/

const SALT = 'omega-3301-zeta';

/* Rendu d'un échiquier — placement : { e4:'wn', g8:'bk', ... }
   couleur+pièce : w/b + k q r b n p */
function chessBoard(placement, sel, last) {
  const GLYPH = {
    wk:'♔', wq:'♕', wr:'♖', wb:'♗', wn:'♘', wp:'♙',
    bk:'♚', bq:'♛', br:'♜', bb:'♝', bn:'♞', bp:'♟',
  };
  last = last || [];
  const files = ['a','b','c','d','e','f','g','h'];
  let html = '<div class="chess-wrap"><div class="chess-board">';
  for (let r = 8; r >= 1; r--) {
    for (let f = 0; f < 8; f++) {
      const sq = files[f] + r;
      const dark = (f + r) % 2 === 0;
      const p = placement[sq];
      let cls = 'chess-sq ' + (dark ? 'dk' : 'lt');
      if (sq === sel) cls += ' sel';
      if (last.indexOf(sq) !== -1) cls += ' lm';
      html += `<button class="${cls}" data-sq="${sq}" aria-label="${sq} ${GLYPH[p] || ''}">${p ? `<span class="chess-pc ${p[0] === 'w' ? 'cw' : 'cb'}">${GLYPH[p]}</span>` : ''}</button>`;
    }
  }
  html += '</div><div class="chess-files">';
  files.forEach(f => html += `<span>${f}</span>`);
  html += '</div></div>';
  return html;
}

const PUZZLES = [
  {
    n: 1,
    label: 'κ.001',
    prompt: `
      <p>Ce que la machine lit, l'humain doit comprendre.</p>
      <pre class="puzzle-data">43 79 56 69 20 33 33 30 31</pre>
      <p><em>(la réponse est ce qui était écrit)</em></p>
    `,
    hash: 'a74599569c54bccee90f714b25e51b1aea4d08069c7779a212bc8da845da36d7',
  },
  {
    n: 2,
    label: 'κ.002',
    prompt: `
      <p>Les Blancs jouent et matent en <strong>3 coups</strong>. <em>Le mat de l'étouffé.</em></p>
      <p><em>Clique une pièce blanche, puis sa case d'arrivée. Les Noirs répondent tout seuls.</em></p>
      <div id="chessHost"></div>
      <div class="chess-status" id="chessStatus">À toi de jouer — Blancs au trait.</div>
    `,
    interactive: true,
    mount() {
      const placement = { g1:'wk', b3:'wq', f7:'wn', g8:'bk', f8:'br', g7:'bp', h7:'bp' };
      const white = [ { f:'f7', t:'h6' }, { f:'b3', t:'g8' }, { f:'h6', t:'f7' } ];
      const black = [ { f:'g8', t:'h8' }, { f:'f8', t:'g8' } ];
      let step = 0, sel = null, busy = false, last = [];
      const host = document.getElementById('chessHost');
      const statusEl = document.getElementById('chessStatus');

      function setStatus(msg, cls) {
        statusEl.textContent = msg;
        statusEl.className = 'chess-status' + (cls ? ' ' + cls : '');
      }
      function applyMove(m) {
        const pc = placement[m.f];
        delete placement[m.f];
        placement[m.t] = pc;
        last = [m.f, m.t];
      }
      function paint() {
        const focus = document.activeElement?.dataset.sq;
        host.innerHTML = chessBoard(placement, sel, last);
        host.querySelectorAll('.chess-sq').forEach(c =>
          c.addEventListener('click', () => onCell(c.dataset.sq)));
        if (focus) host.querySelector(`[data-sq="${focus}"]`)?.focus({ preventScroll: true });
      }
      function onCell(sq) {
        if (busy) return;
        const pc = placement[sq];
        if (sel === null) {
          if (pc && pc[0] === 'w') { sel = sq; paint(); }
          return;
        }
        if (sq === sel) { sel = null; paint(); return; }
        if (pc && pc[0] === 'w') { sel = sq; paint(); return; }
        const exp = white[step];
        if (sel === exp.f && sq === exp.t) {
          applyMove({ f: sel, t: sq });
          sel = null; paint();
          const reply = black[step];
          step++;
          if (reply) {
            busy = true;
            setStatus('Les Noirs répondent…', '');
            setTimeout(() => {
              applyMove(reply); paint(); busy = false;
              setStatus('Bien joué. À toi.', 'ok');
            }, 600);
          } else {
            setStatus('✓ Échec et mat. Roi étouffé.', 'ok');
            solveCurrent();
          }
        } else {
          sel = null; paint();
          setStatus('✗ Ce n\'est pas le bon coup. Réessaie.', 'err');
          host.classList.remove('shake'); void host.offsetWidth; host.classList.add('shake');
        }
      }
      paint();
    },
  },
  {
    n: 3,
    label: 'κ.003',
    prompt: `
      <p>Compte les vivants dans <code>0xCAFE</code>.</p>
      <p><em>(les vivants se comptent en bits.)</em></p>
    `,
    hash: '85ae725d6ddb4385e022d985d1c4f0e31cbf6d00c1d1bbf0f20407ea4d18622b',
  },
  {
    n: 4,
    label: 'κ.004',
    prompt: `
      <p>Une longueur se coupe.</p>
      <p>Le tout est au grand ce que le grand est au petit.</p>
      <p><em>Donne ce rapport. (3 décimales, point décimal)</em></p>
    `,
    hash: '1c332b77704b249c97b8671a5fd5e14c8121e68b5f3d79c6c318ade82034af2e',
  },
  {
    n: 5,
    label: 'κ.005',
    prompt: `
      <p>Que vient ensuite ?</p>
      <pre class="puzzle-data">1, 11, 21, 1211, 111221, ?</pre>
    `,
    hash: '41971e22bf74f8cfc04c8858eb01429d6980e41ec53b123c29e54f648c03d379',
  },
  {
    n: 6,
    label: 'κ.006',
    prompt: `
      <p>Que retourne <code>f(10)</code> ?</p>
      <pre class="puzzle-data">const f = n =&gt; n &lt; 2 ? n : f(n-1) + f(n-2);</pre>
    `,
    hash: 'b34093e7f6b3163e16fec77f819c6127479046edfb1287f350bbcb00fc856668',
  },
  {
    n: 7,
    label: 'κ.007',
    prompt: `
      <p>Trois agents. Toujours sincères, ou toujours menteurs.</p>
      <pre class="puzzle-data">A : « B est menteur. »
B : « A et C sont du même type. »
C : « A est sincère. »</pre>
      <p>Qui ment ? <em>(initiales en minuscules, sans espace ni virgule)</em></p>
    `,
    hash: '354490683e33cca4d2b5ba0274f7cab89784e8bae69c1f32e050ef8fba92c0a6',
  },
  {
    n: 8,
    label: 'κ.008',
    prompt: `
      <p>Quatre agents (1, 2, 5, 10) doivent traverser un pont.</p>
      <p>Une <strong>seule lampe</strong>, partagée. Maximum <strong>deux</strong> à la fois. Le temps de traversée d'une paire = le plus lent des deux.</p>
      <p>Combien de minutes au minimum ?</p>
    `,
    hash: '6dbedc8c480cb487199ebbae6e6701bb7d9f83119ca245b360e269bb409d62e5',
  },
  {
    n: 9,
    label: 'κ.009',
    prompt: `
      <p>Quelle est l'origine de ce signal :</p>
      <pre class="puzzle-data">WVdkbGJuUT0=</pre>
      <p><em>(retire les couches.)</em></p>
    `,
    hash: '50636f8667db4a1d5e6b676c4fe75749107cc477fef27d58d9ee6d2b37a44452',
  },
  {
    n: 10,
    label: 'κ.010',
    prompt: `
      <p>Le dernier mot attend dans la trame.</p>
      <p><em>(il n'a jamais été visible — mais il a toujours été là.)</em></p>
    `,
    hash: 'af729614c27be29adee8b733cbf54f1d3834e591aa720a278db0242bbbfe706e',
  },
];

const STATE = { current: 0 };

const $ = s => document.querySelector(s);

async function sha256(text) {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function loadProgress() {
  const p = parseInt(new URLSearchParams(location.search).get('progress') || '0', 10);
  STATE.current = isNaN(p) ? 0 : Math.max(0, Math.min(PUZZLES.length, p));
}

function saveProgress() {
  window.parent.postMessage({ type: 'cyvi:progress', value: STATE.current }, location.origin);
}

function toRoman(n) {
  const r = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  return r[n - 1] || String(n);
}

function updateProgressBar() {
  $('#cicProgressFill').style.width = `${(STATE.current / PUZZLES.length) * 100}%`;
  if (STATE.current >= PUZZLES.length) {
    $('#cicProgressLabel').textContent = 'COMPLET';
  } else {
    $('#cicProgressLabel').textContent = `PHASE ${toRoman(STATE.current + 1)}`;
  }
}

function renderPuzzle() {
  if (STATE.current >= PUZZLES.length) return renderFinal();
  const p = PUZZLES[STATE.current];
  const stage = $('#cicStage');
  stage.innerHTML = `
    <div class="puzzle-label">${p.label}</div>
    <div class="puzzle-prompt">${p.prompt}</div>
    ${p.interactive ? '' : `
    <form class="puzzle-form" id="puzzleForm" autocomplete="off">
      <input type="text" id="puzzleInput" aria-label="Ta réponse" placeholder="…" autocomplete="off" spellcheck="false" />
      <button type="submit" aria-label="Valider">▶</button>
    </form>`}
    <div class="puzzle-feedback" id="puzzleFeedback" role="status"></div>
  `;
  if (p.interactive) {
    if (p.mount) p.mount();
  } else {
    setTimeout(() => $('#puzzleInput').focus(), 30);
    $('#puzzleForm').addEventListener('submit', onSubmit);
  }
}

let nextPhase;
function solveCurrent() {
  if (nextPhase) return;
  const fb = $('#puzzleFeedback');
  if (fb) { fb.textContent = '✓ accès accordé'; fb.className = 'puzzle-feedback success'; }
  nextPhase = setTimeout(() => {
    nextPhase = null;
    STATE.current += 1;
    saveProgress();
    updateProgressBar();
    renderPuzzle();
  }, 850);
}

async function onSubmit(e) {
  e.preventDefault();
  const input = $('#puzzleInput');
  const fb = $('#puzzleFeedback');
  const stage = $('#cicStage');
  const v = input.value.trim().toLowerCase();
  if (!v || nextPhase) return;

  const computed = await sha256(SALT + v);
  const expected = PUZZLES[STATE.current].hash;

  if (computed === expected) {
    input.disabled = true;
    solveCurrent();
  } else {
    fb.textContent = '✗ rejeté';
    fb.className = 'puzzle-feedback error';
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    input.select();
  }
}

function renderFinal() {
  const stage = $('#cicStage');
  stage.innerHTML = `
    <div class="cic-final">
      <div class="cic-final-glyph">🦗</div>
      <h2>AGENT RECRUTÉ</h2>
      <p>Tu as franchi les dix phases.</p>
      <p>La prochaine étape ne se trouve pas ici. Elle te trouvera.</p>
      <p class="cic-final-tag">— "We are Cicada. We are watching." —</p>
    </div>
  `;
}

function resetProgress() {
  clearTimeout(nextPhase);
  nextPhase = null;
  STATE.current = 0;
  saveProgress();
  updateProgressBar();
  renderPuzzle();
}

document.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  updateProgressBar();
  renderPuzzle();
  $('#cicReset').onclick = () => {
    $('#resetDialog').returnValue = 'cancel';
    $('#resetDialog').showModal();
  };
  $('#resetDialog').onclose = () => {
    if ($('#resetDialog').returnValue === 'reset') resetProgress();
  };
});
