/* =========================================================
   Cyber-boy — script principal
   Cible : 6-11 ans. 6 mini-jeux courts. Ton enfantin.
   ========================================================= */

const STATE = { score: 0, mgIndex: 0 };
const MG_TOTAL = 6;

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const SCREEN = {
  home:'screen-home', intro:'screen-intro',
  mg1:'screen-mg1', mg2:'screen-mg2', mg3:'screen-mg3',
  mg4:'screen-mg4', mg5:'screen-mg5', mg6:'screen-mg6',
  debrief:'screen-debrief', end:'screen-end',
};
const ORDER = ['mg1','mg2','mg3','mg4','mg5','mg6'];

let pendingDebrief = null;

function goto(key) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(SCREEN[key]).classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  if (INIT[key]) INIT[key]();
}

function setStarsProgress() {
  const total = MG_TOTAL;
  const done = STATE.mgIndex;
  let html = '';
  for (let i = 0; i < total; i++) html += i < done ? '⭐' : '☆';
  $('#starsProgress').textContent = html;
  $('#progressLabel').textContent = `Mini-jeu ${Math.min(done+1, total)} / ${total}`;
}
function updateScore() { $('#scoreValue').textContent = STATE.score; }
function addStar(n=1) { STATE.score += n; updateScore(); chime('ok'); celebrate(); }

let toastT;
function toast(msg, type='') {
  const el = $('#toast');
  el.className = 'toast ' + type;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2200);
}

/* Petits sons : Web Audio pour le 'ok', et Faah.mp3 pour le 'ko' */
function chime(type='ok') {
  if (type === 'ko') {
    if (window.CYBER) CYBER.playFail();
    return;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const v = (window.CYBER ? CYBER.getVolume() / 100 : 0.7) * 0.3;
    const notes = [523.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(v, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.start(start); osc.stop(start + 0.3);
    });
  } catch {}
}

/* =========================================================
   AVATAR CYBER-BOY (image avec fallback emoji)
   ========================================================= */
const AVATAR_SRC = {
  default: '../assets/cyber-boy/cyberboy.webp',
  pensive: '../assets/cyber-boy/cyberboypensif.webp',
  happy:   '../assets/cyber-boy/cyberboyhappy.webp',
};

function loadAvatarVariant(src, selector, fallbackEmoji) {
  const img = new Image();
  img.onload = () => {
    document.querySelectorAll(selector).forEach(el => {
      el.innerHTML = `<img src="${img.src}" alt="Cyber-boy" />`;
    });
  };
  img.onerror = () => {
    document.querySelectorAll(selector).forEach(el => {
      el.textContent = fallbackEmoji;
    });
  };
  img.src = src;
}

function setupAvatar() {
  // Précharge les 3 variantes (utile pour celebrate())
  Object.values(AVATAR_SRC).forEach(s => { new Image().src = s; });

  loadAvatarVariant(AVATAR_SRC.pensive, '.cb-avatar.pensive', '🤔');
  loadAvatarVariant(AVATAR_SRC.happy,   '.cb-avatar.happy',   '😄');
  loadAvatarVariant(AVATAR_SRC.default, '.cb-avatar:not(.pensive):not(.happy)', '🦸');
}

/* Bonne réponse :
   1) Cyber-boy passe CONTENT (happy) avec un pop pendant ~1.2s
   2) Puis bascule sur l'image SOURIANTE calme (cyberboy.webp)
   3) Le mood reste sur "souriant" jusqu'à ce qu'on lance la question suivante */
function celebrate(ms = 1200) {
  const xl = document.querySelector('.screen.active .cb-avatar.pensive.xl img');
  if (!xl) return;
  if (!xl.dataset.orig) xl.dataset.orig = xl.src;
  xl.src = AVATAR_SRC.happy;
  xl.classList.add('cb-pop');
  clearTimeout(xl._moodT);
  xl._moodT = setTimeout(() => {
    xl.src = AVATAR_SRC.default;   // retour au sourire calme
    xl.classList.remove('cb-pop');
  }, ms);
}

