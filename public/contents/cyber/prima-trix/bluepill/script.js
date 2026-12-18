/* ============== BLUE PILL — Patch directGaming.test ============== */
/* 8 patches progressifs. IDB est ton lead dev.
   Architecture identique à la Red Pill : BP_MISSIONS[] + bpStartMission/bpCompleteMission. */

const BP = {
  current: 0,
  step: 0,
  patched: [],
  primersShown: new Set(),
  _wired: false,
};

/* ============== PRIMERS — mini-cours côté défense ============== */

const BP_PRIMERS = {
  1: {
    title: "HTML public : comprendre + éviter les fuites",
    body: `
      <h4>📚 Le concept</h4>
      <p>Le HTML c'est le <strong>squelette</strong> d'une page web — il dit où vont les titres, les boutons, les images. Le CSS = la peau et les vêtements (couleurs, mise en page). Le JavaScript = le cerveau (ce qui bouge, réagit).</p>
      <div class="bp-primer-analogy">
        <p><strong>Truc à savoir :</strong> tout ce HTML est <strong>PUBLIC</strong>. N'importe qui peut le voir avec <code>F12</code> ou clic droit → <em>Inspecter</em>. Donc tout ce qui est dedans est lisible — y compris les commentaires de dev oubliés.</p>
      </div>
      <h4>🛠️ Côté dev — comment éviter les fuites</h4>
      <p>Patcher à la main = inutile, ça reviendra. La seule solution durable c'est d'<strong>automatiser</strong> :</p>
      <ul>
        <li><strong>Build de production</strong> qui supprime tous les commentaires (<code>html-minifier</code>, webpack…)</li>
        <li><strong>Linter</strong> qui interdit les <code>// TODO</code> et <code>console.log</code> en prod</li>
        <li><strong>Pre-commit hook</strong> qui scanne les commits avant push</li>
      </ul>
      <p>Bref : la sécurité doit être <strong>par défaut</strong>, pas dépendante de la mémoire d'un dev.</p>
    `,
  },
  2: {
    title: "robots.txt : comprendre + protéger",
    body: `
      <h4>📚 Le concept</h4>
      <p>Quand Google (ou un autre moteur de recherche) visite un site, il commence par regarder un fichier spécial : <code>/robots.txt</code>. Ce fichier dit aux robots : <em>« ne va pas là »</em>.</p>
      <div class="bp-primer-analogy">
        <p>⚠️ <strong>Mais le robots.txt est PUBLIC.</strong> N'importe qui peut le lire en tapant <code>/robots.txt</code> à la fin d'une URL. Si on y liste les chemins « cachés » (admin, backups, dev), on donne en réalité une <strong>carte au trésor</strong> aux attaquants.</p>
      </div>
      <h4>🛠️ Côté dev — protéger pour de vrai</h4>
      <ul>
        <li>Tout chemin sensible doit être <strong>protégé par auth</strong> (<code>requireAuth</code> middleware)</li>
        <li>Le <code>robots.txt</code> ne sert qu'à orienter Google, <strong>pas</strong> à sécuriser</li>
        <li>Si une URL ne doit pas exister, on la <strong>supprime</strong> du serveur, on ne la « cache » pas</li>
      </ul>
      <p><strong>Règle d'or :</strong> imagine qu'un attaquant connaît <em>tout</em> sur ton infra. Si ça reste sécurisé, c'est bon. Sinon tu te reposais sur l'obscurité.</p>
    `,
  },
  3: {
    title: "Login : comprendre + messages d'erreur",
    body: `
      <h4>📚 Le concept</h4>
      <p>Quand un user se connecte, son navigateur envoie identifiant + mot de passe au serveur. Le serveur vérifie :</p>
      <ul>
        <li>1️⃣ L'identifiant existe-t-il ?</li>
        <li>2️⃣ Le mot de passe correspond-il ?</li>
      </ul>
      <p><strong>Le piège :</strong> si le serveur dit <em>« Utilisateur introuvable »</em> dans un cas et <em>« Mot de passe incorrect »</em> dans l'autre, un attaquant peut <strong>deviner quels comptes existent</strong> sur le site (énumération). Une fois qu'il sait que <code>admin</code> existe, il concentre ses attaques dessus.</p>
      <h4>🛠️ Côté dev — un seul message</h4>
      <p>Toujours renvoyer le même message générique, qu'importe quelle vérif a échoué :</p>
      <p><code>res.status(401).send("Identifiants incorrects")</code></p>
      <p>Et idem pour signup et reset password : <em>« Si ce compte existe, un email a été envoyé. »</em></p>
    `,
  },
  4: {
    title: "Mots de passe : comprendre + hashing",
    body: `
      <h4>📚 Le concept</h4>
      <p>Un mot de passe stocké <strong>en clair</strong> dans la base de données = catastrophe. Si la DB leak (et ça arrive régulièrement), tous les mdp partent en clair chez l'attaquant.</p>
      <p>La solution : un <strong>hash</strong>. Une fonction one-way qui transforme <code>azerty123</code> en <code>$2b$12$N3K…fLm</code>. Impossible de revenir en arrière. À la connexion, on rehashe l'input et on compare.</p>
      <h4>⚠️ Pas n'importe quel hash</h4>
      <ul>
        <li>❌ <strong>md5, sha1, sha256</strong> — trop rapides → brute-force facile sur GPU (1 milliard de tests/seconde)</li>
        <li>✅ <strong>bcrypt, argon2, scrypt</strong> — lents <em>par design</em>, avec <em>salt</em> automatique</li>
      </ul>
      <h4>🛠️ Côté dev</h4>
      <p>En Node.js : <code>const hash = await bcrypt.hash(pwd, 12)</code>. Le <code>12</code> c'est le coût (plus c'est haut, plus c'est lent à cracker).</p>
    `,
  },
  5: {
    title: "Cookies : comprendre + sessions JWT",
    body: `
      <h4>📚 Le concept</h4>
      <p>Un <strong>cookie</strong> est un petit fichier que le site enregistre dans le navigateur du user. Ça permet de le reconnaître d'une page à l'autre.</p>
      <p>Exemples : <code>session=abc123…</code>, <code>role=user</code>, <code>panier=3articles</code></p>
      <div class="bp-primer-analogy">
        <p>🧨 <strong>Le piège :</strong> ces cookies sont stockés <strong>côté client</strong>. Le user peut les voir et les <strong>modifier</strong> (F12 → onglet Application). Si on stocke <code>role=user</code> et qu'on s'y fie côté serveur, le user peut le passer à <code>role=admin</code> et devenir admin gratuitement.</p>
      </div>
      <h4>🛠️ Côté dev — JWT signé</h4>
      <p>On donne au client un <strong>JWT</strong> (JSON Web Token) — un cookie <strong>signé cryptographiquement</strong> par le serveur. Si le client modifie le contenu, la signature ne correspond plus → rejeté.</p>
      <p><code>const token = jwt.sign({ userId: 99, role: 'user' }, SECRET);</code></p>
      <h4>🔒 Flags importants</h4>
      <ul>
        <li><code>httpOnly: true</code> → JS ne peut pas lire le cookie (anti-XSS)</li>
        <li><code>secure: true</code> → envoyé uniquement en HTTPS</li>
        <li><code>sameSite: 'Strict'</code> → pas envoyé en cross-site (anti-CSRF)</li>
      </ul>
    `,
  },
  6: {
    title: "Contrôle d'accès : comprendre + IDOR",
    body: `
      <h4>📚 Le concept</h4>
      <p>Quand tu visites <code>/profile?id=99</code>, l'URL contient un <strong>paramètre</strong>. Le serveur lit le paramètre et te renvoie le profil n°99.</p>
      <p><strong>La faille IDOR</strong> (<em>Insecure Direct Object Reference</em>) : si le serveur ne vérifie pas que l'utilisateur a <strong>le droit</strong> d'accéder à ce profil, il suffit de changer <code>id=99</code> en <code>id=1</code> pour voir le profil d'un autre. Ça donne accès à des données sensibles : email, CB, factures, conversations privées…</p>
      <h4>🛠️ Côté dev — vérifier le droit</h4>
      <p>À chaque requête sur une ressource personnelle, demander : <em>« cet utilisateur a-t-il le droit ? »</em>. Codes HTTP utiles :</p>
      <ul>
        <li><code>200 OK</code> — accès accordé</li>
        <li><code>401 Unauthorized</code> — pas connecté</li>
        <li><strong><code>403 Forbidden</code></strong> — connecté, mais pas le droit ✅</li>
        <li><code>404 Not Found</code> — pas trouvé</li>
      </ul>
      <p>Préférer aussi des <strong>UUID aléatoires</strong> aux IDs incrémentaux pour qu'on ne puisse pas les deviner.</p>
    `,
  },
  7: {
    title: "SQL : comprendre + requêtes préparées",
    body: `
      <h4>📚 Le concept</h4>
      <p>Les sites stockent leurs données dans une <strong>base de données</strong>. Pour les interroger, on utilise un langage : le <strong>SQL</strong>. Une requête de login classique :</p>
      <p><code>SELECT * FROM users<br/>WHERE name='alice' AND pwd='abc123'</code></p>
      <p><strong>Le piège :</strong> si un dev <em>colle</em> directement ce que l'user tape dans la requête (concaténation), un attaquant peut <strong>injecter du SQL</strong> pour casser la logique. Exemple en mettant <code>' OR '1'='1</code> comme mdp :</p>
      <p><code>… AND pwd='' OR '1'='1'</code> → toujours vrai → bypass d'auth.</p>
      <h4>🛠️ Côté dev — prepared statements</h4>
      <p>Au lieu de concaténer, on utilise des <strong>placeholders</strong> (<code>?</code> ou <code>$1</code>) et on passe les valeurs séparément :</p>
      <p><code>db.execute("SELECT * FROM users WHERE name=? AND pwd=?", [name, pwd])</code></p>
      <p>La base traite les valeurs comme <strong>des données</strong>, jamais comme du SQL. Plus aucune injection possible. Les ORM modernes (Prisma, Sequelize) le font automatiquement.</p>
    `,
  },
  8: {
    title: "JavaScript & XSS : comprendre + échappement",
    body: `
      <h4>📚 Le concept</h4>
      <p>Le <strong>JavaScript (JS)</strong> rend les pages web <strong>interactives</strong> — il s'exécute <strong>dans le navigateur</strong> de chaque visiteur.</p>
      <p><strong>Le XSS</strong> (Cross-Site Scripting) c'est quand un attaquant arrive à <strong>injecter son propre JS</strong> dans la page d'un site. Et ce JS s'exécute chez <strong>tous les visiteurs</strong>. Comment ? En postant un commentaire qui contient <code>&lt;script&gt;alert('XSS')&lt;/script&gt;</code>. Si le site affiche le commentaire tel quel, le JS s'exécute. Le JS injecté peut voler les cookies (= sessions = comptes), rediriger les users, modifier la page…</p>
      <h4>🛠️ Côté dev — échapper</h4>
      <p>Avant d'afficher du contenu utilisateur, on remplace les caractères dangereux :</p>
      <ul>
        <li><code>&lt;</code> → <code>&amp;lt;</code></li>
        <li><code>&gt;</code> → <code>&amp;gt;</code></li>
        <li><code>"</code> → <code>&amp;quot;</code></li>
      </ul>
      <p>Du coup le navigateur l'affiche comme du <strong>texte</strong>, pas comme du HTML actif.</p>
      <h4>💡 En pratique</h4>
      <ul>
        <li><strong>Frameworks modernes</strong> (React, Vue, Angular) le font automatiquement</li>
        <li><strong>Content Security Policy (CSP)</strong> en header HTTP pour bloquer tout JS inline</li>
        <li>Cookie <code>HttpOnly</code> → JS ne peut pas voler les sessions</li>
      </ul>
    `,
  },
};

