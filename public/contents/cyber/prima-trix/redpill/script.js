/* ============== RED PILL — Pentest directGaming.test ============== */
/* 8 missions progressives. IDB est ton handler.
   Architecture : MISSIONS[] définit chaque mission (setup, hooks).
   Chaque mission appelle rpCompleteMission() pour valider et passer à la suivante. */

const RP = {
  current: 0,
  step: 0,
  notes: [],
  loggedAs: null,        // null | 'admin' | 'test_user'
  cookies: {},
  commentsExtra: [],
  idbBusy: false,
  primersShown: new Set(),
  _wired: false,
};

/* ============== PRIMERS — mini-cours par mission (12-17 ans, mots simples) ============== */

const PRIMERS = {
  1: {
    title: "C'est quoi le HTML ?",
    body: `
      <p>Toute page web est faite avec du <strong>HTML</strong> — c'est le <strong>squelette</strong> invisible qui dit où vont les titres, les boutons, les images, les paragraphes…</p>
      <div class="rp-primer-analogy">
        <p><strong>Imagine un site comme une personne :</strong></p>
        <ul>
          <li>🦴 <strong>HTML</strong> = le squelette (la structure)</li>
          <li>🎨 <strong>CSS</strong> = la peau et les vêtements (couleurs, mise en page)</li>
          <li>🧠 <strong>JavaScript</strong> = le cerveau (ce qui bouge, ce qui réagit)</li>
        </ul>
      </div>
      <p><strong>Le truc important :</strong> tout ce HTML est <strong>public</strong>. N'importe qui peut le voir avec un clic droit → <em>Inspecter</em> (ou la touche <code>F12</code>).</p>
      <h4>🕵️ Pourquoi ça intéresse un pentester ?</h4>
      <p>Parce que les développeurs oublient parfois des choses dedans : des commentaires <code>&lt;!-- TODO --&gt;</code>, des chemins secrets, parfois même des mots de passe en clair. Ton boulot dans cette mission : <strong>fouiller le HTML pour trouver ce que le dev a oublié</strong>.</p>
    `,
  },
  2: {
    title: "C'est quoi un robots.txt ?",
    body: `
      <p>Quand Google (ou un autre moteur de recherche) visite un site, il commence par regarder un fichier spécial : <code>/robots.txt</code>. Ce fichier dit aux robots : <em>« ne va pas là, ne va pas ici »</em>.</p>
      <p><strong>Mais attention :</strong> le robots.txt est <strong>public</strong>. N'importe qui peut le lire en tapant <code>/robots.txt</code> à la fin de l'URL d'un site.</p>
      <div class="rp-primer-analogy">
        <p>🗺️ <strong>Pour un pentester, c'est une carte au trésor.</strong> Les développeurs y listent souvent ce qu'ils veulent cacher : panneaux admin, backups, fichiers de dev. Ils pensent que c'est secret… mais non, c'est public.</p>
      </div>
      <h4>🛡️ La règle d'or</h4>
      <p>Ce qui doit être caché doit être <strong>protégé</strong> (par un mot de passe, une authentification), pas juste <em>« non listé »</em>. <strong>Cacher ≠ sécuriser.</strong></p>
    `,
  },
  3: {
    title: "Comment marche un login ?",
    body: `
      <p>Quand tu te connectes à un site, ton navigateur envoie ton <strong>identifiant</strong> + ton <strong>mot de passe</strong> au serveur. Le serveur vérifie dans sa base de données :</p>
      <ul>
        <li>1️⃣ Est-ce que cet identifiant existe ?</li>
        <li>2️⃣ Si oui, est-ce que le mot de passe correspond ?</li>
      </ul>
      <h4>🔍 Le piège : les messages d'erreur trop bavards</h4>
      <p>Beaucoup de sites distinguent les deux cas :</p>
      <ul>
        <li>❌ <em>« Utilisateur introuvable »</em> → l'identifiant n'existe pas</li>
        <li>❌ <em>« Mot de passe incorrect »</em> → l'identifiant existe, mais pas le mdp</li>
      </ul>
      <p><strong>Conséquence :</strong> un attaquant peut <strong>deviner quels comptes existent</strong> sur le site. Une fois qu'il sait qu'un compte existe (genre <code>admin</code>), il concentre ses attaques dessus. C'est de l'<strong>énumération de comptes</strong>.</p>
      <h4>🛡️ Bonne pratique</h4>
      <p>Toujours afficher le <strong>même message</strong> : <em>« Identifiants incorrects »</em>. Sans révéler ce qui est faux.</p>
    `,
  },
  4: {
    title: "Pourquoi des mots de passe forts ?",
    body: `
      <p>Un attaquant peut <strong>deviner</strong> un mot de passe en testant les plus communs. Il existe des listes publiques (top 1000 mdp les plus utilisés). En quelques secondes un script peut tester :</p>
      <ul>
        <li><code>123456</code></li>
        <li><code>password</code></li>
        <li><code>azerty</code></li>
        <li><code>prenom123</code></li>
        <li><code>nomdusite + année</code> (ex : <code>directgaming2025</code>)</li>
      </ul>
      <p><strong>Si ton mdp est dans ces listes, tu es compromis.</strong></p>
      <h4>🔐 Un bon mot de passe</h4>
      <ul>
        <li><strong>12 caractères</strong> minimum</li>
        <li>Mélange majuscules, minuscules, chiffres, symboles</li>
        <li><strong>Pas un mot du dictionnaire</strong></li>
        <li><strong>Différent pour chaque site</strong></li>
      </ul>
      <h4>🚀 Mieux encore</h4>
      <ul>
        <li>Un <strong>gestionnaire de mots de passe</strong> (Bitwarden, KeePass) qui génère et retient pour toi</li>
        <li>La <strong>double authentification (2FA)</strong> : même si on devine ton mdp, il faut aussi le code SMS ou une appli</li>
      </ul>
    `,
  },
  5: {
    title: "C'est quoi un cookie ?",
    body: `
      <p>Un <strong>cookie</strong> est un petit fichier que le site enregistre dans ton navigateur. Ça permet au site de te <strong>reconnaître</strong> d'une page à l'autre (sinon il faudrait se reconnecter à chaque clic).</p>
      <h4>📦 Exemples de cookies</h4>
      <ul>
        <li><code>session=abc123…</code> → ton identifiant de session</li>
        <li><code>role=user</code> → ton rôle</li>
        <li><code>panier=3articles</code> → ton panier sur un e-shop</li>
      </ul>
      <div class="rp-primer-analogy">
        <p>🧨 <strong>Le piège :</strong> ces cookies sont <strong>stockés dans ton navigateur</strong>. Tu peux les voir et les <strong>modifier</strong> dans l'inspecteur (onglet <em>Application</em>).</p>
      </div>
      <p><strong>Si un site se base juste sur le cookie pour décider que tu es admin, c'est cassé</strong> : il suffit qu'un utilisateur change son cookie <code>role=user</code> en <code>role=admin</code> et il devient admin sans rien faire.</p>
      <h4>🛡️ Bonne pratique</h4>
      <p>Côté serveur, ne jamais faire confiance aux cookies. <strong>Revérifier</strong> côté serveur via une session signée (<code>JWT</code>, signature HMAC), avec les flags <code>HttpOnly</code> + <code>Secure</code> + <code>SameSite</code>.</p>
    `,
  },
  6: {
    title: "URL avec paramètres : c'est quoi un IDOR ?",
    body: `
      <p>Quand tu visites <code>directGaming.test/profile?id=99</code>, l'URL contient un <strong>paramètre</strong> : <code>id=99</code>. Le serveur lit ce paramètre et te renvoie le profil n°99.</p>
      <h4>🔓 La faille IDOR</h4>
      <p><strong>IDOR</strong> = <em>Insecure Direct Object Reference</em>. Si le serveur ne vérifie pas que tu as <strong>le droit</strong> d'accéder à ce profil, tu peux changer <code>id=99</code> en <code>id=1</code> et accéder au profil de quelqu'un d'autre — alors que ce n'est pas le tien.</p>
      <h4>⚠️ Pourquoi c'est dangereux</h4>
      <p>On peut accéder à :</p>
      <ul>
        <li>Profils d'autres utilisateurs (email, téléphone, CB)</li>
        <li>Documents privés (<code>/factures?id=42</code>)</li>
        <li>Tickets de support, commandes, conversations privées…</li>
      </ul>
      <h4>🛡️ Bonne pratique</h4>
      <p>À chaque requête, le serveur doit se demander : <em>« cet utilisateur a-t-il le droit d'accéder à cette ressource ? »</em>. Et préférer des <strong>UUID aléatoires</strong> (genre <code>a1f8-…-9c2b</code>) aux chiffres incrémentaux faciles à deviner.</p>
    `,
  },
  7: {
    title: "C'est quoi le SQL ? Et l'injection SQL ?",
    body: `
      <p>Les sites stockent leurs données dans une <strong>base de données</strong>. Pour les interroger, ils utilisent un langage : le <strong>SQL</strong> (<em>Structured Query Language</em>).</p>
      <h4>🗃️ Une requête de login classique</h4>
      <p><code>SELECT * FROM users<br/>WHERE name='alice' AND pwd='abc123'</code></p>
      <p>Si la requête trouve une ligne, l'utilisateur est connecté.</p>
      <h4>💉 Le piège : la concaténation</h4>
      <p>Si le développeur <strong>colle</strong> ce que tu tapes dans la requête sans le nettoyer :</p>
      <p><code>SELECT * FROM users<br/>WHERE name='<em>USER</em>' AND pwd='<em>PWD</em>'</code></p>
      <p>Tu peux <strong>injecter du SQL</strong> via le formulaire pour casser la logique. Par exemple en mettant <code>' OR '1'='1</code> comme mot de passe :</p>
      <p><code>… AND pwd='' OR '1'='1'</code> → toujours vrai → <strong>tu rentres sans mot de passe</strong>.</p>
      <h4>🛡️ Bonne pratique</h4>
      <p>Utiliser des <strong>requêtes préparées</strong> (prepared statements). Le SQL et les données utilisateur sont alors séparés — l'injection devient impossible.</p>
    `,
  },
  8: {
    title: "C'est quoi du JavaScript ? Et le XSS ?",
    body: `
      <p>Le <strong>JavaScript (JS)</strong> est le langage qui rend les pages web <strong>interactives</strong>. C'est lui qui anime les menus, valide les formulaires, charge des données… Il s'exécute <strong>dans ton navigateur</strong>.</p>
      <h4>💉 Le XSS — Cross-Site Scripting</h4>
      <p>C'est quand un attaquant arrive à <strong>injecter son propre JavaScript</strong> dans la page d'un site. Et ce JS s'exécute dans le navigateur de <strong>tous les visiteurs</strong>.</p>
      <p><strong>Comment ?</strong> Imagine un champ commentaire qui n'<strong>échappe pas</strong> ce que tu écris. Tu postes :</p>
      <p><code>&lt;script&gt;alert('XSS')&lt;/script&gt;</code></p>
      <p>Le site affiche ton commentaire tel quel → tous les visiteurs voient ton popup.</p>
      <h4>⚠️ Pourquoi c'est grave</h4>
      <p>Le JS injecté peut :</p>
      <ul>
        <li>Voler les cookies (= sessions = comptes)</li>
        <li>Rediriger les utilisateurs vers un faux site</li>
        <li>Modifier la page (faux formulaire de login)</li>
      </ul>
      <h4>🛡️ Bonne pratique</h4>
      <p>Échapper toutes les entrées utilisateur avant affichage (<code>&lt;</code> devient <code>&amp;lt;</code>). Utiliser un framework qui le fait par défaut (React, Vue, Angular). Et un <strong>Content Security Policy</strong> (CSP) pour bloquer les scripts inline.</p>
    `,
  },
};