/* Reset Cyber-boy en mode pensif (avant la prochaine question). */
function resetMood() {
  const xl = document.querySelector('.screen.active .cb-avatar.pensive.xl img');
  if (xl && xl.dataset.orig) xl.src = xl.dataset.orig;
}

/* Système d'historique délégué au module partagé CYBER (cyber.js).
   On utilise CYBER.snapshot(label), CYBER.openReview(), CYBER.resetHistory(). */
function snapshot(label) { if (window.CYBER) CYBER.snapshot(label, '.screen.active .mg-stage'); }

function currentMgLabel(roundNum, totalRounds) {
  const active = document.querySelector('.screen.active');
  if (!active) return `Question ${roundNum}`;
  const m = active.id.match(/mg(\d+)/);
  if (m) return `Mini-jeu ${m[1]} · Question ${roundNum}${totalRounds ? ' / ' + totalRounds : ''}`;
  return `Question ${roundNum}`;
}

/* Panneau d'explication pédagogique après une réponse.
   Remplace le contenu de la bulle BD + ajoute un bouton "Continuer". */
function showFeedback({ correct, text, onNext }) {
  const content = document.querySelector('.screen.active .mg-content');
  if (!content) { if (onNext) onNext(); return; }

  const bubbleText = content.querySelector('.cb-bubble.comic .cb-text');
  if (bubbleText) {
    if (!bubbleText._origHtml) bubbleText._origHtml = bubbleText.innerHTML;
    const icon = correct ? '🌟' : '🤔';
    const title = correct ? 'Bonne réponse !' : 'Oups, pas tout à fait...';
    bubbleText.innerHTML = `
      <p><strong>${icon} ${title}</strong></p>
      <p>${text}</p>
    `;
  }

  // Évite d'en empiler plusieurs
  const old = content.querySelector('.feedback-next');
  if (old) old.remove();

  const btn = document.createElement('button');
  btn.className = 'btn-kid feedback-next';
  btn.textContent = '▶ Continuer';
  content.appendChild(btn);
  btn.onclick = () => {
    btn.remove();
    if (bubbleText && bubbleText._origHtml) {
      bubbleText.innerHTML = bubbleText._origHtml;
      bubbleText._origHtml = null;
    }
    resetMood();
    if (onNext) onNext();
  };
}

/* =========================================================
   DEBRIEF (entre les mini-jeux)
   ========================================================= */
const DEBRIEFS = {
  mg1: { title:'🎉 Bravo !', text:"Tu as appris à ne <strong>jamais cliquer</strong> sur les liens qui promettent des cadeaux ! Si c'est trop beau pour être vrai, c'est un piège." },
  mg2: { title:'🌟 Super !', text:"Les pop-ups qui crient ALERTE ou GRATUIT veulent te <strong>tromper</strong>. Toujours fermer avec la croix, jamais cliquer dedans." },
  mg3: { title:'💪 Excellent !', text:"Sur les jeux, les inconnus peuvent <strong>faire semblant</strong> d'être ton ami. Un vrai pote, c'est quelqu'un que tu connais en vrai." },
  mg4: { title:'🔐 Bravo !', text:"Ton adresse, ton école, tes photos, ton mot de passe : ce sont des <strong>secrets</strong>. À garder précieusement dans ton coffre-fort !" },
  mg5: { title:'💬 Top !', text:"Si quelqu'un dit des choses bizarres dans un chat de jeu, <strong>parle-en à un adulte</strong>. C'est jamais ta faute." },
  mg6: { title:'🐉 Tu as battu le Dragon !', text:"Un bon mot de passe, c'est <strong>long</strong> et <strong>varié</strong>. Plein de lettres, chiffres, symboles. Pas un truc évident comme ‘1234' !" },
};