/* ============== UTILS ============== */

function bpAddIdbMsg(html, type) {
  const el = document.createElement('div');
  el.className = 'bp-idb-msg' + (type ? ' ' + type : '');
  el.innerHTML = html;
  const cont = $('#bpIdbMsgs');
  cont.appendChild(el);
  cont.scrollTop = cont.scrollHeight;
  return el;
}

async function bpPlaySequence(seq, onAfter) {
  for (const msg of seq) {
    $('#bpIdbTyping').classList.remove('hidden');
    await wait(msg.delay || 800);
    $('#bpIdbTyping').classList.add('hidden');
    bpAddIdbMsg(msg.html, msg.type);
    if (msg.objective) bpSetObjective(msg.objective);
    await wait(220);
  }
  if (onAfter) onAfter();
}

function bpSetObjective(text, success = false) {
  $('#bpObjective').textContent = text;
  $('#bpObjective').closest('.bp-objective').classList.toggle('success', success);
}

function bpOpenPrimer(onClose) {
  const p = BP_PRIMERS[BP.current];
  if (!p) { if (onClose) onClose(); return; }
  $('#bpPrimerTitle').textContent = p.title;
  $('#bpPrimerBody').innerHTML = p.body;
  $('#bpPrimerModal').classList.remove('hidden');
  const close = () => {
    $('#bpPrimerModal').classList.add('hidden');
    $('#bpPrimerClose').onclick = null;
    $('#bpPrimerOk').onclick = null;
    if (onClose) onClose();
  };
  $('#bpPrimerClose').onclick = close;
  $('#bpPrimerOk').onclick = close;
}

