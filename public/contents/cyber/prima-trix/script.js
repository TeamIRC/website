/* =========================================================
   Dark Protocol — script
   Cible : 12-17 ans. Cyber-enquête autour d'Alex.
   ========================================================= */

const STATE = {
  score: 0,
  errors: 0,
  agentName: '',
  recapScene: null,
  recapNext: null,
  lastCorrect: null,
  playerAnswer: null,
};

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const SCREEN = {
  home:'screen-home', intro:'screen-intro', morphchoice:'screen-morphchoice',
  redpill:'screen-redpill', bluepill:'screen-bluepill',
  sms:'screen-sms', hibp:'screen-hibp', wifi:'screen-wifi',
  discord:'screen-discord', zip:'screen-zip', call:'screen-call',
  fakebank:'screen-fakebank', crack:'screen-crack', os:'screen-os',
  recap:'screen-recap',
  final:'screen-final', briefing:'screen-briefing', name:'screen-name', end:'screen-end',
};
const SCORED = ['sms','hibp','wifi','discord','zip','call','fakebank','crack','os'];

let flowLocked = false, currentKey = 'home';
const INIT = {};

function goto(key) {
  if (flowLocked) return;
  flowLocked = true;
  currentKey = key;
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(SCREEN[key]).classList.add('active');
  window.scrollTo({ top:0, behavior:'smooth' });
  const idx = SCORED.indexOf(key);
  if (idx >= 0) setSceneIndex(idx + 1);
  else if (['final','briefing','name','end'].includes(key)) setSceneIndex(SCORED.length);
  setTimeout(() => { flowLocked = false; if (INIT[key]) INIT[key](); }, 50);
}

function setSceneIndex(n, total = SCORED.length, label = 'Indice') {
  $('#progressLabel').textContent = `${label} ${n} / ${total}`;
  $('#progressBar').style.width = Math.min(100, (n/total)*100) + '%';
}
function updateHud() {
  $('#scoreValue').textContent = STATE.score;
  $('#errorsValue').textContent = STATE.errors;
}
function addScore(n) { STATE.score = Math.max(0, STATE.score + n); updateHud(); }
function addError() { STATE.errors++; updateHud(); }
function showHud() { $('#hud').classList.remove('hidden'); }