function rpOpenPrimer(onClose) {
  const p = PRIMERS[RP.current];
  if (!p) { if (onClose) onClose(); return; }
  $('#rpPrimerTitle').textContent = p.title;
  $('#rpPrimerBody').innerHTML = p.body;
  $('#rpPrimerModal').classList.remove('hidden');
  const close = () => {
    $('#rpPrimerModal').classList.add('hidden');
    $('#rpPrimerClose').onclick = null;
    $('#rpPrimerOk').onclick = null;
    if (onClose) onClose();
  };
  $('#rpPrimerClose').onclick = close;
  $('#rpPrimerOk').onclick = close;
}

/* ============== UTILS ============== */

function rpAddIdbMsg(html, type) {
  const el = document.createElement('div');
  el.className = 'rp-idb-msg' + (type ? ' ' + type : '');
  el.innerHTML = html;
  const cont = $('#rpIdbMsgs');
  cont.appendChild(el);
  cont.scrollTop = cont.scrollHeight;
  return el;
}

async function rpPlaySequence(seq, onAfter) {
  RP.idbBusy = true;
  for (const msg of seq) {
    $('#rpIdbTyping').classList.remove('hidden');
    await wait(msg.delay || 800);
    $('#rpIdbTyping').classList.add('hidden');
    rpAddIdbMsg(msg.html, msg.type);
    if (msg.objective) rpSetObjective(msg.objective);
    await wait(220);
  }
  RP.idbBusy = false;
  if (onAfter) onAfter();
}

function rpSetObjective(text, success = false) {
  $('#rpObjective').textContent = text;
  $('#rpObjective').closest('.rp-objective').classList.toggle('success', success);
}

function rpSwitchTab(tab) {
  $$('.rp-dev-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  $$('.rp-dev-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === tab));
}

function rpToggleDevtools(forceOpen, tab) {
  const open = forceOpen ?? $('#rpDevtools').classList.contains('hidden');
  $('#rpDevtools').classList.toggle('hidden', !open);
  $('#rpLayout').classList.toggle('no-devtools', !open);
  $('#rpInspectBtn').classList.toggle('active', open);
  if (open) {
    if (tab) rpSwitchTab(tab);
    if (MISSIONS[RP.current - 1]?.onInspect) MISSIONS[RP.current - 1].onInspect();
  }
}