/* ============== IDE renderers ============== */

function bpRenderTabs(files, activeIdx = 0) {
  $('#bpIdeTabs').innerHTML = files.map((f, i) => `
    <button class="bp-ide-tab ${i === activeIdx ? 'active' : ''}">
      <span class="bp-tab-icon">${f.icon || '📄'}</span>${f.file}
    </button>`).join('');
}

function bpRenderEditor(lines) {
  const ed = $('#bpIdeEditor');
  ed.innerHTML = '';
  lines.forEach((line, i) => {
    const div = document.createElement('div');
    div.className = 'bp-ide-line';
    if (line.bad) div.classList.add('bad');
    if (line.fixed) div.classList.add('fixed');
    const num = String(i + 1).padStart(2, ' ');
    div.innerHTML = `<span class="bp-ide-num">${num}</span><span>${line.html || ''}</span>`;
    ed.appendChild(div);
  });
}

function bpRenderQcm({ prompt, choices, onPick }) {
  const actions = $('#bpIdeActions');
  actions.innerHTML = `<p class="bp-action-prompt">${prompt}</p><div class="bp-qcm-list"></div>`;
  const list = actions.querySelector('.bp-qcm-list');
  choices.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.className = 'bp-qcm-btn';
    btn.textContent = c.text;
    btn.onclick = () => {
      btn.classList.add(c.correct ? 'correct' : 'wrong');
      [...list.children].forEach(b => b.disabled = true);
      onPick(c, idx);
    };
    list.appendChild(btn);
  });
}

function bpRenderFill({ prompt, hints, answer, onSubmit }) {
  const actions = $('#bpIdeActions');
  const accept = Array.isArray(answer) ? answer : [answer];
  actions.innerHTML = `
    <p class="bp-action-prompt">${prompt}</p>
    <form class="bp-fill-form" id="bpFillForm">
      <div class="bp-fill-input-row">
        <input type="text" class="bp-fill-input" id="bpFillInput" placeholder="tape ta réponse…" autocomplete="off" spellcheck="false" />
        <button type="submit" class="bp-fill-submit">▶ Run tests</button>
      </div>
      <div class="bp-fill-hints">
        ${(hints || []).map(h => `<button type="button" class="bp-fill-hint" data-hint="${h}">${h}</button>`).join('')}
      </div>
    </form>
  `;
  const input = $('#bpFillInput');
  input.focus();
  actions.querySelectorAll('.bp-fill-hint').forEach(h => h.onclick = () => { input.value = h.dataset.hint; input.focus(); });
  $('#bpFillForm').onsubmit = (e) => {
    e.preventDefault();
    const v = input.value.trim().toLowerCase();
    const ok = accept.some(a => a.toLowerCase() === v);
    onSubmit(CYBER.escapeText(v), ok);
  };
}

function bpRenderTests(tests) {
  const body = $('#bpTestsBody');
  body.innerHTML = tests.map(t => `
    <div class="bp-test-item ${t.status}">
      <span class="bp-test-icon">${t.status === 'pass' ? '✓' : '✗'}</span>
      <span>${t.name}</span>
    </div>
  `).join('');
}

function bpRenderReport(m) {
  const sevClass = (m.finding.sev || '').toLowerCase().replace('é', 'e');
  $('#bpReportEntry').innerHTML = `
    <div class="bp-report-vuln">#${m.num} — ${m.finding.vuln}<span class="bp-report-sev bp-report-sev-${sevClass}">${m.finding.sev}</span></div>
    <div class="bp-report-detail">${m.finding.detail}</div>
    <div class="bp-report-file">${m.finding.file}</div>
  `;
  $('#bpReportStatus').textContent = 'à patcher';
  $('#bpReportStatus').classList.remove('fixed');
}

function bpMarkPatched() {
  $('#bpReportStatus').textContent = 'patché ✓';
  $('#bpReportStatus').classList.add('fixed');
}

/* ============== MISSION LIFECYCLE ============== */

function bpStartMission(n) {
  setSceneIndex(n, BP_MISSIONS.length, 'Patch');
  BP.current = n;
  BP.step = 0;
  $('#bpMissionNum').textContent = n;
  $('#bpMissionTitle').textContent = BP_MISSIONS[n - 1].title;
  $('#bpIdbMsgs').innerHTML = '';
  bpSetObjective('Lis le mini-cours, puis suis IDB.', false);
  bpRenderReport(BP_MISSIONS[n - 1]);
  const launch = () => { if (BP_MISSIONS[n - 1].setup) BP_MISSIONS[n - 1].setup(); };
  if (!BP.primersShown.has(n)) {
    BP.primersShown.add(n);
    bpOpenPrimer(launch);
  } else {
    launch();
  }
}

function bpCompleteMission(reward = 15) {
  const m = BP_MISSIONS[BP.current - 1];
  if (!BP.patched.find(p => p.num === m.num)) {
    BP.patched.push({ num: m.num, title: m.title });
  }
  addScore(reward);
  bpMarkPatched();
  bpSetObjective(`Patch ${BP.current}/8 mergé.`, true);

  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'bp-next-wrap';
    const btn = document.createElement('button');
    btn.className = 'bp-next-btn';
    if (BP.current < 8) {
      btn.textContent = `Patch ${BP.current + 1} ➜`;
      btn.onclick = () => bpStartMission(BP.current + 1);
    } else {
      btn.textContent = '🚀 Ship it';
      btn.onclick = () => bpShowFinalReport();
    }
    wrap.appendChild(btn);
    $('#bpIdbMsgs').appendChild(wrap);
    $('#bpIdbMsgs').scrollTop = $('#bpIdbMsgs').scrollHeight;
  }, 500);
}