let toastTimer;
function toast(msg, type = '') {
  const t = $('#toast');
  t.className = 'toast ' + type;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============== INTRO CHAT ============== */
const INTRO = [
  { t:"Toc toc." },
  { t:"Tu ne me connais pas. Mais moi, je t'observe depuis un moment." },
  { t:"Tu cliques. Tu te connectes. Tu te poses parfois les bonnes questions. Pas les autres." },
  { t:"Je m'appelle <strong>IDB</strong>. Et je pense que tu es prêt à voir la matrice." },
  { t:"À toi de choisir ton camp. <em>Red</em>, ou <em>Blue</em>." },
  { t:"Suis-moi." },
];

INIT.home = () => {};
function initHomeOnce() {
  $('#btnStart').onclick = () => { showHud(); goto('intro'); };
}

INIT.intro = async () => {
  const body = $('#ircBody');
  body.innerHTML = '';
  $('#ircPrompt').classList.add('hidden');
  // Cache le HUD pour l'immersion cinématique
  $('#hud').classList.add('hidden');

  for (const m of INTRO) {
    await wait(700);
    printIrcLine(body, m.t);
  }

  await wait(900);
  $('#ircPrompt').classList.remove('hidden');

  const choose = next => {
    document.removeEventListener('keydown', onKey);
    $('#ircYes').onclick = $('#ircNo').onclick = null;
    fadeAndGoto('intro', next);
  };
  const onKey = event => {
    if (event.key.toLowerCase() === 'y') choose('morphchoice');
    if (event.key.toLowerCase() === 'n') choose('home');
  };
  $('#ircYes').onclick = () => choose('morphchoice');
  $('#ircNo').onclick = () => choose('home');
  document.addEventListener('keydown', onKey);
  $('#ircYes').focus();
};

function printIrcLine(body, html) {
  const div = document.createElement('div');
  div.className = 'irc-line';
  div.innerHTML = `<span class="irc-author">IDB :</span><span class="irc-text">${html}</span>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function fadeAndGoto(fromKey, toKey) {
  const screen = document.getElementById(SCREEN[fromKey]);
  if (!screen) { goto(toKey); return; }
  screen.classList.add('fade-out');
  setTimeout(() => {
    screen.classList.remove('fade-out');
    if (toKey === 'home') $('#hud').classList.add('hidden');
    goto(toKey);
  }, 650);
}

/* ============== MORPHCHOICE — pilule rouge / bleue ============== */
INIT.morphchoice = () => {
  // HUD reste caché pour l'effet plein écran
  $('#hud').classList.add('hidden');
  $('#pillRed').onclick  = () => { stopMatrixMusic(4500); playMatrixTransition('redpill');  };
  $('#pillBlue').onclick = () => { stopMatrixMusic(4500); playMatrixTransition('bluepill'); };
};

INIT.redpill = () => {
  $('#hud').classList.remove('hidden');
  $('#btnBackToChoice1').onclick = () => { $('#hud').classList.add('hidden'); goto('morphchoice'); };
  initRedPillMission1();
};

INIT.bluepill = () => {
  $('#hud').classList.remove('hidden');
  $('#btnBackToChoice2').onclick = () => { $('#hud').classList.add('hidden'); goto('morphchoice'); };
  if (typeof initBluePill === 'function') initBluePill();
};

/* ============== RECAPS ============== */
const RECAPS = {
  sms: {
    title:'📱 Indice 1 — Le SMS Chronopost',
    danger:"Un SMS court, urgent, avec un lien dans un domaine bizarre (.xyz). Il vise les gens pressés qui attendent un colis (il y en a TOUJOURS).",
    why:"Les arnaques SMS (smishing) jouent sur : numéro à 10 chiffres vs numéro court officiel, urgence fabriquée, micro-paiement « pour débloquer », domaine imité.",
    goodMove:"Ne JAMAIS cliquer sur un lien dans un SMS sans vérification. Si un colis est vraiment attendu : ouvrir soi-même l'appli du transporteur.",
    player:()=>`Alex a cliqué. C'était l'étape 1 de la chaîne — ${HACKER_NOTE}`,
  },
  hibp: {
    title:'🔍 Indice 2 — Ses mots de passe fuités depuis 2013',
    danger:"Alex utilise le même mot de passe depuis 10 ans. Il apparaît dans 5 fuites connues (Adobe 2013, LinkedIn 2016…).",
    why:"Une fois un mot de passe fuité, les pirates le testent en masse (credential stuffing) sur tous les gros sites : mail, banque, Discord…",
    goodMove:"Un mot de passe DIFFÉRENT par site + un gestionnaire (Bitwarden/KeePass) + 2FA partout où c'est possible. Check haveibeenpwned.com tous les 6 mois.",
    player:()=>"Avec ce même mot de passe, les pirates ont directement ouvert son Discord et son compte Amazon.",
  },
  wifi: {
    title:"📶 Indice 3 — Le Wi-Fi du McDo (MITM)",
    danger:"Un Wi-Fi public ouvert permet au pirate au même endroit d'intercepter TOUT : cookies d'auth, mots de passe, CB.",
    why:"MITM = « Man In The Middle ». Le pirate se place entre toi et Internet. Il peut lire le trafic non chiffré, et même injecter de faux sites.",
    goodMove:"En déplacement : partage de connexion 4G > VPN de confiance >>> Wi-Fi public. Jamais de paiement ou de login sensible en Wi-Fi ouvert.",
    player:()=>"Alex a vérifié son Insta là-bas. Le cookie de session a été volé — le pirate est entré dans son compte sans même avoir le mot de passe.",
  },
  discord: {
    title:'💬 Indice 4 — Le faux skin Discord',
    danger:"Un « pote » Discord devient soudainement étrange, envoie un lien « skin rare » avec domaine typosquatté.",
    why:"Le compte du pote a été piraté avant. Le pirate l'utilise pour propager l'attaque à ses amis — confiance = meilleure arme d'un attaquant.",
    goodMove:"Si un pote change de comportement d'un coup, vérifier hors Discord (SMS, IRL, autre réseau). Un « cadeau non sollicité » = drapeau rouge absolu.",
    player:()=>"Alex a cliqué. Kev n'avait jamais envoyé ça avant — il aurait dû le pinger en vrai.",
  },
  zip: {
    title:'💾 Indice 5 — Le fichier piégé',
    danger:"Un zip de 3 Ko qui contient un .exe + une zip bomb. L'exécutable installe un keylogger silencieux.",
    why:"Un fichier peut être signé/nommé de façon à tromper. Extension .zip → .exe masqué par l'icône. La zip bomb sature l'antivirus pendant que le .exe s'installe.",
    goodMove:"Toujours scanner un fichier inconnu (VirusTotal.com — gratuit, en ligne). Ne jamais exécuter un .exe venu d'un DM.",
    player:()=>"Alex a extrait et double-cliqué. Le keylogger a commencé à loguer toutes ses frappes — y compris les mots de passe et les numéros de carte.",
  },
  call: {
    title:'📞 Indice 6 — L\'appel bancaire IA',
    danger:"Un « conseiller fraude » appelle avec la voix exacte du vrai conseiller (clonée par IA), pousse à donner date de naissance et 3 chiffres CB « pour vérifier ».",
    why:"Le clonage vocal par IA demande juste 30 sec d'audio (une vidéo YouTube suffit). Urgence + voix connue = cerveau qui coopère sans réfléchir.",
    goodMove:"Raccrocher, rappeler la banque via le numéro au dos de la carte. JAMAIS donner ses infos à quelqu'un qui t'appelle, même si « c'est urgent ».",
    player:()=>"Alex a tout donné. À ce stade, le pirate avait son identité, sa CB et le code 3D Secure SMS.",
  },
  fakebank: {
    title:'🏦 Indice 7 — La fausse page bancaire',
    danger:"Le « conseiller » a envoyé un lien vers banque-populaire-securite.fr. Design presque identique — 4 différences subtiles.",
    why:"Les pirates clonent en 10 minutes une page de banque avec un domaine proche. Le design passe — ce qui trahit, c'est l'URL et les détails (footer vide, HTTP sans S).",
    goodMove:"NE JAMAIS saisir ses identifiants depuis un lien externe. Ouvrir sa banque directement (favori navigateur, appli officielle).",
    player:()=>"Alex s'est connecté sur la fausse page. Le pirate a récupéré ses identifiants en clair.",
  },
  crack: {
    title:'🎮 Indice 8 — Le crack GTA 6',
    danger:"« Désactive ton antivirus, ignore les alertes, clique sur Autoriser » — un installateur qui demande ça EST un malware.",
    why:"Les cracks contiennent quasi systématiquement des keyloggers, des ransomwares ou des mineurs de crypto. Il n'y a pas de miracle économique.",
    goodMove:"Acheter sur les plateformes officielles (Steam, Epic, Rockstar, PlayStation Store…). Pour les jeux trop chers : attendre les soldes, les bundles, les démos.",
    player:()=>"Le crack était la PORTE D'ENTRÉE initiale, installée il y a 2 mois. Tout le reste de l'attaque en a découlé.",
  },
  os: {
    title:'💻 Indice 9 — Hygiène système zéro',
    danger:"Windows 10 sans MAJ depuis 6 mois + pare-feu off + antivirus off + 12 logiciels inconnus installés. Un terrain de jeu parfait.",
    why:"Les MAJ corrigent des failles connues. Un système pas à jour = des portes ouvertes documentées publiquement. Pare-feu/antivirus désactivés = zéro barrière.",
    goodMove:"MAJ auto activées, pare-feu ON, antivirus à jour (Defender suffit sur Windows 11), tri régulier des logiciels installés, zéro extension louche dans le navigateur.",
    player:()=>"Avec un Windows à jour, le keylogger aurait été repéré. Sans pare-feu, il a même pu communiquer librement avec le pirate.",
  },
};
const HACKER_NOTE = "il en fallait UN qui clique pour ouvrir la voie.";

const SCENE_LABELS = {
  sms:'1. SMS Chronopost', hibp:'2. HaveIBeenPwned', wifi:'3. Wi-Fi McDo',
  discord:'4. Discord skin', zip:'5. Fichier zip piégé', call:'6. Appel IA',
  fakebank:'7. Fausse banque', crack:'8. Crack GTA 6', os:'9. Hygiène OS',
};

function showRecap(scene, next, correct = null) {
  // Snapshot la scène actuelle (avec la réponse marquée) avant transition
  if (window.CYBER) CYBER.snapshot(`Indice ${SCENE_LABELS[scene] || scene}`, '.screen.active');
  STATE.recapScene = scene;
  STATE.recapNext = next;
  STATE.lastCorrect = correct;
  goto('recap');
}

INIT.recap = () => {
  const r = RECAPS[STATE.recapScene];
  $('#recapTitle').textContent = r.title;
  $('#recapDanger').textContent = r.danger;
  $('#recapWhy').textContent = r.why;
  $('#recapGoodMove').textContent = r.goodMove;
  $('#recapPlayerMove').textContent = typeof r.player === 'function' ? r.player(STATE) : r.player;
  $('#btnRecapNext').onclick = () => goto(STATE.recapNext);
};

/* ============== SCÈNE 1 — SMS ============== */
const SMS_FLAGS = [
  { t:"Numéro à 10 chiffres inhabituel (les vrais transporteurs utilisent un numéro court ou leur nom)", ok:true },
  { t:"Domaine suspect (.xyz, tirets, mots bizarres)", ok:true },
  { t:"Urgence fabriquée (il faut payer MAINTENANT)", ok:true },
  { t:"Micro-paiement demandé (1,99€ = ridicule mais permet de voler la CB)", ok:true },
  { t:"Le nom ChronoPost est mal utilisé (majuscule au milieu)", ok:true },
  { t:"Le SMS contient un emoji", ok:false },
  { t:"Le SMS a été reçu en soirée", ok:false },
  { t:"Le numéro commence par +33", ok:false },
];

INIT.sms = () => {
  const items = $$('.sms-item');
  items.forEach(i => i.classList.remove('correct','wrong'));
  $('#smsFlags').classList.add('hidden');
  items.forEach(item => {
    item.onclick = () => {
      const phish = item.dataset.phish === 'true';
      items.forEach(i => i.onclick = null);
      if (phish) {
        item.classList.add('correct');
        addScore(10);
        toast('✅ Bon repérage. Maintenant, identifie les indices qui le trahissent.', 'ok');
        setTimeout(() => showFlags(), 900);
      } else {
        item.classList.add('wrong');
        addError(); addScore(-5);
        toast(item.dataset.fb || '❌ Mauvais choix', 'ko');
        setTimeout(() => {
          items.forEach(i => i.classList.remove('correct','wrong'));
          items.forEach(it => it.onclick = items[0].onclick); // laisse recommencer
          INIT.sms();
        }, 1500);
      }
    };
  });

  function showFlags() {
    const grid = $('#flagsGrid');
    grid.innerHTML = '';
    const shuffled = [...SMS_FLAGS].sort(() => Math.random() - 0.5);
    shuffled.forEach(f => {
      const label = document.createElement('label');
      label.className = 'check-item';
      label.innerHTML = `<input type="checkbox" data-ok="${f.ok}" /><span>${f.t}</span>`;
      grid.appendChild(label);
    });
    $('#smsFlags').classList.remove('hidden');
    $('#btnSmsValidate').onclick = validateFlags;
  }

  function validateFlags() {
    const checks = $$('#flagsGrid .check-item');
    let correctCount = 0, falsePos = 0;
    checks.forEach(c => {
      const cb = c.querySelector('input');
      const ok = cb.dataset.ok === 'true';
      if (cb.checked && ok) { correctCount++; c.classList.add('ok'); }
      if (cb.checked && !ok) { falsePos++; c.classList.add('bad'); }
      if (!cb.checked && ok) c.classList.add('bad');
    });
    const delta = correctCount * 5 - falsePos * 3;
    addScore(delta);
    if (falsePos > 0) STATE.errors += falsePos; updateHud();
    const msg = `${correctCount}/5 indices trouvés · ${falsePos} faux positif(s) · ${delta>=0?'+':''}${delta} pts`;
    toast(msg, correctCount >= 3 && falsePos === 0 ? 'ok' : 'ko');
    $('#btnSmsValidate').disabled = true;
    setTimeout(() => showRecap('sms','hibp',correctCount >= 3), 1800);
  }
};

/* ============== SCÈNE 2 — HIBP ============== */
INIT.hibp = () => {
  $('#hibpResults').classList.add('hidden');
  $('#hibpQuiz').classList.add('hidden');
  $('#btnHibpSearch').onclick = () => {
    $('#hibpResults').classList.remove('hidden');
    setTimeout(() => $('#hibpQuiz').classList.remove('hidden'), 600);
  };
  $('#btnHibpValidate').onclick = () => {
    const checks = $$('#hibpChecks .check-item');
    let correct = 0, wrong = 0;
    checks.forEach(c => {
      const cb = c.querySelector('input');
      const ok = cb.dataset.ok === 'true';
      if (cb.checked && ok)   { correct++; c.classList.add('ok'); }
      if (cb.checked && !ok)  { wrong++; c.classList.add('bad'); }
      if (!cb.checked && ok)  c.classList.add('bad');
    });
    addScore(correct * 8 - wrong * 4);
    if (wrong > 0) addError();
    toast(`${correct}/3 bonnes actions ${wrong>0?'(attention aux pièges !)':''}`, wrong===0 && correct>=3 ? 'ok':'ko');
    $('#btnHibpValidate').disabled = true;
    setTimeout(() => showRecap('hibp','wifi', correct >= 3 && wrong === 0), 1800);
  };
};

/* ============== SCÈNE 3 — WI-FI ============== */
INIT.wifi = () => {
  $('#btnWifiValidate').disabled = false;
  $('#btnWifiValidate').onclick = () => {
    const checks = $$('#wifiChecks .check-item');
    let correct = 0, wrong = 0;
    checks.forEach(c => {
      const cb = c.querySelector('input');
      const ok = cb.dataset.ok === 'true';
      if (cb.checked && ok)   { correct++; c.classList.add('ok'); }
      if (cb.checked && !ok)  { wrong++; c.classList.add('bad'); }
      if (!cb.checked && ok)  c.classList.add('bad');
    });
    addScore(correct * 6 - wrong * 3);
    if (wrong > 0) addError();
    toast(`${correct}/3 bons réflexes`, wrong===0 && correct>=2 ? 'ok':'ko');
    $('#btnWifiValidate').disabled = true;
    setTimeout(() => showRecap('wifi','discord', correct >= 2 && wrong === 0), 1600);
  };
};

/* ============== SCÈNE 4 — DISCORD ============== */
INIT.discord = () => {
  const msgs = $$('#dcReplay .dc-msg');
  const foundEl = $('#dcFound');
  const btn = $('#btnDcValidate');
  let found = 0;
  const total = msgs.filter(m => m.dataset.suspect === 'true').length;
  msgs.forEach(m => m.classList.remove('spotted','missed'));

  msgs.forEach(m => {
    m.onclick = () => {
      if (m.classList.contains('spotted') || m.classList.contains('missed')) return;
      if (m.dataset.suspect === 'true') {
        m.classList.add('spotted');
        found++;
        foundEl.textContent = found;
        addScore(5);
        toast(m.dataset.fb || '', 'ok');
        if (found === total) btn.disabled = false;
      } else {
        m.classList.add('missed');
        addError(); addScore(-3);
        toast('❌ Ce message est normal.', 'ko');
      }
    };
  });

  btn.onclick = () => {
    msgs.forEach(m => {
      if (m.dataset.suspect === 'true' && !m.classList.contains('spotted')) m.classList.add('missed');
    });
    showRecap('discord','zip', found === total);
  };
};

/* ============== SCÈNE 5 — ZIP ============== */
INIT.zip = () => {
  const buttons = $$('#screen-zip .choice');
  buttons.forEach(b => { b.disabled = false; b.classList.remove('correct','wrong'); });
  let done = false;
  buttons.forEach(b => {
    b.onclick = () => {
      if (done) return;
      const correct = b.dataset.correct === 'true';
      buttons.forEach(x => x.disabled = true);
      b.classList.add(correct ? 'correct' : 'wrong');
      if (correct) { addScore(15); toast(b.dataset.fb,'ok'); }
      else { addError(); addScore(-5); toast(b.dataset.fb,'ko'); }
      done = true;
      setTimeout(() => showRecap('zip','call', correct), 1500);
    };
  });
};

/* ============== SCÈNE 6 — CALL ============== */
INIT.call = () => {
  const lines = $$('#callLines .call-line');
  const foundEl = $('#callFound');
  const btn = $('#btnCallValidate');
  let found = 0;
  const total = lines.filter(l => l.dataset.suspect === 'true').length;
  lines.forEach(l => l.classList.remove('spotted','missed'));

  lines.forEach(l => {
    l.onclick = () => {
      if (l.classList.contains('spotted') || l.classList.contains('missed')) return;
      if (l.dataset.suspect === 'true') {
        l.classList.add('spotted');
        found++; foundEl.textContent = found;
        addScore(5);
        toast(l.dataset.fb || '', 'ok');
        if (found === total) btn.disabled = false;
      } else {
        l.classList.add('missed');
        addError(); addScore(-3);
        toast("❌ Cette ligne n'est pas suspecte.", 'ko');
      }
    };
  });

  btn.onclick = () => {
    lines.forEach(l => {
      if (l.dataset.suspect === 'true' && !l.classList.contains('spotted')) l.classList.add('missed');
    });
    showRecap('call','fakebank', found === total);
  };
};

/* ============== SCÈNE 7 — FAUSSE BANQUE ============== */
INIT.fakebank = () => {
  const clickables = $$('#screen-fakebank .clickable');
  const foundEl = $('#diffsFound');
  const btn = $('#btnDiffValidate');
  let found = 0;
  clickables.forEach(c => c.classList.remove('spotted'));

  clickables.forEach(c => {
    c.onclick = () => {
      if (c.classList.contains('spotted')) return;
      c.classList.add('spotted');
      found++; foundEl.textContent = found;
      addScore(8);
      toast(c.dataset.fb || '🚩 Différence repérée', 'ok');
      if (found >= 4) btn.disabled = false;
    };
  });

  btn.onclick = () => showRecap('fakebank','crack', found >= 4);
};

/* ============== SCÈNE 8 — CRACK ============== */
INIT.crack = () => {
  const buttons = $$('#screen-crack .choice');
  buttons.forEach(b => { b.disabled = false; b.classList.remove('correct','wrong'); });
  let done = false;
  buttons.forEach(b => {
    b.onclick = () => {
      if (done) return;
      const correct = b.dataset.correct === 'true';
      buttons.forEach(x => x.disabled = true);
      b.classList.add(correct ? 'correct' : 'wrong');
      if (correct) { addScore(15); toast(b.dataset.fb,'ok'); }
      else { addError(); addScore(-5); toast(b.dataset.fb,'ko'); }
      done = true;
      setTimeout(() => showRecap('crack','os', correct), 1500);
    };
  });
};

/* ============== SCÈNE 9 — OS ============== */
INIT.os = () => {
  $('#btnOsValidate').disabled = false;
  $('#btnOsValidate').onclick = () => {
    const checks = $$('#osChecks .check-item');
    let correct = 0, wrong = 0;
    checks.forEach(c => {
      const cb = c.querySelector('input');
      const ok = cb.dataset.ok === 'true';
      if (cb.checked && ok)   { correct++; c.classList.add('ok'); }
      if (cb.checked && !ok)  { wrong++; c.classList.add('bad'); }
      if (!cb.checked && ok)  c.classList.add('bad');
    });
    addScore(correct * 6 - wrong * 3);
    if (wrong > 0) addError();
    toast(`${correct}/4 actions d'hygiène`, wrong===0 && correct>=3 ? 'ok':'ko');
    $('#btnOsValidate').disabled = true;
    setTimeout(() => showRecap('os','final', correct >= 3 && wrong === 0), 1600);
  };
};