/* ============== PAGES (faux site directGaming.test) ============== */

function renderHome() {
  return `
<div class="dg-page">
  <header class="dg-header">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <nav class="dg-nav">
      <a data-link="/">Accueil</a>
      <a data-link="/comments">Commentaires</a>
      <a data-link="/login">Connexion</a>
    </nav>
    <button class="dg-login-btn" data-link="/login">Se connecter</button>
  </header>
  <section class="dg-hero">
    <h1>Le tournoi du <span>siècle</span> arrive</h1>
    <p>Inscris ton équipe au championnat e-sport directGaming et tente de gagner 50 000 €.</p>
    <button class="dg-cta">🏆 Inscrire mon équipe</button>
  </section>
  <section class="dg-features">
    <div class="dg-feature"><div class="dg-emoji">🎮</div><h3>+200 tournois</h3><p>FPS, MOBA, Battle Royale</p></div>
    <div class="dg-feature"><div class="dg-emoji">💰</div><h3>Cashprize garanti</h3><p>Paiement sous 7 jours</p></div>
    <div class="dg-feature"><div class="dg-emoji">⚡</div><h3>Anti-cheat live</h3><p>IA + admins 24/7</p></div>
  </section>
  <footer class="dg-footer">© 2026 directGaming.test</footer>
</div>`;
}

function renderRobots() {
  return `<pre class="dg-robots">User-agent: *
Disallow: /admin-old
Disallow: /api/v1/users
Disallow: /backup-2024-12.zip
Disallow: /staging
Disallow: /dev-notes.txt

Sitemap: https://directGaming.test/sitemap.xml</pre>`;
}

function renderLogin(opts = {}) {
  const err = opts.error || '';
  return `
<div class="dg-page">
  <header class="dg-header">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <nav class="dg-nav"><a data-link="/">← Accueil</a></nav>
  </header>
  <section class="dg-login-section">
    <div class="dg-login-card">
      <h2>Connexion</h2>
      <p>Simulation locale. Utilise uniquement les informations fictives du jeu.</p>
      ${err ? `<div class="dg-login-error">${CYBER.escapeText(err)}</div>` : ''}
      <label for="dgLoginUser">Identifiant</label>
      <input type="text" id="dgLoginUser" placeholder="ex : admin" autocomplete="off" />
      <label for="dgLoginPwd">Mot de passe fictif</label>
      <input type="password" id="dgLoginPwd" placeholder="••••••••" autocomplete="off" />
      <button class="dg-login-submit" id="dgLoginSubmit">Se connecter</button>
      <p class="dg-login-hint">Mot de passe oublié ?</p>
    </div>
  </section>
</div>`;
}

function renderAdminOld() {
  return `
<div class="dg-page">
  <header class="dg-header dg-header-old">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <span class="dg-old-badge">⚠️ ANCIEN PANNEAU — DEV ONLY</span>
  </header>
  <section class="dg-admin-old-body">
    <h2>🚧 Admin Panel (legacy)</h2>
    <p>Cet ancien panneau a été remplacé par <code>/admin</code> sécurisé.<br/>
    Mais il est toujours <strong>accessible publiquement</strong>… pas terrible.</p>
    <div class="dg-admin-old-info">
      <p><strong>📋 Comptes admin par défaut :</strong></p>
      <ul>
        <li><code>admin</code> — utilisé par l'équipe technique</li>
        <li><code>backup_user</code> — désactivé</li>
        <li><code>test_user</code> — pour les tests internes (mdp : test123)</li>
      </ul>
    </div>
  </section>
</div>`;
}

function renderAdminDashboard() {
  return `
<div class="dg-page">
  <header class="dg-header dg-header-admin">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <span class="dg-admin-badge">🛡️ Espace Admin</span>
    <span class="dg-user-info">Connecté : <strong>${RP.loggedAs || 'admin'}</strong></span>
  </header>
  <section class="dg-admin-body">
    <h2>👑 Tableau de bord administrateur</h2>
    <div class="dg-admin-cards">
      <div class="dg-admin-card"><h3>👥 Utilisateurs</h3><div class="dg-big">12 487</div></div>
      <div class="dg-admin-card"><h3>🏆 Tournois</h3><div class="dg-big">38</div></div>
      <div class="dg-admin-card"><h3>💰 Cashprize</h3><div class="dg-big">142 000 €</div></div>
    </div>
    <p class="dg-admin-warn">⚠️ Accès complet : tu peux lire toutes les données utilisateur, modifier les tournois, annuler des paiements…</p>
  </section>
</div>`;
}

function renderProfile(id) {
  const profiles = {
    1:  { name:'admin',     email:'admin@directGaming.test', wallet:'4 200 €', cb:'•••• •••• •••• 4321', role:'admin' },
    42: { name:'KevinPro',  email:'kevin@hotmail.fr',        wallet:'89 €',    cb:'•••• •••• •••• 1234', role:'user' },
    99: { name:'test_user', email:'test@directGaming.test',  wallet:'0 €',     cb:'—',                   role:'user' },
  };
  const p = profiles[id] || { name:'(inconnu)', email:'—', wallet:'—', cb:'—', role:'—' };
  return `
<div class="dg-page">
  <header class="dg-header">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <span class="dg-user-info">Connecté : <strong>${RP.loggedAs || 'invité'}</strong></span>
  </header>
  <section class="dg-profile-body">
    <h2>👤 Profil utilisateur (ID ${CYBER.escapeText(id)})</h2>
    <div class="dg-profile-card">
      <div class="dg-profile-row"><span>Nom</span><strong>${p.name}</strong></div>
      <div class="dg-profile-row"><span>Email</span><strong>${p.email}</strong></div>
      <div class="dg-profile-row"><span>Wallet</span><strong>${p.wallet}</strong></div>
      <div class="dg-profile-row"><span>CB enregistrée</span><strong>${p.cb}</strong></div>
      <div class="dg-profile-row"><span>Rôle</span><strong class="dg-role-${p.role}">${p.role}</strong></div>
    </div>
  </section>
</div>`;
}

function renderComments() {
  const baseComments = [
    { author:'KevinPro',  text:'Trop hâte du tournoi !',                       time:'il y a 2h' },
    { author:'NinjaXX',   text:'Le serveur lag, vous bossez sur le netcode ?', time:'il y a 1h' },
    { author:'admin',     text:'On regarde, merci.',                           time:'il y a 30min' },
  ];
  const all = [...baseComments, ...RP.commentsExtra];
  return `
<div class="dg-page">
  <header class="dg-header">
    <div class="dg-logo">direct<span>Gaming</span>.test</div>
    <nav class="dg-nav"><a data-link="/">← Accueil</a></nav>
  </header>
  <section class="dg-comments-body">
    <h2>💬 Commentaires de la communauté</h2>
    <div class="dg-comments-list" id="dgCommentsList">
      ${all.map(c => `<div class="dg-comment ${c.xss ? 'xss' : ''}">
        <div class="dg-comment-head"><span class="dg-comment-author">${c.author}</span><span class="dg-comment-time">${c.time}</span></div>
        <div class="dg-comment-text">${CYBER.escapeText(c.text)}</div>
      </div>`).join('')}
    </div>
    <div class="dg-comment-form">
      <input type="text" id="dgCommentInput" placeholder="Écris ton commentaire…" />
      <button class="dg-comment-submit" id="dgCommentSubmit">Publier</button>
    </div>
  </section>
</div>`;
}