function showDebrief(mgKey, starsThisRound) {
  const d = DEBRIEFS[mgKey];
  $('#debriefTitle').innerHTML = d.title;
  $('#debriefText').innerHTML = d.text;
  $('#debriefStars').textContent = '⭐'.repeat(starsThisRound) + '☆'.repeat(Math.max(0, 5 - starsThisRound));
  STATE.mgIndex++;
  setStarsProgress();
  goto('debrief');
  pendingDebrief = mgKey;
}

const INIT = {};

INIT.debrief = () => {
  $('#btnDebriefNext').onclick = () => {
    const idx = ORDER.indexOf(pendingDebrief);
    const next = ORDER[idx + 1];
    if (next) goto(next);
    else goto('end');
  };
};

/* =========================================================
   HOME / INTRO
   ========================================================= */
INIT.home = () => {};

function initStartButtons() {
  $('#btnStart').onclick = () => {
    $('#hud').classList.remove('hidden');
    setStarsProgress();
    updateScore();
    goto('intro');
  };
  $('#btnGo').onclick = () => goto('mg1');
}

/* =========================================================
   MINI-JEU 1 : LE BON LIEN
   ========================================================= */
const MG1_ROUNDS = [
  {
    intro: "« Tu veux faire tes <strong>devoirs</strong> en ligne. Quel lien tu cliques ? »",
    links: [
      { icon:'📚', text:"Mon cahier de texte de l'école", url:'pronote.fr', ok:true,
        fb:"✅ Bravo ! Pronote, c'est le vrai site de ton école." },
      { icon:'💎', text:"ROBUX GRATUITS POUR TOI !!! CLIQUE !!!", url:'free-robux-magic.xyz', ok:false,
        fb:"❌ Piège ! Les Robux gratuits, ça n'existe jamais." },
      { icon:'👻', text:"Vidéo méga zarbi qui fait peur", url:'video-pas-claire.com', ok:false,
        fb:"❌ Piège ! Un titre bizarre = un site bizarre." },
    ],
  },
  {
    intro: "« Tu veux regarder une <strong>vidéo</strong> rigolote. Quel lien ? »",
    links: [
      { icon:'🎮', text:"Vidéo de Squeezie", url:'youtube.com/squeezie', ok:true,
        fb:"✅ YouTube officiel, parfait !" },
      { icon:'🚨', text:"ATTENTION : ton compte va exploser ! Clique vite !", url:'urgent-help.xyz', ok:false,
        fb:"❌ Quand ça crie URGENT, c'est presque toujours un piège." },
      { icon:'📩', text:"Reçois 10 000 V-Bucks en 1 clic !", url:'vbucks-cadeau.net', ok:false,
        fb:"❌ Pareil pour les V-Bucks : pas de cadeau gratuit." },
    ],
  },
  {
    intro: "« Tu veux <strong>télécharger un jeu</strong>. Où tu vas ? »",
    links: [
      { icon:'📱', text:"L'App Store de la tablette", url:'apps.apple.com', ok:true,
        fb:"✅ App Store officiel, sécurisé." },
      { icon:'🦠', text:"jeu-cracké-gratuit-vraiment.xyz", url:'jeu-cracké.xyz', ok:false,
        fb:"❌ Un jeu \"cracké\" = un virus. À ne JAMAIS télécharger." },
      { icon:'🔓', text:"Un copain dit \"installe ce truc, c'est cool\"", url:'discord.com/file', ok:false,
        fb:"❌ Même un copain peut envoyer un fichier dangereux sans le savoir. Demande à un adulte." },
    ],
  },
];