/* ============== FINAL — CRYPTOGRAMME (chiffre de César) ============== */
const CIPHER_TEXT   = 'XY QI VIZIVVEW EKIRX - MHF';
const CIPHER_TARGET = 'TU ME REVERRAS AGENT - IDB';
const CIPHER_SHIFT  = 4;   // clé attendue

INIT.final = () => {
  const cipherEl = $('.crypto-cipher');
  const shiftInput = $('#cryptoShift');
  const shiftVal = $('#cryptoShiftVal');
  const decodedEl = $('#cryptoDecoded');
  const alphabetEl = $('#cryptoAlphabet');
  const btn = $('#btnCryptoValidate');
  let validated = false;

  cipherEl.textContent = CIPHER_TEXT;
  decodedEl.classList.remove('match');
  btn.disabled = false;

  // Alphabet de correspondance
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function renderAlphabet(shift) {
    alphabetEl.innerHTML = '';
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('div');
      c.className = 'cell';
      c.innerHTML = `<div class="top">${ABC[i]}</div><div class="bot">${ABC[(i - shift + 26) % 26]}</div>`;
      alphabetEl.appendChild(c);
    }
  }

  function decode(text, shift) {
    return text.split('').map(ch => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return ABC[(code - 65 - shift + 26) % 26];
      if (code >= 97 && code <= 122) return ABC[(code - 97 - shift + 26) % 26].toLowerCase();
      return ch;
    }).join('');
  }

  function refresh() {
    const s = parseInt(shiftInput.value, 10);
    shiftVal.textContent = s;
    renderAlphabet(s);
    const decoded = decode(CIPHER_TEXT, s);
    decodedEl.textContent = decoded || '?';
    decodedEl.classList.toggle('match', decoded === CIPHER_TARGET);
  }

  shiftInput.oninput = refresh;
  $('#cryptoMinus').onclick = () => {
    shiftInput.value = Math.max(0, parseInt(shiftInput.value,10) - 1);
    refresh();
  };
  $('#cryptoPlus').onclick = () => {
    shiftInput.value = Math.min(25, parseInt(shiftInput.value,10) + 1);
    refresh();
  };
  refresh();

  btn.onclick = () => {
    if (validated) return;
    validated = true;
    const s = parseInt(shiftInput.value, 10);
    if (s === CIPHER_SHIFT) {
      addScore(60);
      toast('🔓 Message déchiffré ! IDB nous a laissé un message. +60 pts', 'ok');
    } else {
      addError();
      const diff = Math.abs(s - CIPHER_SHIFT);
      const partial = Math.max(0, 30 - diff * 3);
      addScore(partial);
      toast(`Clé incorrecte. La bonne était ${CIPHER_SHIFT}. +${partial} pts pour l'effort.`, 'ko');
      // Révèle la bonne clé
      shiftInput.value = CIPHER_SHIFT;
      refresh();
    }
    btn.disabled = true;
    setTimeout(() => goto('briefing'), 2400);
  };
};