function render404(path) {
  return `<div class="dg-error-page">
    <h2>404 — Page introuvable</h2>
    <p>Le chemin <code>${CYBER.escapeText(path)}</code> n'existe pas sur directGaming.test.</p>
  </div>`;
}

function render403() {
  return `<div class="dg-error-page">
    <h2>403 — Accès refusé</h2>
    <p>Tu n'as pas le rôle nécessaire pour voir cette page.</p>
  </div>`;
}

/* ============== ROUTER ============== */

function rpNavigate(input, opts = {}) {
  let raw = (input || '').trim();
  if (!raw) return;
  let path = raw;
  if (path.startsWith('http')) {
    try { const u = new URL(path); path = u.pathname + u.search; } catch { return; }
  }
  if (!path.startsWith('/')) path = '/' + path;
  const pathBase = path.split('?')[0];

  let body = '';
  if (pathBase === '/' || pathBase === '/tournois')   body = renderHome();
  else if (pathBase === '/robots.txt')                body = renderRobots();
  else if (pathBase === '/admin-old')                 body = renderAdminOld();
  else if (pathBase === '/login')                     body = renderLogin();
  else if (pathBase === '/profile') {
    const id = new URLSearchParams(path.split('?')[1] || '').get('id') || '99';
    body = renderProfile(id);
  } else if (pathBase === '/admin' || pathBase === '/admin/dashboard') {
    if (RP.cookies.role === 'admin' || RP.loggedAs === 'admin') body = renderAdminDashboard();
    else body = render403();
  } else if (pathBase === '/comments')                body = renderComments();
  else                                                body = render404(pathBase);

  $('#rpUrlBar').value = 'https://directGaming.test' + path;
  $('#rpBrowserBody').innerHTML = body;
  $$('.dg-page [data-link]').forEach(a => a.onclick = (e) => { e.preventDefault(); rpNavigate(a.dataset.link); });
  rpWirePageHooks(pathBase);

  if (!opts.silent && MISSIONS[RP.current - 1]?.onNavigate) {
    MISSIONS[RP.current - 1].onNavigate(path);
  }
}

function rpWirePageHooks(path) {
  if (path === '/login') {
    const submit = $('#dgLoginSubmit');
    if (submit) submit.onclick = (e) => {
      e.preventDefault();
      const u = $('#dgLoginUser').value.trim();
      const p = $('#dgLoginPwd').value;
      if (MISSIONS[RP.current - 1]?.onLoginAttempt) {
        MISSIONS[RP.current - 1].onLoginAttempt(u, p);
      }
    };
  }
  if (path === '/comments') {
    const submit = $('#dgCommentSubmit');
    if (submit) submit.onclick = (e) => {
      e.preventDefault();
      const text = $('#dgCommentInput').value.trim();
      if (!text) return;
      if (MISSIONS[RP.current - 1]?.onCommentSubmit) {
        MISSIONS[RP.current - 1].onCommentSubmit(text);
      }
    };
  }
}

/* ============== MISSION LIFECYCLE ============== */

function rpStartMission(n) {
  setSceneIndex(n, MISSIONS.length, 'Mission');
  RP.current = n;
  RP.step = 0;
  $('#rpMissionNum').textContent = n;
  $('#rpMissionTitle').textContent = MISSIONS[n - 1].title;
  $('#rpIdbMsgs').innerHTML = '';
  rpSetObjective('Lis le mini-cours, puis suis les instructions de IDB.', false);
  const launchSetup = () => { if (MISSIONS[n - 1].setup) MISSIONS[n - 1].setup(); };
  if (!RP.primersShown.has(n)) {
    RP.primersShown.add(n);
    rpOpenPrimer(launchSetup);
  } else {
    launchSetup();
  }
}

function rpCompleteMission(reward = 15) {
  const m = MISSIONS[RP.current - 1];
  if (!RP.notes.find(n => n.num === m.num)) {
    RP.notes.push({ num: m.num, title: m.title, finding: m.finding });
  }
  addScore(reward);
  rpSetObjective(`Mission ${RP.current}/8 terminée.`, true);

  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rp-next-wrap';
    const btn = document.createElement('button');
    btn.className = 'rp-next-btn';
    if (RP.current < 8) {
      btn.textContent = `Mission ${RP.current + 1} ➜`;
      btn.onclick = () => rpStartMission(RP.current + 1);
    } else {
      btn.textContent = '📝 Voir le rapport pentester';
      btn.onclick = () => rpShowReport();
    }
    wrap.appendChild(btn);
    $('#rpIdbMsgs').appendChild(wrap);
    $('#rpIdbMsgs').scrollTop = $('#rpIdbMsgs').scrollHeight;
  }, 500);
}

function rpShowReport() {
  rpToggleDevtools(false);
  const html = `
<div class="rp-report-card">
  <div class="rp-report-head">
    <h2>📝 Rapport de pentest</h2>
    <div class="rp-report-target">Cible : <code>directGaming.test</code></div>
    <div class="rp-report-date">Date : ${new Date().toLocaleDateString('fr-FR')}</div>
  </div>
  <table class="rp-report-table">
    <thead><tr><th>#</th><th>Vulnérabilité</th><th>Sévérité</th><th>Détail</th></tr></thead>
    <tbody>
      ${RP.notes.map(n => `<tr>
        <td>${n.num}</td>
        <td>${n.finding.vuln}</td>
        <td><span class="rp-sev rp-sev-${(n.finding.sev || '').toLowerCase()}">${n.finding.sev}</span></td>
        <td>${n.finding.detail}</td>
      </tr>`).join('')}
    </tbody>
  </table>
  <div class="rp-report-footer">
    <p><strong>Conclusion :</strong> ${RP.notes.length} vulnérabilités détectées. Le site n'est <strong>pas prêt</strong> pour la mise en production.</p>
    <p class="rp-report-handover">📨 Rapport remis au dev — direction <strong>Blue Pill</strong> pour patcher.</p>
  </div>
</div>`;
  $('#rpBrowserBody').innerHTML = html;
  $('#rpUrlBar').value = 'pentest://report-final';
  rpAddIdbMsg(`Rapport généré. <strong>8 vulnérabilités</strong> remontées. Tu peux maintenant retourner au choix et passer en <strong>Blue Pill</strong> pour les patcher côté dev.`, 'success');
}

/* ============== MISSION 1 — Reconnaissance HTML ============== */

