/* Connectés — Version famille */
const STATE = {
  score:0, parentName:'', kidName:'',
  sideChoices: {},  // per-moment per-side
  selectedPhotos:[], charte:[],
  recapKey:null, recapNext:null,
};
const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const SCREEN = {
  home:'screen-home', m1:'screen-m1', m2:'screen-m2', m3:'screen-m3', m4:'screen-m4',
  m5:'screen-m5', m6:'screen-m6', recap:'screen-recap', end:'screen-end',
};
const SCORED = ['m1','m2','m3','m4','m5','m6'];
let flowLocked = false, currentKey = 'home';
const INIT = {};

function goto(key) {
  if (flowLocked) return;
  flowLocked = true;
  currentKey = key;
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(SCREEN[key]).classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  const idx = SCORED.indexOf(key);
  if (idx >= 0) setIndex(idx+1);
  else if (key === 'end') setIndex(SCORED.length);
  setTimeout(() => { flowLocked = false; if (INIT[key]) INIT[key](); }, 50);
}
function setIndex(n){ $('#progressLabel').textContent = `Moment ${n} / ${SCORED.length}`; $('#progressBar').style.width = Math.min(100,n/SCORED.length*100)+'%'; }
function updateHud(){ $('#scoreValue').textContent = STATE.score; }
function addScore(n){ STATE.score = Math.max(0, STATE.score+n); updateHud(); }
function showHud(){ $('#hud').classList.remove('hidden'); }
let toastT; function toast(m,t=''){ const el=$('#toast'); el.className='toast '+t; el.textContent=m; el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'),3200); if (t==='ko' && window.CYBER) CYBER.playFail(); }

function applyNames() {
  const p = STATE.parentName || 'le parent';
  const k = STATE.kidName || 'le/la jeune';
  $$('.parent-name').forEach(el => el.textContent = p);
  $$('.kid-name').forEach(el => el.textContent = k);
}

/* RECAPS */
const RECAPS = {
  m1: {
    what:"Un SMS qui semble banal peut déclencher toute une chaîne d'ennuis. L'important n'est pas de ne jamais se tromper : c'est de pouvoir PARLER quand on doute.",
    good:"Côté jeune : montrer le SMS à un adulte, supprimer sans cliquer.\nCôté parent : accueillir la question sans gronder, expliquer pourquoi c'est suspect.",
  },
  m2: {
    what:"Les arnaques touchent tout le monde, y compris les adultes. Le jeune peut souvent repérer des indices que le parent pressé ne voit pas.",
    good:"Côté jeune : prendre le rôle de « coach » sans moquerie.\nCôté parent : accepter d'apprendre, ouvrir le site officiel à la main au lieu de cliquer dans le mail.",
  },
  m3: {
    what:"Les arnaques aux V-Bucks / skins gratuits sont parmi les plus efficaces chez les jeunes. La meilleure défense = en parler, prévenir les potes, et oser le dire aux parents sans peur d'être puni.",
    good:"Côté jeune : prévenir Lucas + en parler à la maison = double victoire.\nCôté parent : valoriser le partage, ne pas punir l'attention portée. La sanction éteint la confiance.",
  },
  m4: {
    what:"Une story est publique, accessible à n'importe qui, pour toujours. Décider ensemble ce qui se partage crée la règle la plus importante : « avant de publier, on se demande deux fois ».",
    good:"Photo d'un lieu privé + uniforme = non. Photo sans info identifiable = OK. Ami·e sur la photo = toujours demander son accord ET celui de ses parents.",
  },
  m5: {
    what:"Les parents / grands-parents partagent parfois de fausses infos sans le savoir. Corriger en public blesse. Corriger en privé aide.",
    good:"Un DM bienveillant + un outil simple (Hoaxbuster, AFP Factuel) = la personne apprend sans se sentir attaquée. On peut aussi poster un « truc utile » dans le groupe sans viser qui que ce soit.",
  },
  m6: {
    what:"Une charte n'est pas un contrat de sanctions, c'est un engagement mutuel. Elle fonctionne quand les DEUX parties la respectent — parents inclus.",
    good:"Affichez la charte sur le frigo. Relisez-la tous les 2-3 mois. Elle évolue avec l'âge et les nouvelles plateformes.",
  },
};
function showRecap(key, next) {
  if (window.CYBER) CYBER.snapshot(`Moment ${labelOf(key)}`, '.screen.active');
  STATE.recapKey = key;
  STATE.recapNext = next;
  goto('recap');
}
INIT.recap = () => {
  const r = RECAPS[STATE.recapKey];
  $('#recapTitle').textContent = 'Debrief — ' + labelOf(STATE.recapKey);
  $('#recapWhat').textContent = r.what;
  $('#recapGood').textContent = r.good;
  $('#btnRecapNext').onclick = () => goto(STATE.recapNext);
};
function labelOf(k) {
  return {m1:'7h30 SMS', m2:'10h bureau', m3:'12h école', m4:'16h photos', m5:'20h WhatsApp', m6:'22h charte'}[k];
}

/* HOME */
INIT.home = () => {};
function initHomeOnce() {
  $('#btnStart').onclick = () => {
    STATE.parentName = $('#inputParent').value.trim() || 'Parent';
    STATE.kidName = $('#inputKid').value.trim() || 'Noah';
    applyNames();
    showHud();
    goto('m1');
  };
}

/* MOMENT 1 — SMS */
INIT.m1 = () => {
  applyNames();
  const btnNext = $('#btnM1Next');
  btnNext.disabled = true;
  let kidDone = false, parentDone = false;
  const kid = $$('#screen-m1 .side.kid .choice');
  const parent = $$('#screen-m1 .side.parent .choice');

  function wire(group, flag) {
    group.forEach(b => b.disabled = false);
    group.forEach(b => b.classList.remove('correct','wrong'));
    let handled = false;
    group.forEach(btn => {
      btn.onclick = () => {
        if (handled) return; handled = true;
        const correct = btn.dataset.correct === 'true';
        group.forEach(x => x.disabled = true);
        btn.classList.add(correct ? 'correct' : 'wrong');
        if (correct) { addScore(10); toast(btn.dataset.fb,'ok'); }
        else { addScore(-3); toast(btn.dataset.fb,'ko'); }
        if (flag === 'kid') kidDone = true; else parentDone = true;
        if (kidDone && parentDone) btnNext.disabled = false;
      };
    });
  }
  wire(kid,'kid');
  wire(parent,'parent');
  btnNext.onclick = () => showRecap('m1','m2');
};

/* MOMENT 2 — MAIL NETFLIX */
INIT.m2 = () => {
  applyNames();
  const btn = $('#btnM2Validate');
  btn.disabled = true;
  const checks = $$('#screen-m2 .check-item');
  const parentBtns = $$('#screen-m2 .side.parent .choice');

  let checksDone = false, parentDone = false;
  let checkValidated = false;

  checks.forEach(c => c.classList.remove('ok','bad'));
  // Listen to any change on checkboxes; require at least one
  checks.forEach(c => {
    const cb = c.querySelector('input');
    cb.checked = false;
    cb.onchange = () => {
      const any = checks.some(x => x.querySelector('input').checked);
      checksDone = any;
      refresh();
    };
  });

  let handled = false;
  parentBtns.forEach(b => b.disabled = false);
  parentBtns.forEach(b => b.classList.remove('correct','wrong'));
  parentBtns.forEach(btn2 => {
    btn2.onclick = () => {
      if (handled) return; handled = true;
      const correct = btn2.dataset.correct === 'true';
      parentBtns.forEach(x => x.disabled = true);
      btn2.classList.add(correct ? 'correct' : 'wrong');
      if (correct) { addScore(10); toast(btn2.dataset.fb,'ok'); }
      else { addScore(-3); toast(btn2.dataset.fb,'ko'); }
      parentDone = true;
      refresh();
    };
  });

  function refresh(){ btn.disabled = !(checksDone && parentDone); }

  btn.onclick = () => {
    if (!checkValidated) {
      // Score des checks côté jeune
      let correct = 0, wrong = 0;
      checks.forEach(c => {
        const cb = c.querySelector('input');
        const ok = cb.dataset.ok === 'true';
        if (cb.checked && ok)   { correct++; c.classList.add('ok'); }
        if (cb.checked && !ok)  { wrong++; c.classList.add('bad'); }
      });
      addScore(correct*4 - wrong*2);
      toast(`Le jeune a repéré ${correct}/3 indices${wrong>0?' (+ '+wrong+' faux)':''}`, correct>=2 && wrong===0 ? 'ok':'ko');
      checkValidated = true;
    }
    setTimeout(() => showRecap('m2','m3'), 1200);
  };
};

/* MOMENT 3 — V-BUCKS */
INIT.m3 = () => {
  applyNames();
  const btn = $('#btnM3Validate');
  btn.disabled = true;
  const kid = $$('#screen-m3 .side.kid .choice');
  const parent = $$('#screen-m3 .side.parent .choice');
  let kidDone = false, parentDone = false;

  function wire(group, tag) {
    group.forEach(b => { b.disabled = false; b.classList.remove('correct','wrong'); });
    let handled = false;
    group.forEach(b => {
      b.onclick = () => {
        if (handled) return; handled = true;
        const correct = b.dataset.correct === 'true';
        group.forEach(x => x.disabled = true);
        b.classList.add(correct ? 'correct' : 'wrong');
        if (correct) { addScore(10); toast(b.dataset.fb,'ok'); }
        else { addScore(-3); toast(b.dataset.fb,'ko'); }
        if (tag === 'kid') kidDone = true; else parentDone = true;
        if (kidDone && parentDone) btn.disabled = false;
      };
    });
  }
  wire(kid,'kid'); wire(parent,'parent');
  btn.onclick = () => showRecap('m3','m4');
};

/* MOMENT 4 — PHOTOS */
INIT.m4 = () => {
  applyNames();
  const cards = $$('#screen-m4 .photo-card');
  const okEl = $('#photoOk');
  const koEl = $('#photoKo');
  okEl.textContent = koEl.textContent = '0';
  $('#btnM4Validate').disabled = false;
  let picks = {};
  cards.forEach(c => { c.classList.remove('picked','rejected','feedback-shown'); });
  cards.forEach((c, i) => {
    c.onclick = () => {
      if (c.classList.contains('feedback-shown')) return;
      // Toggle picked / rejected
      if (!picks[i]) picks[i] = 'picked'; else if (picks[i] === 'picked') picks[i] = 'rejected'; else delete picks[i];
      c.classList.remove('picked','rejected');
      if (picks[i]) c.classList.add(picks[i]);
      const ok = Object.values(picks).filter(v => v === 'picked').length;
      const ko = Object.values(picks).filter(v => v === 'rejected').length;
      okEl.textContent = ok;
      koEl.textContent = ko;
    };
  });

  $('#btnM4Validate').onclick = () => {
    let score = 0;
    cards.forEach((c, i) => {
      const safe = c.dataset.safe === 'true';
      const pick = picks[i];
      if (pick === 'picked' && safe)   { score += 8; }
      else if (pick === 'picked' && !safe) { score -= 5; toast(c.dataset.fb,'ko'); }
      else if (pick === 'rejected' && !safe){ score += 5; }
      else if (pick === 'rejected' && safe) { score -= 3; }
      c.classList.add('feedback-shown');
    });
    addScore(score);
    toast(`Score photos : ${score>=0?'+':''}${score}`, score>=0 ? 'ok':'ko');
    $('#btnM4Validate').disabled = true;
    setTimeout(() => showRecap('m4','m5'), 1500);
  };
};

/* MOMENT 5 — WHATSAPP */
INIT.m5 = () => {
  applyNames();
  const btns = $$('#screen-m5 .choice');
  btns.forEach(b => { b.disabled = false; b.classList.remove('correct','wrong'); });
  let done = false;
  btns.forEach(b => {
    b.onclick = () => {
      if (done) return; done = true;
      const correct = b.dataset.correct === 'true';
      btns.forEach(x => x.disabled = true);
      b.classList.add(correct ? 'correct' : 'wrong');
      if (correct) { addScore(15); toast(b.dataset.fb,'ok'); }
      else { addScore(-3); toast(b.dataset.fb,'ko'); }
      setTimeout(() => showRecap('m5','m6'), 1500);
    };
  });
};

/* MOMENT 6 — CHARTE */
INIT.m6 = () => {
  const labels = $$('#charteList label');
  labels.forEach(l => l.classList.remove('picked'));
  labels.forEach(l => {
    const cb = l.querySelector('input');
    cb.checked = false;
    cb.onchange = () => l.classList.toggle('picked', cb.checked);
  });
  $('#btnM6Validate').onclick = () => {
    const picked = $$('#charteList input[data-charte]').filter(cb => cb.checked);
    if (picked.length < 3) { toast('🤝 Cochez au moins 3 règles à adopter en famille.','ko'); return; }
    STATE.charte = picked.map(cb => cb.closest('label').querySelector('span').textContent.trim());
    addScore(picked.length * 5);
    toast(`🎉 ${picked.length} règles adoptées ! +${picked.length*5} pts`,'ok');
    setTimeout(() => goto('end'), 1500);
  };
};

/* END — CHARTE */
INIT.end = () => {
  applyNames();
  $('#famName').textContent = (STATE.parentName && STATE.kidName) ? `${STATE.parentName} & ${STATE.kidName}` : '—';
  const ul = $('#charteSelected');
  ul.innerHTML = '';
  if (STATE.charte && STATE.charte.length) {
    STATE.charte.forEach(txt => {
      const li = document.createElement('li');
      li.textContent = '✓ ' + txt;
      ul.appendChild(li);
    });
  }
  $('#charteDate').textContent = 'Signée le ' + new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
};

document.addEventListener('DOMContentLoaded', () => {
  if (window.CYBER) {
    CYBER.mountVolumeWidget('#volumeSlot');
    CYBER.playIntro('../assets/FinalFinalrender8.mp4');
    $('#btnBack').onclick = () => CYBER.openReview();
    CYBER._updateBackBtn();
  }
  initHomeOnce();
  setIndex(0); updateHud();
  INIT.home();

  // Bouton retour accueil + confirmation
  const exitModal = $('#exitModal');
  $('#btnHome').onclick = () => exitModal.classList.remove('hidden');
  $('#exitCancel').onclick = () => exitModal.classList.add('hidden');
  $('#exitConfirm').onclick = () => CYBER.exit();
  exitModal.onclick = e => { if (e.target === exitModal) exitModal.classList.add('hidden'); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !exitModal.classList.contains('hidden')) exitModal.classList.add('hidden');
  });
  $('#btnPrint').onclick = () => window.print();
  $('#btnReplay').onclick = () => {
    STATE.score = 0;
    STATE.charte = [];
    if (window.CYBER) CYBER.resetHistory();
    updateHud(); setIndex(0);
    $('#hud').classList.add('hidden');
    goto('home');
  };
});