/* ============== BRIEFING ============== */
INIT.briefing = () => {
  $('#btnBriefValidate').disabled = false;
  $('#btnBriefValidate').onclick = () => {
    const checks = $$('#briefChecks .check-item');
    let correct = 0, wrong = 0;
    checks.forEach(c => {
      const cb = c.querySelector('input');
      const ok = cb.dataset.ok === 'true';
      if (cb.checked && ok)   { correct++; c.classList.add('ok'); }
      if (cb.checked && !ok)  { wrong++; c.classList.add('bad'); }
    });
    addScore(correct * 5 - wrong * 5);
    if (wrong > 0) addError();
    toast(`Rapport envoyé · ${correct} bonnes reco · ${wrong} erreur(s)`, wrong===0 ? 'ok':'ko');
    $('#btnBriefValidate').disabled = true;
    setTimeout(() => goto('name'), 1500);
  };
};

/* ============== NAME ============== */
INIT.name = () => {
  const input = $('#nameInput');
  const preview = $('#namePreview');
  const btn = $('#btnGenerateDiploma');
  input.value = STATE.agentName || '';
  preview.textContent = input.value || '…';
  setTimeout(() => input.focus(), 80);
  input.oninput = () => { preview.textContent = input.value.trim().slice(0,20) || '…'; };
  input.onkeydown = e => { if (e.key === 'Enter') btn.click(); };
  btn.onclick = () => {
    const v = input.value.trim();
    if (v.length < 2) { toast("✏️ Pseudo d'au moins 2 caractères.", 'ko'); input.focus(); return; }
    STATE.agentName = v;
    goto('end');
  };
};