const DG_SOURCE_LINES = [
  { html:'<span class="rp-html-tag">&lt;!DOCTYPE html&gt;</span>' },
  { html:'<span class="rp-html-tag">&lt;html</span> <span class="rp-html-attr">lang</span>=<span class="rp-html-str">"fr"</span><span class="rp-html-tag">&gt;</span>' },
  { html:'<span class="rp-html-tag">&lt;head&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;meta</span> <span class="rp-html-attr">charset</span>=<span class="rp-html-str">"UTF-8"</span><span class="rp-html-tag">&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;title&gt;</span><span class="rp-html-text">directGaming — tournois e-sport</span><span class="rp-html-tag">&lt;/title&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;link</span> <span class="rp-html-attr">rel</span>=<span class="rp-html-str">"stylesheet"</span> <span class="rp-html-attr">href</span>=<span class="rp-html-str">"/css/main.css"</span><span class="rp-html-tag">&gt;</span>' },
  { html:'<span class="rp-html-tag">&lt;/head&gt;</span>' },
  { html:'<span class="rp-html-tag">&lt;body&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;header</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-header"</span><span class="rp-html-tag">&gt;</span>',
    decoy:true, hint:"C'est juste l'en-tête. Continue à scroller, IDB t'a dit de chercher un commentaire." },
  { html:'    <span class="rp-html-tag">&lt;div</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-logo"</span><span class="rp-html-tag">&gt;</span><span class="rp-html-text">directGaming.test</span><span class="rp-html-tag">&lt;/div&gt;</span>' },
  { html:'    <span class="rp-html-tag">&lt;nav&gt;</span><span class="rp-html-text">…</span><span class="rp-html-tag">&lt;/nav&gt;</span>' },
  { html:'    <span class="rp-html-tag">&lt;button</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-login-btn"</span><span class="rp-html-tag">&gt;</span><span class="rp-html-text">Se connecter</span><span class="rp-html-tag">&lt;/button&gt;</span>',
    decoy:true, hint:"Le bouton login, tu y reviendras plus tard. Cherche un COMMENTAIRE dans le HTML." },
  { html:'  <span class="rp-html-tag">&lt;/header&gt;</span>' },
  { html:'  <span class="rp-html-comment">&lt;!-- TODO: remove /admin-old before launch (lazy admin panel) — dev123 --&gt;</span>',
    correct:true },
  { html:'  <span class="rp-html-tag">&lt;section</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-hero"</span><span class="rp-html-tag">&gt;</span>' },
  { html:'    <span class="rp-html-tag">&lt;h1&gt;</span><span class="rp-html-text">Le tournoi du siècle arrive</span><span class="rp-html-tag">&lt;/h1&gt;</span>' },
  { html:'    <span class="rp-html-tag">&lt;button</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-cta"</span><span class="rp-html-tag">&gt;</span><span class="rp-html-text">Inscrire mon équipe</span><span class="rp-html-tag">&lt;/button&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;/section&gt;</span>' },
  { html:'  <span class="rp-html-tag">&lt;footer</span> <span class="rp-html-attr">class</span>=<span class="rp-html-str">"dg-footer"</span><span class="rp-html-tag">&gt;</span><span class="rp-html-text">© 2026 directGaming.test</span><span class="rp-html-tag">&lt;/footer&gt;</span>',
    decoy:true, hint:"Le footer ne contient rien d'intéressant. Cherche plus haut — un commentaire en vert italique." },
  { html:'<span class="rp-html-tag">&lt;/body&gt;</span>' },
  { html:'<span class="rp-html-tag">&lt;/html&gt;</span>' },
];

function rpRenderSource() {
  const pane = $('#rpDevElements');
  pane.innerHTML = '';
  DG_SOURCE_LINES.forEach((line, i) => {
    const div = document.createElement('div');
    div.className = 'rp-html-line';
    if (line.correct || line.decoy) div.classList.add('clickable');
    const num = String(i + 1).padStart(2, ' ');
    div.innerHTML = `<span class="rp-html-num">${num}</span><span>${line.html}</span>`;
    if (line.correct) div.onclick = () => rpOnFindComment(div);
    else if (line.decoy) div.onclick = () => rpOnDecoy(line.hint);
    pane.appendChild(div);
  });
}

function rpOnFindComment(lineEl) {
  if (RP.step >= 2) return;
  RP.step = 2;
  lineEl.classList.add('found');
  $$('#rpDevElements .rp-html-line.clickable').forEach(el => { el.classList.remove('clickable'); el.onclick = null; });
  rpPlaySequence([
    { html:`<strong>Bingo.</strong> 🎯 <code>/admin-old</code>. Un dev a oublié ce commentaire avant la mise en prod. <strong>Fuite d'information classique.</strong>`, type:'success', delay:900 },
    { html:`<strong>Leçons :</strong><br/>1️⃣ Le HTML est <strong>public</strong> — n'importe qui peut le lire.<br/>2️⃣ Les commentaires de dev (<code>// TODO</code>, <code>&lt;!-- DEBUG --&gt;</code>) doivent être <strong>retirés en prod</strong>.<br/>3️⃣ Pas de secrets côté client.`, delay:1500 },
  ], () => rpCompleteMission(15));
}

function rpOnDecoy(hint) {
  if (RP.step >= 2) return;
  toast(hint || "Pas la bonne ligne — cherche un commentaire (vert italique).", 'ko');
  rpAddIdbMsg(`Non, pas ça. ${hint || "Cherche un <em>commentaire</em> dans le code (texte vert)."}`, 'system');
}

const M1 = {
  num: 1,
  title: 'Reconnaissance HTML',
  finding: { vuln:'Information Disclosure', sev:'Faible', detail:'Commentaire dev exposant /admin-old dans le HTML' },
  setup() {
    rpNavigate('/', { silent: true });
    rpRenderSource();
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Salut, agent.</strong> Tu es là. Bien.`, delay:600 },
      { html:`Je m'appelle <strong>IDB</strong>. <code>directGaming.test</code> — la nouvelle plateforme e-sport — m'a payé pour <strong>casser leur site</strong> avant son lancement. <em>Légalement.</em> C'est ce qu'on appelle un <strong>pentest</strong>.`, delay:1200 },
      { html:`8 missions. 8 vulnérabilités à débusquer. À la fin : rapport pentester.`, delay:900 },
      { html:`<strong>Mission 1 — Reconnaissance HTML.</strong><br/>Avant d'attaquer, on regarde. Tout site garde des secrets dans son code source.`, delay:1100 },
      { html:`Clique sur <code>{ } Inspect</code> dans la barre du navigateur pour ouvrir l'<strong>inspecteur</strong>.`, delay:900, objective:"Clique sur « { } Inspect » dans la barre du navigateur." },
    ]);
  },
  onInspect() {
    if (RP.step >= 1) return;
    RP.step = 1;
    rpPlaySequence([
      { html:`Tu vois maintenant le HTML brut. <strong>Scanne chaque ligne.</strong> Cherche un <em>commentaire de dev</em> oublié — ça ressemble à <code>&lt;!-- ... --&gt;</code> en vert italique.`, delay:900, objective:"Repère la ligne de commentaire (vert italique) et clique dessus." },
    ]);
  },
};

/* ============== MISSION 2 — robots.txt ============== */