function bpShowFinalReport() {
  $('#bpIdeTabs').innerHTML = `<button class="bp-ide-tab active"><span class="bp-tab-icon">🚀</span>release-notes.md</button>`;
  $('#bpIdeEditor').innerHTML = `
    <div class="bp-shipped-card">
      <div class="bp-shipped-seal">🛡️</div>
      <h2>directGaming.test — sécurisé</h2>
      <p class="bp-shipped-sub">8 vulnérabilités patchées · prêt pour la mise en production</p>
      <div class="bp-shipped-stats">
        <div class="bp-shipped-stat"><span>${BP.patched.length}</span><small>Patchs</small></div>
        <div class="bp-shipped-stat"><span>0</span><small>Vulns critiques</small></div>
        <div class="bp-shipped-stat"><span>✓</span><small>Tests</small></div>
      </div>
    </div>
  `;
  $('#bpIdeActions').innerHTML = '';
  bpRenderTests([{ name: 'Suite complète', status: 'pass' }]);
  bpAddIdbMsg("Excellent boulot. Le site est <strong>prêt pour la prod</strong>. Les 8 patches sécurité sont mergés et les bonnes pratiques en place. ☑️", 'success');
  bpAddIdbMsg("Tu peux retourner au choix pour rejouer la Red Pill ou revenir à l'accueil.", 'system');
}

/* ============== HELPERS DE CODE ============== */

const T = {
  kw:    s => `<span class="bp-tok-kw">${s}</span>`,
  str:   s => `<span class="bp-tok-str">${s}</span>`,
  num:   s => `<span class="bp-tok-num">${s}</span>`,
  fn:    s => `<span class="bp-tok-fn">${s}</span>`,
  cmt:   s => `<span class="bp-tok-cmt">${s}</span>`,
  tag:   s => `<span class="bp-tok-tag">${s}</span>`,
  attr:  s => `<span class="bp-tok-attr">${s}</span>`,
  blank: s => `<span class="bp-tok-blank">${s}</span>`,
};

/* ============== MISSION 1 — HTML public ============== */