/* ============== END ============== */
INIT.end = () => {
  $('#finalScore').textContent = STATE.score;
  $('#finalErrors').textContent = STATE.errors;
  $('#finalRank').textContent = computeRank();
  $('#diplomaName').textContent = 'Cyber-Enquêteur ' + (STATE.agentName || 'Anonyme');
  $('#diplomaDate').textContent =
    'Dossier clos le ' + new Date().toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' });
};
function computeRank() {
  const s = STATE.score;
  if (s >= 280) return 'S';
  if (s >= 220) return 'A';
  if (s >= 150) return 'B';
  if (s >= 90)  return 'C';
  return 'D';
}

function initHomeButton() {
  const modal = $('#exitModal');
  const btn = $('#btnHome');
  if (!btn || !modal) return;
  btn.onclick = () => modal.classList.remove('hidden');
  $('#exitCancel').onclick = () => modal.classList.add('hidden');
  $('#exitConfirm').onclick = () => CYBER.exit();
  modal.onclick = e => { if (e.target === modal) modal.classList.add('hidden'); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) modal.classList.add('hidden');
  });
}

/* Musique d'ambiance Matrix (boucle pendant intro vidéo + IRC + morphchoice) */
function startMatrixMusic() {
  const audio = $('#matrixMusic');
  if (!audio) return;
  audio.volume = (window.CYBER ? CYBER.getVolume() / 100 : 0.5);
  audio.play().catch(() => {
    // Si l'autoplay est bloqué, on attend la 1ère interaction
    const trigger = () => { audio.play().catch(()=>{}); };
    document.addEventListener('click', trigger, { once: true });
    document.addEventListener('keydown', trigger, { once: true });
  });
}
function stopMatrixMusic(dur = 800) {
  const audio = $('#matrixMusic');
  if (!audio) return;
  const start = audio.volume;
  const t0 = performance.now();
  function step(now){
    const k = Math.min(1, (now - t0) / dur);
    audio.volume = start * (1 - k);
    if (k < 1) requestAnimationFrame(step);
    else { audio.pause(); audio.currentTime = 0; audio.volume = start; }
  }
  requestAnimationFrame(step);
}