const M2 = {
  num: 2,
  title: 'robots.txt — la carte au trésor',
  finding: { vuln:'Sensitive Path Disclosure', sev:'Moyen', detail:'robots.txt liste /api/v1/users, /backup-2024-12.zip, /staging' },
  setup() {
    rpNavigate('/', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 2 — robots.txt.</strong>`, delay:700 },
      { html:`Beaucoup de sites ont un fichier <code>/robots.txt</code> qui dit aux moteurs de recherche : <em>« ne va pas là »</em>. Mais ce fichier est <strong>publiquement accessible</strong>… donc pour un pentester, c'est une <strong>carte au trésor</strong>.`, delay:1300 },
      { html:`Tape <code>/robots.txt</code> dans la barre URL et appuie sur Entrée.`, delay:900, objective:"Navigue vers /robots.txt." },
    ]);
  },
  onNavigate(path) {
    if (path.startsWith('/robots.txt') && RP.step < 1) {
      RP.step = 1;
      rpPlaySequence([
        { html:`<strong>Bingo.</strong> 🎯 <code>/api/v1/users</code>, <code>/backup-2024-12.zip</code>, <code>/staging</code>… Le dev a listé tous les chemins sensibles dans le robots.txt en pensant les "cacher".`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ Le robots.txt est <strong>public</strong>.<br/>2️⃣ Ne JAMAIS y mettre de chemins sensibles. Si quelque chose ne doit pas être trouvé, il faut <strong>l'authentifier</strong>, pas le cacher.<br/>3️⃣ <em>Obscurity ≠ Security.</em>`, delay:1500 },
      ], () => rpCompleteMission(15));
    }
  },
};

/* ============== MISSION 3 — Énumération de comptes ============== */

const M3 = {
  num: 3,
  title: 'Énumération de comptes',
  finding: { vuln:'Username Enumeration', sev:'Moyen', detail:'Le login distingue "user not found" et "wrong password"' },
  setup() {
    rpNavigate('/login', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 3 — Énumération de comptes.</strong>`, delay:700 },
      { html:`On va sur la page de login. Premier test : <strong>quel utilisateur existe vraiment ?</strong> Le serveur peut nous le dire — sans le savoir.`, delay:1100 },
      { html:`Tente d'abord un nom complètement bidon, type <code>random_xyz</code>. Mets n'importe quel mot de passe. Note ce que dit le site.`, delay:1100, objective:"Teste un identifiant inventé sur /login." },
    ]);
  },
  onLoginAttempt(u, p) {
    const known = ['admin', 'test_user', 'backup_user'];
    if (RP.step === 0 && !known.includes(u.toLowerCase())) {
      RP.step = 1;
      $('#rpBrowserBody').innerHTML = renderLogin({ error:`Utilisateur introuvable : ${u}` });
      rpWirePageHooks('/login');
      rpPlaySequence([
        { html:`Vu ? <em>« Utilisateur introuvable »</em>. Le site nous dit <strong>quel utilisateur n'existe PAS</strong>. Maintenant teste <code>admin</code> avec un mauvais mot de passe.`, delay:1100, objective:"Teste « admin » avec un mauvais mot de passe." },
      ]);
    } else if (RP.step === 1 && u.toLowerCase() === 'admin' && p !== 'directgaming2025') {
      RP.step = 2;
      $('#rpBrowserBody').innerHTML = renderLogin({ error:'Mot de passe incorrect' });
      rpWirePageHooks('/login');
      rpPlaySequence([
        { html:`<strong>Bingo.</strong> 🎯 Cette fois c'est <em>« Mot de passe incorrect »</em>. Le site vient de nous <strong>confirmer que "admin" existe</strong>. C'est de l'<strong>énumération d'utilisateurs</strong>.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ <strong>Toujours</strong> renvoyer le même message : <em>« Identifiants incorrects »</em>.<br/>2️⃣ Idem côté création de compte (<em>« Cet email est déjà utilisé »</em> = leak).<br/>3️⃣ Idem côté mot de passe oublié (<em>« Email envoyé si le compte existe »</em>).`, delay:1500 },
      ], () => rpCompleteMission(15));
    } else if (RP.step === 0 && known.includes(u.toLowerCase())) {
      $('#rpBrowserBody').innerHTML = renderLogin({ error:'Mot de passe incorrect' });
      rpWirePageHooks('/login');
      rpAddIdbMsg(`Cet utilisateur existe (regarde l'erreur). Mais IDB voulait d'abord tester un nom <strong>inventé</strong> pour comparer. Réessaie avec un nom au hasard type <code>random_xyz</code>.`, 'system');
    }
  },
};

/* ============== MISSION 4 — Mot de passe faible ============== */