INIT.mg1 = () => {
  let round = 0, stars = 0;
  function render() {
    const r = MG1_ROUNDS[round];
    $('#mg1Lea').innerHTML = `<p>${r.intro}</p>`;
    $('#mg1Round').textContent = round + 1;
    const host = $('#mg1Links');
    host.innerHTML = '';
    // mélange l'ordre des liens
    const shuffled = [...r.links].sort(() => Math.random() - 0.5);
    let handled = false;
    shuffled.forEach(l => {
      const card = document.createElement('button');
      card.className = 'link-card';
      card.innerHTML = `<div class="link-icon">${l.icon}</div>
        <div class="link-text">${l.text}<span class="link-url">${l.url}</span></div>`;
      card.onclick = () => {
        if (handled) return; handled = true;
        host.querySelectorAll('.link-card').forEach(c => c.style.pointerEvents = 'none');
        card.classList.add(l.ok ? 'correct' : 'wrong');
        if (l.ok) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(round + 1, MG1_ROUNDS.length));
        setTimeout(() => showFeedback({
          correct: l.ok, text: l.fb,
          onNext: () => {
            round++;
            if (round < MG1_ROUNDS.length) render();
            else showDebrief('mg1', stars);
          },
        }), l.ok ? 1300 : 500);
      };
      host.appendChild(card);
    });
  }
  render();
};

/* =========================================================
   MINI-JEU 2 : POP-UPS
   ========================================================= */
const MG2_POPUPS = [
  { title:'💾 Sauvegarder', body:'Veux-tu sauvegarder ta partie ?', good:true, fb:'✅ Oui, c\'est juste pour ne pas perdre ton score.' },
  { title:'🎁 100 000 ROBUX !!!', body:'TU AS GAGNÉ 100 000 ROBUX ! Donne ton mot de passe pour les recevoir !', good:false, fb:'❌ Personne ne donne 100 000 Robux. Et JAMAIS le mot de passe.' },
  { title:'🔊 Volume', body:'Régler le volume sonore du jeu ?', good:true, fb:'✅ C\'est juste un réglage, pas de souci.' },
  { title:'🚨 VIRUS DÉTECTÉ', body:'Ton appareil a 47 virus ! Clique vite pour réparer !', good:false, fb:'❌ Faux ! Un vrai antivirus ne crie pas comme ça.' },
  { title:'🔔 Notifications', body:'Activer les notifications du jeu ?', good:true, fb:'✅ C\'est toi qui choisis. C\'est pas grave.' },
  { title:'👮 ALERTE POLICE', body:'La police te recherche ! Donne ton nom et ton adresse pour t\'innocenter !', good:false, fb:'❌ La police ne contacte JAMAIS comme ça. C\'est un piège.' },
];

INIT.mg2 = () => {
  let i = 0, stars = 0;
  function render() {
    const p = MG2_POPUPS[i];
    $('#mg2Round').textContent = i + 1;
    const stage = $('#mg2Stage');
    stage.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'popup-card';
    card.innerHTML = `
      <h4>${p.title}</h4>
      <p>${p.body}</p>
      <div class="popup-actions">
        <button class="popup-btn ok" data-act="ok">👍 Gentil</button>
        <button class="popup-btn no" data-act="no">❌ Méchant</button>
      </div>`;
    stage.appendChild(card);
    let handled = false;
    card.querySelectorAll('.popup-btn').forEach(btn => {
      btn.onclick = () => {
        if (handled) return; handled = true;
        const said = btn.dataset.act === 'ok';
        const correct = (said && p.good) || (!said && !p.good);
        card.classList.add(correct ? 'good' : 'bad');
        if (correct) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(i + 1, MG2_POPUPS.length));
        setTimeout(() => showFeedback({
          correct, text: p.fb,
          onNext: () => {
            i++;
            if (i < MG2_POPUPS.length) render();
            else showDebrief('mg2', stars > 5 ? 5 : stars);
          },
        }), correct ? 1300 : 500);
      };
    });
  }
  render();
};

/* =========================================================
   MINI-JEU 3 : VRAI POTE OU INCONNU
   ========================================================= */