/* Transition cinématographique GreenMatrice — joue la vidéo en plein écran
   pendant que la musique continue, puis fade vers l'écran de destination. */
function playMatrixTransition(toKey) {
  const overlay = document.createElement('div');
  overlay.className = 'matrix-transition';
  overlay.innerHTML = `<video muted playsinline preload="auto" src="../assets/matrix/GreenMatrice.mp4"></video>`;
  document.body.appendChild(overlay);

  // Fade-in de l'overlay
  requestAnimationFrame(() => overlay.classList.add('show'));

  const video = overlay.querySelector('video');
  video.play().catch(() => {});

  // 1) Au bout de 2s la transition est bien visible — on peut faire le goto
  //    en arrière-plan (l'utilisateur ne le voit pas, l'overlay couvre tout)
  setTimeout(() => {
    if (toKey === 'redpill') $('#hud').classList.remove('hidden');
    goto(toKey);
  }, 2000);

  // 2) Fade-out de l'overlay vers la fin (~3.8s) — révèle la mission 1
  setTimeout(() => {
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.remove(), 1500);
  }, 3800);
}

/* ============== INIT ============== */
document.addEventListener('DOMContentLoaded', () => {
  // Lance la musique d'ambiance Matrix dès le chargement de la page
  startMatrixMusic();

  if (window.CYBER) {
    CYBER.mountVolumeWidget('#volumeSlot');
    CYBER.playIntro('../assets/FinalFinalrender8.mp4');
    $('#btnBack').onclick = () => CYBER.openReview();
    CYBER._updateBackBtn();
  }
  initHomeOnce();
  initHomeButton();
  setSceneIndex(0); updateHud();
  INIT.home();

  $('#btnReplay').onclick = () => {
    STATE.score = 0; STATE.errors = 0; STATE.agentName = '';
    if (window.CYBER) CYBER.resetHistory();
    updateHud(); setSceneIndex(0);
    $('#hud').classList.add('hidden');
    goto('home');
  };
});