const M4 = {
  num: 4,
  title: 'Mot de passe faible',
  finding: { vuln:'Weak Password / No Rate Limiting', sev:'Critique', detail:'Compte admin avec mdp "directgaming2025" devinable + pas de rate limiting' },
  setup() {
    rpNavigate('/login', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 4 — Mot de passe faible.</strong>`, delay:700 },
      { html:`On sait que <code>admin</code> existe. Maintenant on teste les mots de passe les plus communs. Pas besoin de brute force massif — la plupart des admins choisissent des mots devinables.`, delay:1300 },
      { html:`Voici les candidats les plus probables. Clique pour tester :`, delay:900, objective:"Clique sur les mots de passe candidats jusqu'à trouver le bon." },
    ], () => {
      const wrap = document.createElement('div');
      wrap.className = 'rp-pwd-chips';
      ['admin', '123456', 'password', 'azerty', 'directgaming', 'directgaming2025', 'motdepasse', 'qwerty'].forEach(pw => {
        const btn = document.createElement('button');
        btn.className = 'rp-pwd-chip';
        btn.textContent = pw;
        btn.onclick = () => {
          if ($('#dgLoginUser')) $('#dgLoginUser').value = 'admin';
          if ($('#dgLoginPwd')) $('#dgLoginPwd').value = pw;
          if ($('#dgLoginSubmit')) $('#dgLoginSubmit').click();
        };
        wrap.appendChild(btn);
      });
      $('#rpIdbMsgs').appendChild(wrap);
      $('#rpIdbMsgs').scrollTop = $('#rpIdbMsgs').scrollHeight;
    });
  },
  onLoginAttempt(u, p) {
    if (u.toLowerCase() === 'admin' && p === 'directgaming2025') {
      RP.loggedAs = 'admin';
      RP.cookies = { session:'9f8a7b6c5d', role:'admin', user_id:1 };
      $('#rpBrowserBody').innerHTML = renderAdminDashboard();
      rpPlaySequence([
        { html:`<strong>BOOM.</strong> 🎯 <code>admin</code> / <code>directgaming2025</code>. Tu es admin. Compromission totale.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ <strong>Politique de mots de passe</strong> : 12+ caractères, mix maj/min/chiffres/symboles.<br/>2️⃣ <strong>2FA obligatoire</strong> sur les comptes admin.<br/>3️⃣ <strong>Rate limiting</strong> sur le login (max 5 tentatives / 15min).<br/>4️⃣ Détection des mdp dans les listes de leaks (HaveIBeenPwned API).`, delay:1700 },
      ], () => rpCompleteMission(20));
    } else if (u.toLowerCase() === 'admin') {
      $('#rpBrowserBody').innerHTML = renderLogin({ error:'Mot de passe incorrect' });
      rpWirePageHooks('/login');
    }
  },
};

/* ============== MISSION 5 — Cookie tampering ============== */

function rpRenderCookies() {
  const pane = $('#rpDevApp');
  pane.innerHTML = `
    <div class="rp-cookie-tree">
      <div class="rp-cookie-tree-head">📂 Storage</div>
      <div class="rp-cookie-tree-item">  └─ 🍪 Cookies</div>
      <div class="rp-cookie-domain">      └─ directGaming.test</div>
    </div>
    <table class="rp-cookie-table">
      <thead><tr><th>Name</th><th>Value</th><th>Domain</th><th>Expires</th></tr></thead>
      <tbody>
        <tr><td>session</td><td>${RP.cookies.session || '—'}</td><td>directGaming.test</td><td>session</td></tr>
        <tr class="rp-cookie-editable"><td>role</td><td contenteditable="plaintext-only" spellcheck="false" id="rpCookieRole">${CYBER.escapeText(RP.cookies.role || 'user')}</td><td>directGaming.test</td><td>session</td></tr>
        <tr><td>user_id</td><td>${RP.cookies.user_id || '—'}</td><td>directGaming.test</td><td>session</td></tr>
      </tbody>
    </table>
    <button class="rp-cookie-refresh" id="rpCookieRefresh">🔄 Refresh la page (avec les nouveaux cookies)</button>
  `;
  $('#rpCookieRefresh').onclick = () => {
    const newRole = ($('#rpCookieRole').textContent || '').trim().toLowerCase();
    RP.cookies.role = newRole;
    if (RP.current === 5 && RP.step === 2 && newRole === 'admin') {
      RP.step = 3;
      rpNavigate('/admin/dashboard');
      rpPlaySequence([
        { html:`<strong>BOOM.</strong> 🎯 Tu es maintenant admin… avec un compte <code>test_user</code>. Le serveur n'a fait <strong>aucun check</strong> côté backend — il s'est contenté de lire le cookie.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ Le rôle, les permissions, l'identité : <strong>JAMAIS côté client</strong>.<br/>2️⃣ Toujours vérifier <strong>côté serveur</strong> à chaque requête.<br/>3️⃣ Cookie de session = <strong>signé</strong> (JWT, signature HMAC).<br/>4️⃣ Flags <code>HttpOnly</code> + <code>Secure</code> + <code>SameSite</code>.`, delay:1700 },
      ], () => rpCompleteMission(20));
    } else {
      rpNavigate(RP.cookies.role === 'admin' ? '/admin/dashboard' : '/profile?id=99');
    }
  };
}

const M5 = {
  num: 5,
  title: 'Cookie tampering',
  finding: { vuln:'Insecure Trust on Client', sev:'Critique', detail:'Le rôle utilisateur est stocké en cookie côté client, modifiable' },
  setup() {
    RP.loggedAs = null; RP.cookies = {};
    rpNavigate('/login', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 5 — Cookie tampering.</strong>`, delay:700 },
      { html:`Imagine que tu es un <strong>utilisateur lambda</strong>. Comment devenir admin sans connaître le mot de passe admin ?`, delay:1100 },
      { html:`Connecte-toi avec <code>test_user</code> / <code>test123</code>.`, delay:900, objective:"Login : test_user / test123" },
    ]);
  },
  onLoginAttempt(u, p) {
    if (RP.step === 0 && u === 'test_user' && p === 'test123') {
      RP.step = 1;
      RP.loggedAs = 'test_user';
      RP.cookies = { session:'1a2b3c4d5e', role:'user', user_id:99 };
      rpNavigate('/profile?id=99', { silent: true });
      rpPlaySequence([
        { html:`Bien. Tu es <code>test_user</code>, simple utilisateur. Maintenant ouvre l'inspecteur (<code>{ } Inspect</code>) et clique sur l'onglet <strong>Application</strong>.`, delay:1100, objective:"Ouvre Inspect → onglet Application." },
      ]);
    }
  },
  onInspect() {
    if (RP.step === 1) {
      RP.step = 2;
      rpRenderCookies();
      rpSwitchTab('application');
      rpPlaySequence([
        { html:`Regarde les cookies. Il y a <code>role=user</code>. Le site stocke ton rôle <strong>côté client</strong>. <em>Erreur fatale.</em>`, delay:1100 },
        { html:`<strong>Édite</strong> la valeur du cookie <code>role</code> (la cellule est éditable). Mets <code>admin</code> à la place de <code>user</code>. Puis clique sur <code>🔄 Refresh la page</code>.`, delay:1300, objective:"Édite role : user → admin, puis Refresh." },
      ]);
    }
  },
};

/* ============== MISSION 6 — IDOR ============== */

const M6 = {
  num: 6,
  title: 'IDOR — accès direct par ID',
  finding: { vuln:'Broken Access Control (IDOR)', sev:'Critique', detail:'Profils accessibles par ID sans vérification de droit' },
  setup() {
    if (!RP.loggedAs) {
      RP.loggedAs = 'test_user';
      RP.cookies = { session:'1a2b3c4d5e', role:'user', user_id:99 };
    }
    rpNavigate('/profile?id=99', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 6 — IDOR.</strong>`, delay:700 },
      { html:`Sur ta page de profil, regarde l'URL : <code>/profile?id=99</code>. Le <code>99</code> c'est ton ID. <strong>Que se passe-t-il si on met 1 ?</strong>`, delay:1200 },
      { html:`Modifie l'URL : remplace <code>id=99</code> par <code>id=1</code> dans la barre URL et appuie sur Entrée.`, delay:1100, objective:"Change l'URL : id=99 → id=1." },
    ]);
  },
  onNavigate(path) {
    if (/\/profile\?id=1\b/.test(path) && RP.step < 1) {
      RP.step = 1;
      rpPlaySequence([
        { html:`<strong>Bingo.</strong> 🎯 Tu vois la fiche complète d'<code>admin</code> : email, wallet, CB. <strong>Le serveur n'a pas vérifié</strong> que test_user a le droit d'accéder au profil id=1.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ Toute requête doit vérifier : <em>« cet utilisateur a-t-il le droit d'accéder à cette ressource ? »</em><br/>2️⃣ Préférer des <strong>UUID aléatoires</strong> aux IDs incrémentaux.<br/>3️⃣ Ne jamais se fier à <em>« si ils connaissent l'ID c'est qu'ils ont le droit »</em>.`, delay:1500 },
      ], () => rpCompleteMission(20));
    }
  },
};

/* ============== MISSION 7 — Injection SQL ============== */