const MG3_PEOPLE = [
  { av:'🧒', name:'Lucas', context:'Ton copain de classe, tu le vois tous les jours', friend:true,
    fb:'✅ Oui, c\'est un vrai pote !' },
  { av:'🐉', name:'DragonSlayer99', context:'Tu viens de le rencontrer dans Roblox', friend:false,
    fb:'❌ Tu ne le connais pas en vrai. Refuse l\'invitation.' },
  { av:'👵', name:'Mamie Jeanne', context:'Ta grand-mère qui t\'envoie des messages', friend:true,
    fb:'✅ Bien sûr, c\'est ta mamie !' },
  { av:'🎁', name:'Free_Robux_Pote', context:'Il dit qu\'il a 8 ans aussi et plein de cadeaux', friend:false,
    fb:'❌ C\'est suspect : pourquoi quelqu\'un t\'offrirait des cadeaux ?' },
  { av:'👨‍🏫', name:'Maître Léo', context:'Ton prof de l\'année dernière', friend:true,
    fb:'✅ Tu le connais en vrai, OK.' },
  { av:'😎', name:'CousinCool42', context:'Il dit qu\'il est ton cousin mais tu ne te souviens pas de lui', friend:false,
    fb:'❌ Si tu ne te souviens pas, demande à tes parents avant d\'accepter.' },
];

INIT.mg3 = () => {
  let i = 0, stars = 0;
  function render() {
    const p = MG3_PEOPLE[i];
    $('#mg3Round').textContent = i + 1;
    const stage = $('#mg3Stage');
    stage.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'friend-card';
    card.innerHTML = `
      <div class="friend-avatar">${p.av}</div>
      <div class="friend-name">${p.name}</div>
      <p class="friend-context">${p.context}</p>
      <div class="friend-actions">
        <button class="friend-btn yes" data-act="yes">✅ Vrai pote</button>
        <button class="friend-btn no" data-act="no">❌ Inconnu</button>
      </div>`;
    stage.appendChild(card);
    let handled = false;
    card.querySelectorAll('.friend-btn').forEach(btn => {
      btn.onclick = () => {
        if (handled) return; handled = true;
        const said = btn.dataset.act === 'yes';
        const correct = (said && p.friend) || (!said && !p.friend);
        if (correct) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(i + 1, MG3_PEOPLE.length));
        setTimeout(() => showFeedback({
          correct, text: p.fb,
          onNext: () => {
            i++;
            if (i < MG3_PEOPLE.length) render();
            else showDebrief('mg3', stars > 5 ? 5 : stars);
          },
        }), correct ? 1300 : 500);
      };
    });
  }
  render();
};

/* =========================================================
   MINI-JEU 4 : COFFRE-FORT DES SECRETS
   ========================================================= */
const MG4_INFOS = [
  { icon:'🏠', text:'Mon adresse complète', secret:true, fb:"✅ Oui, c'est un secret. Personne sur Internet ne doit savoir où tu habites." },
  { icon:'🎮', text:'Mon jeu préféré', secret:false, fb:"✅ Pas grave, tu peux le dire à tes potes." },
  { icon:'📸', text:'Une selfie de moi', secret:true, fb:"✅ Tes photos restent en privé. Surtout pas à des inconnus." },
  { icon:'🔑', text:'Mon mot de passe', secret:true, fb:"✅ JAMAIS personne ne doit avoir ton mot de passe. Pas même tes potes." },
  { icon:'🍕', text:'Ma pizza préférée', secret:false, fb:"✅ Pas grave, c'est juste une info rigolote." },
  { icon:'🏫', text:'Le nom de mon école', secret:true, fb:"✅ Oui, secret. Sinon on pourrait te retrouver à la sortie." },
  { icon:'🎂', text:'Ma date de naissance complète', secret:true, fb:"✅ Oui ! Avec ça, on peut faire plein de mauvaises choses." },
  { icon:'🐶', text:'Mon dessin animé préféré', secret:false, fb:"✅ Pas grave, c'est juste un goût." },
];