const BM1 = {
  num: 1,
  title: 'Patcher la fuite HTML',
  finding: { vuln:'Information Disclosure', sev:'Faible', detail:'Commentaire <!-- /admin-old --> exposé dans la page publique.', file:'views/home.html' },
  setup() {
    bpRenderTabs([{ file:'views/home.html', icon:'📄' }]);
    bpRenderEditor([
      { html: `${T.tag('&lt;!DOCTYPE html&gt;')}` },
      { html: `${T.tag('&lt;html')} ${T.attr('lang')}=${T.str('"fr"')}${T.tag('&gt;')}` },
      { html: `  ${T.tag('&lt;head&gt;')}` },
      { html: `    ${T.tag('&lt;title&gt;')}directGaming${T.tag('&lt;/title&gt;')}` },
      { html: `  ${T.tag('&lt;/head&gt;')}` },
      { html: `  ${T.tag('&lt;body&gt;')}` },
      { html: `    ${T.tag('&lt;header&gt;')}directGaming.test${T.tag('&lt;/header&gt;')}` },
      { html: `    ${T.cmt('&lt;!-- TODO: remove /admin-old before launch — dev123 --&gt;')}`, bad:true },
      { html: `    ${T.tag('&lt;main&gt;')}…${T.tag('&lt;/main&gt;')}` },
      { html: `  ${T.tag('&lt;/body&gt;')}` },
      { html: `${T.tag('&lt;/html&gt;')}` },
    ]);
    bpRenderTests([
      { name: 'Aucun commentaire dev en prod', status:'fail' },
      { name: 'Build minifie le HTML', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Salut, agent.</strong> Tu viens d'arriver chez <code>directGaming.test</code> comme <strong>dev sécu</strong>.`, delay:700 },
      { html:`Je suis <strong>IDB</strong>, ton lead. Avant la mise en prod, le boss veut qu'on passe une <strong>checklist sécu de 8 patches</strong>. Bonnes pratiques classiques mais critiques.`, delay:1300 },
      { html:`<strong>Patch 1 — Fuite HTML.</strong>`, delay:900 },
      { html:`On laisse traîner un commentaire <code>&lt;!-- /admin-old --&gt;</code> dans la home page — un classique. Avant prod, faut éviter ce genre d'oubli.`, delay:1200 },
      { html:`Quelle est la <strong>meilleure approche</strong> ?`, delay:900, objective:"Choisis la meilleure stratégie." },
    ], () => {
      bpRenderQcm({
        prompt: "Comment empêcher ce genre d'oubli à long terme ?",
        choices: [
          { text: "Demander à l'équipe de bien relire avant chaque release", correct:false, hint:"Risqué — ça dépend de l'attention humaine. Un jour ou l'autre, ça passera. La sécu doit être <strong>automatique</strong>." },
          { text: "Ajouter une étape au pipeline de build qui nettoie le HTML avant prod", correct:true, hint:"Exact ✅ La règle se maintient toute seule, indépendamment des oublis." },
          { text: "Renommer les chemins sensibles pour qu'ils soient moins parlants", correct:false, hint:"Cacher ≠ sécuriser. Le commentaire reste, et on déplace juste le problème." },
        ],
        onPick: (c) => {
          if (c.correct) {
            bpRenderEditor([
              { html: `${T.tag('&lt;!DOCTYPE html&gt;')}` },
              { html: `${T.tag('&lt;html')} ${T.attr('lang')}=${T.str('"fr"')}${T.tag('&gt;')}` },
              { html: `  ${T.tag('&lt;head&gt;')}` },
              { html: `    ${T.tag('&lt;title&gt;')}directGaming${T.tag('&lt;/title&gt;')}` },
              { html: `  ${T.tag('&lt;/head&gt;')}` },
              { html: `  ${T.tag('&lt;body&gt;')}` },
              { html: `    ${T.tag('&lt;header&gt;')}directGaming.test${T.tag('&lt;/header&gt;')}` },
              { html: `    ${T.cmt('// build: html-minifier --remove-comments ✓')}`, fixed:true },
              { html: `    ${T.tag('&lt;main&gt;')}…${T.tag('&lt;/main&gt;')}` },
              { html: `  ${T.tag('&lt;/body&gt;')}` },
              { html: `${T.tag('&lt;/html&gt;')}` },
            ]);
            bpRenderTests([
              { name: 'Aucun commentaire dev en prod', status:'pass' },
              { name: 'Build minifie le HTML', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Bingo.</strong> ✅ Maintenant le build prod retire <em>tous</em> les commentaires automatiquement. Plus aucun risque d'oubli humain.`, type:'success', delay:900 },
            ], () => bpCompleteMission(15));
          } else {
            bpAddIdbMsg(c.hint, 'system');
            toast('Pas la bonne stratégie.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 2 — robots.txt ============== */

const BM2 = {
  num: 2,
  title: 'Sécuriser au lieu de cacher',
  finding: { vuln:'Sensitive Path Disclosure', sev:'Moyen', detail:'/admin-old, /api/v1/users, /backup-2024-12.zip listés dans robots.txt.', file:'public/robots.txt' },
  setup() {
    bpRenderTabs([{ file:'public/robots.txt', icon:'🤖' }]);
    bpRenderEditor([
      { html: `User-agent: *` },
      { html: `Disallow: /admin-old`, bad:true },
      { html: `Disallow: /api/v1/users`, bad:true },
      { html: `Disallow: /backup-2024-12.zip`, bad:true },
      { html: `Disallow: /staging`, bad:true },
    ]);
    bpRenderTests([
      { name: 'robots.txt ne révèle aucun chemin sensible', status:'fail' },
      { name: 'Toutes les routes admin nécessitent une auth', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 2 — Le robots.txt.</strong>`, delay:700 },
      { html:`Notre <code>robots.txt</code> liste tous nos chemins sensibles. C'est public, donc une vraie carte au trésor pour un attaquant. Il faut <strong>arrêter de "cacher"</strong>.`, delay:1200 },
      { html:`Quelle approche choisir ?`, delay:800, objective:"Choisis comment vraiment sécuriser ces paths." },
    ], () => {
      bpRenderQcm({
        prompt: "Comment empêcher l'accès à ces chemins sensibles ?",
        choices: [
          { text:"Retirer ces lignes du robots.txt pour qu'on les voie plus", correct:false, hint:"Et le prochain endpoint sensible qu'un dev ajoute ? On déplace le problème — les paths existent toujours." },
          { text:"Ajouter une vérification d'authentification devant chaque route sensible", correct:true, hint:"✅ Exact. La sécu ne dépend plus de la discrétion du robots.txt." },
          { text:"Bloquer Google et les autres crawlers depuis le firewall", correct:false, hint:"Ça empêche l'indexation mais pas l'accès direct. Un humain qui tape l'URL, lui, passe." },
        ],
        onPick: (c) => {
          if (c.correct) {
            bpRenderEditor([
              { html: `User-agent: *` },
              { html: `Disallow:`, fixed:true },
              { html: `${T.cmt('# Aucun chemin sensible listé.')}`, fixed:true },
              { html: `${T.cmt('# Tous les paths admin sont protégés par requireAuth().')}`, fixed:true },
            ]);
            bpRenderTests([
              { name: 'robots.txt ne révèle aucun chemin sensible', status:'pass' },
              { name: 'Toutes les routes admin nécessitent une auth', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Bingo.</strong> ✅ Plus de fuite, et toutes les routes sensibles sont derrière un middleware d'auth.`, type:'success', delay:900 },
            ], () => bpCompleteMission(15));
          } else {
            bpAddIdbMsg(c.hint, 'system');
            toast('Pas la bonne stratégie.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 3 — Login messages ============== */

const BM3 = {
  num: 3,
  title: 'Unifier les messages d\'erreur',
  finding: { vuln:'Username Enumeration', sev:'Moyen', detail:'Distinction "user not found" vs "wrong password" permet l\'énumération.', file:'controllers/auth.js' },
  setup() {
    bpRenderTabs([{ file:'controllers/auth.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, ${T.kw('async')} (req, res) =&gt; {` },
      { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
      { html: `  ${T.kw('const')} user = ${T.kw('await')} db.users.${T.fn('findOne')}({ name });` },
      { html: `  ${T.kw('if')} (!user) {` },
      { html: `    ${T.kw('return')} res.${T.fn('send')}(${T.str('"Utilisateur introuvable"')});`, bad:true },
      { html: `  }` },
      { html: `  ${T.kw('if')} (user.pwd !== pwd) {` },
      { html: `    ${T.kw('return')} res.${T.fn('send')}(${T.str('"Mot de passe incorrect"')});`, bad:true },
      { html: `  }` },
      { html: `  ${T.cmt('// login OK')}` },
      { html: `});` },
    ]);
    bpRenderTests([
      { name: 'Pas d\'énumération via le login', status:'fail' },
      { name: 'Réponses 401 cohérentes', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 3 — Messages d'erreur.</strong>`, delay:700 },
      { html:`Le login distingue "utilisateur introuvable" vs "mot de passe incorrect" — un attaquant peut donc énumérer les comptes existants. Quel est le bon réflexe ?`, delay:1300, objective:"Choisis le bon message d'erreur." },
    ], () => {
      bpRenderQcm({
        prompt: "Comment éviter que l'attaquant devine quels comptes existent ?",
        choices: [
          { text:"Garder les messages détaillés pour aider les vrais users perdus", correct:false, hint:"Pratique pour eux, mais ça donne aussi l'info à l'attaquant. La vraie aide c'est de proposer un lien <em>« mot de passe oublié »</em>." },
          { text:"Renvoyer le même message dans les deux cas, sans préciser ce qui a échoué", correct:true, hint:"✅ Exact. L'attaquant n'a aucune info sur l'existence du compte." },
          { text:"Bloquer l'IP de l'utilisateur dès la première erreur", correct:false, hint:"Trop strict (vrais users bloqués pour une faute de frappe). Et un attaquant tourne via plein d'IPs (botnet)." },
        ],
        onPick: (c) => {
          if (c.correct) {
            bpRenderEditor([
              { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, ${T.kw('async')} (req, res) =&gt; {` },
              { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
              { html: `  ${T.kw('const')} user = ${T.kw('await')} db.users.${T.fn('findOne')}({ name });` },
              { html: `  ${T.kw('const')} ok = user &amp;&amp; ${T.kw('await')} bcrypt.${T.fn('compare')}(pwd, user.pwdHash);` },
              { html: `  ${T.kw('if')} (!ok) {` },
              { html: `    ${T.kw('return')} res.${T.fn('status')}(${T.num('401')}).${T.fn('send')}(${T.str('"Identifiants incorrects"')});`, fixed:true },
              { html: `  }` },
              { html: `  ${T.cmt('// login OK')}` },
              { html: `});` },
            ]);
            bpRenderTests([
              { name: 'Pas d\'énumération via le login', status:'pass' },
              { name: 'Réponses 401 cohérentes', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Bingo.</strong> ✅ Un seul message, peu importe ce qui échoue. L'énumération devient impossible.`, type:'success', delay:900 },
            ], () => bpCompleteMission(15));
          } else {
            bpAddIdbMsg(c.hint, 'system');
            toast('Pas la bonne stratégie.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 4 — bcrypt (Fill) ============== */

const BM4 = {
  num: 4,
  title: 'Hasher les mots de passe',
  finding: { vuln:'Plaintext Password Storage', sev:'Critique', detail:'Mots de passe stockés en clair (combinable avec leak DB).', file:'controllers/auth.js' },
  setup() {
    bpRenderTabs([{ file:'controllers/auth.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/signup'")}, ${T.kw('async')} (req, res) =&gt; {` },
      { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
      { html: `  ${T.kw('await')} db.users.${T.fn('insert')}({ name, pwd });`, bad:true },
      { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
      { html: `});` },
    ]);
    bpRenderTests([
      { name: 'Mots de passe non stockés en clair', status:'fail' },
      { name: 'Hash résiste au brute-force', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 4 — Hasher les mots de passe.</strong>`, delay:700 },
      { html:`On stocke <code>pwd</code> en clair. Si la DB leak → tous les mdp partent.`, delay:1100 },
      { html:`On va remplacer ça par un hash. Voici la version corrigée — il manque juste le nom de la lib :`, delay:1000 },
    ], () => {
      bpRenderEditor([
        { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/signup'")}, ${T.kw('async')} (req, res) =&gt; {` },
        { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
        { html: `  ${T.kw('const')} hash = ${T.kw('await')} ${T.blank('____')}.${T.fn('hash')}(pwd, ${T.num('12')});` },
        { html: `  ${T.kw('await')} db.users.${T.fn('insert')}({ name, pwdHash: hash });` },
        { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
        { html: `});` },
      ]);
      bpRenderFill({
        prompt: "Quelle lib de hashage choisir pour stocker les mots de passe ?",
        hints: ['md5', 'sha256', 'bcrypt', 'argon2'],
        answer: ['bcrypt', 'argon2'],
        onSubmit: (val, ok) => {
          if (ok) {
            bpRenderEditor([
              { html: `${T.kw('const')} bcrypt = ${T.fn('require')}(${T.str("'bcrypt'")});`, fixed:true },
              { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/signup'")}, ${T.kw('async')} (req, res) =&gt; {` },
              { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
              { html: `  ${T.kw('const')} hash = ${T.kw('await')} ${T.fn('bcrypt')}.${T.fn('hash')}(pwd, ${T.num('12')});`, fixed:true },
              { html: `  ${T.kw('await')} db.users.${T.fn('insert')}({ name, pwdHash: hash });` },
              { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
              { html: `});` },
            ]);
            bpRenderTests([
              { name: 'Mots de passe non stockés en clair', status:'pass' },
              { name: 'Hash résiste au brute-force', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Excellent.</strong> ✅ <code>bcrypt</code> hash le mdp avec un coût de 12 (lent à brute-forcer) et un salt automatique unique par utilisateur.`, type:'success', delay:1000 },
            ], () => bpCompleteMission(20));
          } else {
            const tip = (val === 'md5' || val === 'sha256' || val === 'sha1')
              ? `Pas <code>${val}</code> — c'est trop rapide. Un attaquant peut tester 1 milliard de hash par seconde sur un GPU.`
              : `Pas tout à fait. Pense à une lib <strong>spécifique aux mdp</strong>, conçue pour être lente.`;
            bpAddIdbMsg(tip, 'system');
            toast('Réponse incorrecte.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 5 — JWT (Fill) ============== */

const BM5 = {
  num: 5,
  title: 'Sessions signées',
  finding: { vuln:'Insecure Trust on Client', sev:'Critique', detail:'Le rôle utilisateur dans le cookie est modifiable côté client.', file:'controllers/session.js' },
  setup() {
    bpRenderTabs([{ file:'controllers/session.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, (req, res) =&gt; {` },
      { html: `  ${T.cmt('// ...auth check...')}` },
      { html: `  res.${T.fn('cookie')}(${T.str("'role'")}, user.role);`, bad:true },
      { html: `  res.${T.fn('cookie')}(${T.str("'user_id'")}, user.id);`, bad:true },
      { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
      { html: `});` },
    ]);
    bpRenderTests([
      { name: 'Cookies signés', status:'fail' },
      { name: 'Modification client = rejeté serveur', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 5 — Sessions sécurisées.</strong>`, delay:700 },
      { html:`On met <code>role=user</code> en cookie, modifiable par n'importe qui dans son navigateur. Il faut <strong>signer</strong> avec une lib dédiée.`, delay:1300 },
      { html:`Voici la version corrigée — il manque le nom de la lib :`, delay:900 },
    ], () => {
      bpRenderEditor([
        { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, (req, res) =&gt; {` },
        { html: `  ${T.cmt('// ...auth check...')}` },
        { html: `  ${T.kw('const')} token = ${T.blank('____')}.${T.fn('sign')}({ id: user.id, role: user.role }, SECRET);` },
        { html: `  res.${T.fn('cookie')}(${T.str("'session'")}, token, { httpOnly: ${T.kw('true')}, secure: ${T.kw('true')} });` },
        { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
        { html: `});` },
      ]);
      bpRenderFill({
        prompt: "Quelle lib pour signer le token de session ?",
        hints: ['cookie', 'jwt', 'crypto', 'sha'],
        answer: ['jwt'],
        onSubmit: (val, ok) => {
          if (ok) {
            bpRenderEditor([
              { html: `${T.kw('const')} jwt = ${T.fn('require')}(${T.str("'jsonwebtoken'")});`, fixed:true },
              { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, (req, res) =&gt; {` },
              { html: `  ${T.cmt('// ...auth check...')}` },
              { html: `  ${T.kw('const')} token = ${T.fn('jwt')}.${T.fn('sign')}({ id: user.id, role: user.role }, SECRET);`, fixed:true },
              { html: `  res.${T.fn('cookie')}(${T.str("'session'")}, token, { httpOnly: ${T.kw('true')}, secure: ${T.kw('true')}, sameSite: ${T.str("'Strict'")} });`, fixed:true },
              { html: `  res.${T.fn('send')}({ ok: ${T.kw('true')} });` },
              { html: `});` },
            ]);
            bpRenderTests([
              { name: 'Cookies signés', status:'pass' },
              { name: 'Modification client = rejeté serveur', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Excellent.</strong> ✅ <code>jwt.sign()</code> produit un token signé. Si le client modifie son contenu → la signature ne match plus → serveur rejette.`, type:'success', delay:1000 },
              { html:`Avec les flags <code>httpOnly</code>, <code>secure</code>, <code>sameSite</code>, on bloque aussi XSS vol de cookie + CSRF.`, delay:1100 },
            ], () => bpCompleteMission(20));
          } else {
            bpAddIdbMsg(`Pas <code>${val}</code>. C'est une lib spécifique pour produire des tokens signés. Regarde les pistes en dessous du champ.`, 'system');
            toast('Réponse incorrecte.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 6 — IDOR (Fill) ============== */

const BM6 = {
  num: 6,
  title: 'Vérifier le droit d\'accès',
  finding: { vuln:'Broken Access Control (IDOR)', sev:'Critique', detail:'Profils accessibles par ID sans vérification de propriétaire.', file:'controllers/profile.js' },
  setup() {
    bpRenderTabs([{ file:'controllers/profile.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('app')}.${T.fn('get')}(${T.str("'/profile'")}, (req, res) =&gt; {` },
      { html: `  ${T.kw('const')} user = db.users.${T.fn('findById')}(req.query.id);`, bad:true },
      { html: `  res.${T.fn('send')}(user);`, bad:true },
      { html: `});` },
    ]);
    bpRenderTests([
      { name: 'Profil accessible uniquement à son propriétaire', status:'fail' },
      { name: 'Tentative d\'accès tiers → 403', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 6 — Contrôle d'accès.</strong>`, delay:700 },
      { html:`Sans check, n'importe quel utilisateur peut accéder au profil <code>id=1</code> alors qu'il est <code>id=99</code>. On va vérifier le droit avant de répondre.`, delay:1300 },
      { html:`Voici le code corrigé — il manque le code HTTP de "interdit" :`, delay:900 },
    ], () => {
      bpRenderEditor([
        { html: `${T.kw('app')}.${T.fn('get')}(${T.str("'/profile'")}, (req, res) =&gt; {` },
        { html: `  ${T.kw('const')} user = db.users.${T.fn('findById')}(req.query.id);` },
        { html: `  ${T.kw('if')} (user.id !== req.session.userId) {` },
        { html: `    ${T.kw('return')} res.${T.fn('status')}(${T.blank('___')}).${T.fn('send')}(${T.str("'Forbidden'")});` },
        { html: `  }` },
        { html: `  res.${T.fn('send')}(user);` },
        { html: `});` },
      ]);
      bpRenderFill({
        prompt: "Quel code HTTP pour « connecté mais pas autorisé » ?",
        hints: ['200', '401', '403', '404', '500'],
        answer: ['403'],
        onSubmit: (val, ok) => {
          if (ok) {
            bpRenderEditor([
              { html: `${T.kw('app')}.${T.fn('get')}(${T.str("'/profile'")}, (req, res) =&gt; {` },
              { html: `  ${T.kw('const')} user = db.users.${T.fn('findById')}(req.query.id);` },
              { html: `  ${T.kw('if')} (user.id !== req.session.userId) {`, fixed:true },
              { html: `    ${T.kw('return')} res.${T.fn('status')}(${T.num('403')}).${T.fn('send')}(${T.str("'Forbidden'")});`, fixed:true },
              { html: `  }`, fixed:true },
              { html: `  res.${T.fn('send')}(user);` },
              { html: `});` },
            ]);
            bpRenderTests([
              { name: 'Profil accessible uniquement à son propriétaire', status:'pass' },
              { name: 'Tentative d\'accès tiers → 403', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Excellent.</strong> ✅ <code>403 Forbidden</code> = "tu es authentifié mais tu n'as pas le droit". L'IDOR est patché.`, type:'success', delay:1000 },
            ], () => bpCompleteMission(20));
          } else {
            const tip = val === '401' ? `<code>401</code> c'est "pas connecté". Ici l'user EST connecté, mais il n'a pas le droit. → cherche un autre code.`
                       : val === '404' ? `<code>404</code> c'est "pas trouvé". Le profil EXISTE, on refuse juste l'accès. → autre code.`
                       : `Pas tout à fait. Le code "interdit" qu'on cherche est très connu — 3 chiffres commençant par 4.`;
            bpAddIdbMsg(tip, 'system');
            toast('Mauvais code HTTP.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 7 — SQLi (Fill) ============== */

const BM7 = {
  num: 7,
  title: 'Requêtes préparées',
  finding: { vuln:'SQL Injection', sev:'Critique', detail:"Concaténation SQL dans le login → bypass possible avec ' OR '1'='1.", file:'controllers/auth.js' },
  setup() {
    bpRenderTabs([{ file:'controllers/auth.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, ${T.kw('async')} (req, res) =&gt; {` },
      { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
      { html: `  ${T.kw('const')} q = \`${T.kw('SELECT')} * ${T.kw('FROM')} users ${T.kw('WHERE')} name='\${name}' ${T.kw('AND')} pwd='\${pwd}'\`;`, bad:true },
      { html: `  ${T.kw('const')} user = ${T.kw('await')} db.${T.fn('execute')}(q);`, bad:true },
      { html: `});` },
    ]);
    bpRenderTests([
      { name: 'Pas d\'injection SQL', status:'fail' },
      { name: "Bypass ' OR '1'='1 = échec", status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 7 — Injection SQL.</strong>`, delay:700 },
      { html:`On concatène le user input dans la requête SQL. Avec un payload du genre <code>' OR '1'='1</code>, n'importe qui peut bypass l'auth.`, delay:1200 },
      { html:`Solution : <strong>requêtes préparées</strong>. Voici la version corrigée, il manque le caractère placeholder :`, delay:1100 },
    ], () => {
      bpRenderEditor([
        { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, ${T.kw('async')} (req, res) =&gt; {` },
        { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
        { html: `  ${T.kw('const')} q = ${T.str('"SELECT * FROM users WHERE name=')}${T.blank('_')}${T.str(' AND pwd=')}${T.blank('_')}${T.str('"')};` },
        { html: `  ${T.kw('const')} user = ${T.kw('await')} db.${T.fn('execute')}(q, [name, pwd]);` },
        { html: `});` },
      ]);
      bpRenderFill({
        prompt: "Quel caractère placeholder pour les requêtes préparées (en MySQL/SQLite) ?",
        hints: ['?', '$', '%', ':'],
        answer: ['?'],
        onSubmit: (val, ok) => {
          if (ok) {
            bpRenderEditor([
              { html: `${T.kw('app')}.${T.fn('post')}(${T.str("'/login'")}, ${T.kw('async')} (req, res) =&gt; {` },
              { html: `  ${T.kw('const')} { name, pwd } = req.body;` },
              { html: `  ${T.kw('const')} q = ${T.str('"SELECT * FROM users WHERE name=? AND pwd=?"')};`, fixed:true },
              { html: `  ${T.kw('const')} user = ${T.kw('await')} db.${T.fn('execute')}(q, [name, pwd]);`, fixed:true },
              { html: `});` },
            ]);
            bpRenderTests([
              { name: 'Pas d\'injection SQL', status:'pass' },
              { name: "Bypass ' OR '1'='1 = échec", status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Excellent.</strong> ✅ Avec <code>?</code>, le SQL et les données sont séparés. La base traite <code>name</code> et <code>pwd</code> comme des <em>valeurs</em>, jamais comme du SQL.`, type:'success', delay:1100 },
            ], () => bpCompleteMission(25));
          } else {
            bpAddIdbMsg(`Pas <code>${val}</code>. En MySQL et SQLite, c'est un caractère très simple, qu'on utilise dans les questions.`, 'system');
            toast('Mauvais placeholder.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSION 8 — XSS (Fill) ============== */

const BM8 = {
  num: 8,
  title: 'Échapper les inputs (anti-XSS)',
  finding: { vuln:'Stored Cross-Site Scripting', sev:'Élevé', detail:'Commentaires affichés sans échappement → injection JS chez tous les visiteurs.', file:'views/comments.js' },
  setup() {
    bpRenderTabs([{ file:'views/comments.js', icon:'🟨' }]);
    bpRenderEditor([
      { html: `${T.kw('const')} html = comments.${T.fn('map')}(c =&gt;` },
      { html: `  \`${T.tag('&lt;div')} ${T.attr('class')}=${T.str('"comment"')}${T.tag('&gt;')}\${c.text}${T.tag('&lt;/div&gt;')}\``, bad:true },
      { html: `).${T.fn('join')}(${T.str("''")});` },
      { html: `list.innerHTML = html;` },
    ]);
    bpRenderTests([
      { name: 'Pas d\'exécution de JS dans les commentaires', status:'fail' },
      { name: '<script> dans un commentaire = texte affiché', status:'fail' },
    ]);
    bpPlaySequence([
      { html:`<strong>Patch 8 — Le dernier.</strong>`, delay:700 },
      { html:`Les commentaires sont insérés <em>tels quels</em> dans le HTML. Si quelqu'un poste <code>&lt;script&gt;alert('XSS')&lt;/script&gt;</code>, ça s'exécute chez tous les visiteurs.`, delay:1300 },
      { html:`Solution : <strong>échapper</strong> le contenu user avant affichage. Voici la version corrigée, il manque le nom de la fonction :`, delay:1100 },
    ], () => {
      bpRenderEditor([
        { html: `${T.kw('const')} html = comments.${T.fn('map')}(c =&gt;` },
        { html: `  \`${T.tag('&lt;div')} ${T.attr('class')}=${T.str('"comment"')}${T.tag('&gt;')}\${${T.blank('____')}(c.text)}${T.tag('&lt;/div&gt;')}\`` },
        { html: `).${T.fn('join')}(${T.str("''")});` },
        { html: `list.innerHTML = html;` },
      ]);
      bpRenderFill({
        prompt: "Quelle fonction appliquer à c.text pour neutraliser les balises HTML ?",
        hints: ['replace', 'escape', 'escapeHtml', 'sanitize'],
        answer: ['escape', 'escapehtml', 'sanitize'],
        onSubmit: (val, ok) => {
          if (ok) {
            bpRenderEditor([
              { html: `${T.kw('const')} html = comments.${T.fn('map')}(c =&gt;` },
              { html: `  \`${T.tag('&lt;div')} ${T.attr('class')}=${T.str('"comment"')}${T.tag('&gt;')}\${${T.fn('escapeHtml')}(c.text)}${T.tag('&lt;/div&gt;')}\``, fixed:true },
              { html: `).${T.fn('join')}(${T.str("''")});` },
              { html: `list.innerHTML = html;` },
            ]);
            bpRenderTests([
              { name: 'Pas d\'exécution de JS dans les commentaires', status:'pass' },
              { name: '<script> dans un commentaire = texte affiché', status:'pass' },
            ]);
            bpPlaySequence([
              { html:`<strong>Excellent.</strong> ✅ <code>escapeHtml()</code> remplace <code>&lt;</code> par <code>&amp;lt;</code> etc. → le navigateur affiche du texte, pas du HTML actif.`, type:'success', delay:1100 },
              { html:`<strong>Bonus :</strong> ajouter aussi un header <code>Content-Security-Policy</code> pour bloquer les scripts inline = double protection.`, delay:1100 },
            ], () => bpCompleteMission(25));
          } else {
            bpAddIdbMsg(`Pas <code>${val}</code>. La fonction qu'on cherche transforme les caractères dangereux (<code>&lt;</code>, <code>&gt;</code>) en entités HTML inoffensives.`, 'system');
            toast('Mauvaise fonction.', 'ko');
          }
        },
      });
    });
  },
};

/* ============== MISSIONS REGISTRY ============== */

const BP_MISSIONS = [BM1, BM2, BM3, BM4, BM5, BM6, BM7, BM8];

/* ============== INIT ============== */

function initBluePill() {
  if (BP._wired) { bpStartMission(1); return; }
  BP._wired = true;

  $('#bpPrimerBtn').onclick = () => bpOpenPrimer();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#bpPrimerModal').classList.contains('hidden')) {
      $('#bpPrimerClose').click();
    }
  });

  // Warm-up dactylo (lexique défensif) avant le 1er patch
  if (window.TypingGame && !BP.typingDone) {
    BP.typingDone = true;
    TypingGame.start({
      words: window.WORD_BANK_BLUE,
      accent: '#3b82f6',
      title: 'Échauffement — Dev sécu',
      subtitle: 'Lexique défensif',
      onComplete: (stats) => { addScore(stats.bonus); bpStartMission(1); },
    });
  } else {
    bpStartMission(1);
  }
}