const M7 = {
  num: 7,
  title: 'Injection SQL',
  finding: { vuln:'SQL Injection', sev:'Critique', detail:"Bypass d'authentification via payload ' OR '1'='1" },
  setup() {
    RP.loggedAs = null; RP.cookies = {};
    rpNavigate('/login', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 7 — Injection SQL.</strong>`, delay:700 },
      { html:`Cette fois on attaque <strong>la base de données</strong>. Si le dev a écrit son login en concaténant des strings SQL (au lieu d'utiliser des requêtes préparées), on peut injecter du SQL via le formulaire.`, delay:1400 },
      { html:`Imagine que le code serveur fasse ça :<br/><code>SELECT * FROM users<br/>WHERE name='<em>USER</em>' AND pwd='<em>PWD</em>'</code><br/>Si tu mets <code>' OR '1'='1</code> en mot de passe, ça devient :<br/><code>… AND pwd='' OR '1'='1'</code> → <strong>toujours vrai</strong>.`, delay:1900 },
      { html:`Dans <strong>Identifiant</strong> mets <code>admin</code>.<br/>Dans <strong>Mot de passe</strong> mets <code>' OR '1'='1</code>.`, delay:1100, objective:"Login : admin / ' OR '1'='1" },
    ]);
  },
  onLoginAttempt(u, p) {
    if (u.toLowerCase() === 'admin' && /'\s*or\s*'?1'?\s*=\s*'?1/i.test(p)) {
      RP.loggedAs = 'admin';
      RP.cookies = { session:'sql1nj3ct3d', role:'admin', user_id:1 };
      rpNavigate('/admin/dashboard');
      rpPlaySequence([
        { html:`<strong>BOOM.</strong> 🎯 Bypass d'authentification. Tu es admin sans avoir le mot de passe.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ <strong>Requêtes préparées (prepared statements)</strong> — TOUJOURS. Jamais de concaténation SQL.<br/>2️⃣ <strong>ORM</strong> qui le fait par défaut (Sequelize, Doctrine, Prisma…).<br/>3️⃣ Principe du <em>moindre privilège</em> : le compte DB de l'app ne peut faire que ce dont il a besoin.<br/>4️⃣ <strong>WAF</strong> (Web Application Firewall) en bonus.`, delay:1700 },
      ], () => rpCompleteMission(25));
    } else {
      $('#rpBrowserBody').innerHTML = renderLogin({ error:'Erreur SQL : syntax error near "..."' });
      rpWirePageHooks('/login');
      rpAddIdbMsg(`Pas tout à fait. Mets <strong>admin</strong> en identifiant et <code>' OR '1'='1</code> en mot de passe.`, 'system');
    }
  },
};

/* ============== MISSION 8 — XSS stocké ============== */

const M8 = {
  num: 8,
  title: 'XSS stocké',
  finding: { vuln:'Stored Cross-Site Scripting', sev:'Élevé', detail:"Commentaires non échappés permettent l'injection de JavaScript" },
  setup() {
    rpNavigate('/comments', { silent: true });
    rpToggleDevtools(false);
    rpPlaySequence([
      { html:`<strong>Mission 8 — XSS stocké.</strong>`, delay:700 },
      { html:`Sur <code>/comments</code>, les messages des utilisateurs sont affichés. <strong>Si le site n'échappe pas le HTML</strong>, on peut injecter du JavaScript qui s'exécutera <strong>chez chaque visiteur</strong>.`, delay:1500 },
      { html:`Dans le champ commentaire, tape exactement :<br/><code>&lt;script&gt;alert('XSS by IDB')&lt;/script&gt;</code><br/>Puis publie.`, delay:1200, objective:"Poste un commentaire avec <script>alert('XSS by IDB')</script>" },
    ]);
  },
  onCommentSubmit(text) {
    if (/<script>[\s\S]*alert[\s\S]*<\/script>/i.test(text)) {
      RP.commentsExtra.push({ author: RP.loggedAs || 'anonymous', text, time:"à l'instant", xss:true });
      $('#rpBrowserBody').innerHTML = renderComments();
      rpWirePageHooks('/comments');
      rpFakeAlert("XSS by IDB");
      rpPlaySequence([
        { html:`<strong>BOOM.</strong> 🎯 Le script s'exécute pour tout visiteur de la page. Imagine si on avait mis un <em>cookie stealer</em>… on récupérait toutes les sessions.`, type:'success', delay:1100 },
        { html:`<strong>Leçons :</strong><br/>1️⃣ <strong>Échapper</strong> les inputs avant affichage (<code>&lt;</code> → <code>&amp;lt;</code>).<br/>2️⃣ Utiliser un <strong>framework</strong> qui le fait par défaut (React, Vue, Angular).<br/>3️⃣ <strong>Content-Security-Policy</strong> (CSP) header pour bloquer les scripts inline.<br/>4️⃣ Cookie <code>HttpOnly</code> pour empêcher JS de les lire.`, delay:1700 },
      ], () => rpCompleteMission(25));
    } else {
      RP.commentsExtra.push({ author: RP.loggedAs || 'anonymous', text, time:"à l'instant" });
      $('#rpBrowserBody').innerHTML = renderComments();
      rpWirePageHooks('/comments');
      rpAddIdbMsg(`Mets le payload exact : <code>&lt;script&gt;alert('XSS by IDB')&lt;/script&gt;</code>`, 'system');
    }
  },
};

function rpFakeAlert(text) {
  const overlay = document.createElement('div');
  overlay.className = 'rp-fake-alert';
  overlay.innerHTML = `
    <div class="rp-fake-alert-card">
      <div class="rp-fake-alert-head">⚠️ directGaming.test indique :</div>
      <div class="rp-fake-alert-body">${text}</div>
      <button class="rp-fake-alert-ok">OK</button>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('.rp-fake-alert-ok').onclick = () => overlay.remove();
}

/* ============== MISSIONS REGISTRY ============== */

const MISSIONS = [M1, M2, M3, M4, M5, M6, M7, M8];

/* ============== INIT ============== */

function initRedPillMission1() {
  if (RP._wired) { rpStartMission(1); return; }
  RP._wired = true;

  $('#rpInspectBtn').onclick = () => rpToggleDevtools();
  $('#rpDevClose').onclick = () => rpToggleDevtools(false);
  $$('.rp-dev-tab').forEach(tab => tab.onclick = () => rpSwitchTab(tab.dataset.tab));
  $('#rpUrlGo').onclick = (e) => { e.preventDefault(); rpNavigate($('#rpUrlBar').value); };
  $('#rpUrlBar').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); rpNavigate($('#rpUrlBar').value); }
  });

  // Primer : bouton + ESC
  $('#rpPrimerBtn').onclick = () => rpOpenPrimer();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#rpPrimerModal').classList.contains('hidden')) {
      $('#rpPrimerClose').click();
    }
  });

  // Warm-up dactylo (lexique offensif) avant la 1ère mission
  if (window.TypingGame && !RP.typingDone) {
    RP.typingDone = true;
    TypingGame.start({
      words: window.WORD_BANK_RED,
      accent: '#ff5560',
      title: 'Échauffement — Agent offensif',
      subtitle: 'Lexique du pentester',
      onComplete: (stats) => { addScore(stats.bonus); rpStartMission(1); },
    });
  } else {
    rpStartMission(1);
  }
}