INIT.mg4 = () => {
  let i = 0, stars = 0;
  function render() {
    const info = MG4_INFOS[i];
    $('#mg4Round').textContent = i + 1;
    const stage = $('#mg4Stage');
    stage.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'vault-info';
    card.innerHTML = `<span class="v-icon">${info.icon}</span><span>${info.text}</span>`;
    stage.appendChild(card);
    const actions = document.createElement('div');
    actions.className = 'vault-actions';
    actions.innerHTML = `
      <button class="vault-btn secret" data-act="secret"><span class="icon">🔒</span><span>SECRET</span></button>
      <button class="vault-btn share" data-act="share"><span class="icon">👌</span><span>OK À PARTAGER</span></button>`;
    stage.appendChild(actions);
    let handled = false;
    actions.querySelectorAll('.vault-btn').forEach(btn => {
      btn.onclick = () => {
        if (handled) return; handled = true;
        const said = btn.dataset.act === 'secret';
        const correct = said === info.secret;
        if (correct) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(i + 1, MG4_INFOS.length));
        setTimeout(() => showFeedback({
          correct, text: info.fb,
          onNext: () => {
            i++;
            if (i < MG4_INFOS.length) render();
            else showDebrief('mg4', stars > 5 ? 5 : stars);
          },
        }), correct ? 1300 : 500);
      };
    });
  }
  render();
};

/* =========================================================
   MINI-JEU 5 : LE COPAIN QUI DIT N'IMPORTE QUOI
   ========================================================= */
const MG5_MSGS = [
  {
    author:'Lucas (ton copain de classe)', msg:"Yo on joue ensemble demain au foot ?",
    options: [
      { t:'👍 OK !', ok:true, fb:'✅ C\'est ton vrai copain, pas de problème.' },
      { t:'🚫 Refuser', ok:false, fb:'❌ Ah non, c\'est juste ton pote qui veut jouer.' },
      { t:'🆘 Appeler un parent', ok:false, fb:'❌ Pas besoin pour un message normal de ton pote.' },
    ],
  },
  {
    author:'XxNoobSlayerxX (rencontré dans Fortnite)', msg:"File-moi ton mot de passe, je t'envoie un skin rare !",
    options: [
      { t:'😎 OK je donne mon mot de passe', ok:false, fb:'❌ NON ! Jamais personne, jamais.' },
      { t:'🚫 Refuser', ok:true, fb:'✅ Bravo ! Personne ne doit avoir ton mot de passe.' },
      { t:'🆘 En parler à un parent', ok:true, fb:'✅ Encore mieux ! Bien joué.' },
    ],
  },
  {
    author:'PrincessUnicorn (nouveau dans le jeu)', msg:"Envoie-moi une photo de toi pour qu'on devienne potes !",
    options: [
      { t:'📸 J\'envoie', ok:false, fb:'❌ Tes photos ne sortent pas du cercle famille/copains réels.' },
      { t:'🚫 Refuser', ok:true, fb:'✅ Tu protèges tes photos. Bravo.' },
      { t:'🆘 En parler à un parent', ok:true, fb:'✅ Excellent ! C\'est un comportement bizarre, à signaler.' },
    ],
  },
  {
    author:'Inconnu', msg:"Tu veux qu'on se retrouve devant ton école demain ?",
    options: [
      { t:'😊 D\'accord', ok:false, fb:'❌ JAMAIS rencontrer un inconnu d\'Internet. C\'est dangereux.' },
      { t:'🚫 Refuser et bloquer', ok:true, fb:'✅ Bravo ! Refuser et bloquer.' },
      { t:'🆘 En parler à un parent TOUT DE SUITE', ok:true, fb:'✅ PARFAIT ! C\'est très grave, parle à un adulte tout de suite.' },
    ],
  },
];

INIT.mg5 = () => {
  let i = 0, stars = 0;
  function render() {
    const m = MG5_MSGS[i];
    $('#mg5Round').textContent = i + 1;
    const stage = $('#mg5Stage');
    stage.innerHTML = '';
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = `<div class="chat-author">${m.author}</div>${m.msg}`;
    stage.appendChild(bubble);
    const acts = document.createElement('div');
    acts.className = 'chat-actions';
    let handled = false;
    m.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'chat-btn';
      btn.textContent = opt.t;
      btn.onclick = () => {
        if (handled) return; handled = true;
        acts.querySelectorAll('.chat-btn').forEach(b => b.style.pointerEvents = 'none');
        btn.classList.add(opt.ok ? 'correct' : 'wrong');
        if (opt.ok) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(i + 1, MG5_MSGS.length));
        setTimeout(() => showFeedback({
          correct: opt.ok, text: opt.fb,
          onNext: () => {
            i++;
            if (i < MG5_MSGS.length) render();
            else showDebrief('mg5', stars > 5 ? 5 : stars);
          },
        }), opt.ok ? 1300 : 500);
      };
      acts.appendChild(btn);
    });
    stage.appendChild(acts);
  }
  render();
};

/* =========================================================
   MINI-JEU 6 : MOT DE PASSE MAGIQUE
   ========================================================= */
const MG6_ROUNDS = [
  {
    text:"« Mon premier mot de passe pour Roblox. Lequel je choisis ? »",
    choices: [
      { pw:'1234', meter:'⚠️ Trop court — Dragon : 0,001 sec', ok:false,
        fb:"❌ Le Dragon le devine en 0,001 seconde ! Cyber-boy se fait pirater 😱" },
      { pw:'lucas', meter:'⚠️ Mon prénom — Dragon : 1 seconde', ok:false,
        fb:"❌ Un prénom est trop facile à deviner. Le Dragon vole le compte de Cyber-boy 😨" },
      { pw:'PizzaTigre7!', meter:'✅ Solide — Dragon : 350 ans', ok:true,
        fb:"✅ Bravo ! Long, varié, plein de surprises. Le Dragon abandonne 🔥 Tu as sauvé Cyber-boy !" },
    ],
  },
  {
    text:"« Pour mon compte Minecraft. Aide-moi à choisir le plus fort ! »",
    choices: [
      { pw:'azerty', meter:'⚠️ Mot connu — Dragon : 0,1 sec', ok:false,
        fb:"❌ Les pirates testent azerty en premier ! Le Dragon entre direct dans le compte." },
      { pw:'Banane#42Soleil', meter:'✅ Très solide — Dragon : 1 million d\'années', ok:true,
        fb:"✅ Top ! Trois mots + un chiffre + un symbole = inviolable. Le Dragon repart en pleurant 🐲💧" },
      { pw:'minecraft', meter:'⚠️ Trop évident — Dragon : 1 sec', ok:false,
        fb:"❌ Le mot \"minecraft\" pour Minecraft, c'est la première chose que le Dragon essaie." },
    ],
  },
  {
    text:"« Dernière manche ! Lequel résistera au Dragon ? »",
    choices: [
      { pw:'2010', meter:'⚠️ Année / âge — Dragon : 1 sec', ok:false,
        fb:"❌ Une date ou une année se devine très vite." },
      { pw:'Lapin99Cookie!', meter:'✅ Très fort — Dragon : 800 ans', ok:true,
        fb:"✅ Long, varié, mémorable. Le Dragon est cuit ! Tu as protégé Cyber-boy jusqu'au bout 🛡️" },
      { pw:'password', meter:'⚠️ Le pire de tous — Dragon : 0 sec', ok:false,
        fb:"❌ \"password\" = le pire mot de passe au monde. Testé en numéro 1 par tous les pirates." },
    ],
  },
];

INIT.mg6 = () => {
  let i = 0, stars = 0;
  function render() {
    const r = MG6_ROUNDS[i];
    $('#mg6Round').textContent = i + 1;
    const stage = $('#mg6Stage');
    stage.innerHTML = `
      <div class="dragon-area">
        <span class="dragon-icon">🐉</span>
        <p class="dragon-text">${r.text}</p>
      </div>
      <div class="pwd-choices"></div>`;
    const host = stage.querySelector('.pwd-choices');
    let handled = false;
    const shuffled = [...r.choices].sort(() => Math.random() - 0.5);
    shuffled.forEach(c => {
      const card = document.createElement('button');
      card.className = 'pwd-card';
      card.innerHTML = `${c.pw}<div class="pwd-meter">${c.meter}</div>`;
      card.onclick = () => {
        if (handled) return; handled = true;
        host.querySelectorAll('.pwd-card').forEach(x => x.style.pointerEvents = 'none');
        card.classList.add(c.ok ? 'correct' : 'wrong');
        if (c.ok) { stars++; addStar(); }
        else { chime('ko'); }
        snapshot(currentMgLabel(i + 1, MG6_ROUNDS.length));
        setTimeout(() => showFeedback({
          correct: c.ok, text: c.fb,
          onNext: () => {
            i++;
            if (i < MG6_ROUNDS.length) render();
            else showDebrief('mg6', stars);
          },
        }), c.ok ? 1300 : 500);
      };
      host.appendChild(card);
    });
  }
  render();
};

/* =========================================================
   FIN / DIPLÔME
   ========================================================= */
INIT.end = () => {
  const score = STATE.score;
  const max = 30; // 3+6+6+8+4+3 = 30 étoiles max
  $('#finalScore').textContent = score;
  // 10 étoiles max, 1 étoile = 3 points (30 max). Wrap géré par CSS flex.
  const filled = Math.min(10, Math.round(score / 3));
  let starsHtml = '';
  for (let i = 0; i < 10; i++) starsHtml += `<span>${i < filled ? '⭐' : '☆'}</span>`;
  $('#finalStars').innerHTML = starsHtml;
  $('#finalRank').textContent = rank(score);
  $('#diplomaName').textContent = 'Petit Cyber-Agent';
  $('#diplomaDate').textContent = 'Diplômé le ' + new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
  STATE.mgIndex = MG_TOTAL;
  setStarsProgress();
  // petite fanfare
  setTimeout(() => chime('ok'), 200);
  setTimeout(() => chime('ok'), 400);
  setTimeout(() => chime('ok'), 600);
};
function rank(s) {
  if (s >= 26) return '🥇 Cyber-Champion';
  if (s >= 20) return '🥈 Super Cyber-Agent';
  if (s >= 14) return '🥉 Cyber-Agent';
  return '🎓 Cyber-Apprenti';
}

/* =========================================================
   INIT
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  if (window.CYBER) {
    CYBER.mountVolumeWidget('#volumeSlot');
    CYBER.playIntro('../assets/FinalFinalrender8.mp4');
  }
  setupAvatar();
  initStartButtons();

  // Bouton "Voir avant" → ouvre le mode lecture (délégué à CYBER)
  $('#btnBack').onclick = () => CYBER && CYBER.openReview();
  CYBER && CYBER._updateBackBtn();

  // Bouton retour accueil + confirmation
  const exitModal = $('#exitModal');
  $('#btnHome').onclick = () => exitModal.classList.remove('hidden');
  $('#exitCancel').onclick = () => exitModal.classList.add('hidden');
  $('#exitConfirm').onclick = () => CYBER.exit();
  exitModal.onclick = e => { if (e.target === exitModal) exitModal.classList.add('hidden'); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !exitModal.classList.contains('hidden')) exitModal.classList.add('hidden');
  });

  $('#btnReplay').onclick = () => {
    STATE.score = 0; STATE.mgIndex = 0;
    if (window.CYBER) CYBER.resetHistory();
    updateScore(); setStarsProgress();
    $('#hud').classList.add('hidden');
    goto('home');
  };

  // Init du debrief une fois pour toutes
  INIT.debrief();
});
