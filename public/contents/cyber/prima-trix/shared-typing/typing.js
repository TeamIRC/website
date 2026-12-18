/* ============== Typing warm-up — module partagé Red/Blue ==============
   Usage : TypingGame.start({ words, accent, title, subtitle, onComplete })
   - Le mot ne change QUE si le joueur valide avec Entrée ET que le mot est exact.
   - Entrée à vide ou avec erreur : on reste sur le mot.
   - Aucun mot ne revient dans la boucle (pool mélangé puis parcouru linéairement).
*/

const WORD_BANK_RED = [
  { w:'phishing',       d:"Faux mail/SMS pour voler tes identifiants." },
  { w:'spearphishing',  d:"Phishing ciblé sur une personne précise." },
  { w:'whaling',        d:"Phishing visant un dirigeant (grosse cible)." },
  { w:'smishing',       d:"Phishing par SMS." },
  { w:'vishing',        d:"Phishing par appel téléphonique." },
  { w:'pharming',       d:"Rediriger vers un faux site via le DNS." },
  { w:'exploit',        d:"Code qui profite d'une faille pour prendre le contrôle." },
  { w:'payload',        d:"La charge malveillante exécutée après l'intrusion." },
  { w:'malware',        d:"Logiciel malveillant en général." },
  { w:'ransomware',     d:"Chiffre tes fichiers et réclame une rançon." },
  { w:'spyware',        d:"Espionne ton activité en secret." },
  { w:'adware',         d:"Affiche des pubs intrusives, parfois pisteur." },
  { w:'rootkit',        d:"Malware furtif caché au cœur du système." },
  { w:'bootkit',        d:"Rootkit qui infecte le démarrage de la machine." },
  { w:'keylogger',      d:"Enregistre tout ce que tu tapes au clavier." },
  { w:'trojan',         d:"Cheval de Troie : piège déguisé en logiciel sain." },
  { w:'worm',           d:"Ver : se réplique seul de machine en machine." },
  { w:'virus',          d:"Code malveillant qui s'attache à un fichier." },
  { w:'botnet',         d:"Réseau de machines infectées pilotées à distance." },
  { w:'backdoor',       d:"Porte dérobée pour revenir discrètement." },
  { w:'bruteforce',     d:"Tester un max de mots de passe jusqu'à trouver." },
  { w:'dictionary',     d:"Attaque par liste de mots de passe courants." },
  { w:'rainbow',        d:"Table précalculée pour casser des hashs." },
  { w:'credential',     d:"Identifiant + mot de passe volés." },
  { w:'stuffing',       d:"Réutiliser des identifiants fuités ailleurs." },
  { w:'sniffing',       d:"Espionner le trafic réseau pour capter des données." },
  { w:'spoofing',       d:"Usurper une identité (IP, mail, site)." },
  { w:'mitm',           d:"Se placer entre 2 parties pour tout intercepter." },
  { w:'hijacking',      d:"Détourner une connexion ou une session." },
  { w:'clickjacking',   d:"Piéger un clic via une couche invisible." },
  { w:'csrf',           d:"Faire exécuter une action à ton insu." },
  { w:'xss',            d:"Injecter du JavaScript dans une page." },
  { w:'sqli',           d:"Injecter du SQL dans un formulaire." },
  { w:'injection',      d:"Insérer du code malveillant dans une entrée." },
  { w:'rce',            d:"Exécuter du code à distance sur la cible." },
  { w:'lfi',            d:"Inclure un fichier local du serveur." },
  { w:'rfi',            d:"Inclure un fichier distant malveillant." },
  { w:'ssrf',           d:"Forcer le serveur à requêter une ressource interne." },
  { w:'xxe',            d:"Abuser du parsing XML pour lire des fichiers." },
  { w:'deserialization',d:"Abuser de la désérialisation d'objets." },
  { w:'overflow',       d:"Déborder un buffer pour détourner l'exécution." },
  { w:'shellcode',      d:"Code machine injecté pour ouvrir un shell." },
  { w:'ropchain',       d:"Enchaîner des bouts de code existants (ROP)." },
  { w:'privilege',      d:"Droits d'accès visés par l'attaquant." },
  { w:'escalation',     d:"Passer simple user → admin." },
  { w:'pivot',          d:"Rebondir vers une autre machine du réseau." },
  { w:'lateral',        d:"Déplacement latéral dans le réseau." },
  { w:'persistence',    d:"Rester sur la machine après reboot." },
  { w:'exfiltration',   d:"Sortir discrètement les données volées." },
  { w:'beacon',         d:"Signal régulier vers le serveur de l'attaquant." },
  { w:'dropper',        d:"Programme qui dépose le vrai malware." },
  { w:'loader',         d:"Charge et lance la charge malveillante." },
  { w:'stager',         d:"Petit code qui télécharge la suite." },
  { w:'obfuscation',    d:"Rendre le code illisible pour les antivirus." },
  { w:'packing',        d:"Compresser/chiffrer un malware pour le cacher." },
  { w:'crypter',        d:"Outil qui chiffre un malware pour l'indétecter." },
  { w:'polymorphic',    d:"Malware qui change de forme à chaque copie." },
  { w:'metamorphic',    d:"Malware qui réécrit tout son code à chaque copie." },
  { w:'zeroday',        d:"Faille inconnue de l'éditeur, non corrigée." },
  { w:'cve',            d:"Identifiant public d'une vulnérabilité connue." },
  { w:'fuzzing',        d:"Envoyer plein d'entrées aléatoires pour crasher." },
  { w:'enumeration',    d:"Lister comptes/services existants." },
  { w:'recon',          d:"Collecter des infos avant d'attaquer." },
  { w:'footprinting',   d:"Cartographier la cible (infra, employés)." },
  { w:'scanning',       d:"Sonder ports et services ouverts." },
  { w:'portscan',       d:"Scanner les ports ouverts d'une machine." },
  { w:'banner',         d:"Récupérer la version d'un service exposé." },
  { w:'osint',          d:"Renseignement à partir de sources publiques." },
  { w:'doxing',         d:"Rassembler et publier des infos privées sur qqn." },
  { w:'pretexting',     d:"Inventer un scénario crédible pour manipuler." },
  { w:'baiting',        d:"Appâter avec une clé USB / un fichier piégé." },
  { w:'tailgating',     d:"Entrer derrière quelqu'un sans badge." },
  { w:'watering',       d:"Piéger un site fréquenté par la cible." },
  { w:'typosquatting',  d:"Domaine avec une faute proche du vrai." },
  { w:'homograph',      d:"Domaine avec des caractères ressemblants." },
  { w:'tunneling',      d:"Faire passer du trafic dans un autre protocole." },
  { w:'dnstunnel',      d:"Exfiltrer des données via des requêtes DNS." },
  { w:'steganography',  d:"Cacher un message dans une image / un son." },
  { w:'cryptojacking',  d:"Miner de la crypto sur ta machine en douce." },
  { w:'formjacking',    d:"Voler les données saisies dans un formulaire." },
  { w:'skimming',       d:"Voler les données de carte bancaire." },
  { w:'carding',        d:"Tester/utiliser des cartes bancaires volées." },
  { w:'cracking',       d:"Casser un mot de passe ou une protection." },
  { w:'jailbreak',      d:"Lever les restrictions d'un appareil (iOS)." },
  { w:'rooting',        d:"Obtenir les droits root sur Android." },
  { w:'sideloading',    d:"Installer une app hors store officiel." },
  { w:'eviltwin',       d:"Faux point d'accès Wi-Fi imitant le vrai." },
  { w:'deauth',         d:"Déconnecter de force un client Wi-Fi." },
  { w:'wardriving',     d:"Rouler en scannant les réseaux Wi-Fi." },
  { w:'replay',         d:"Rejouer une requête capturée pour tromper." },
  { w:'downgrade',      d:"Forcer une version moins sécurisée d'un protocole." },
  { w:'sidechannel',    d:"Déduire un secret via temps / conso électrique." },
  { w:'timing',         d:"Attaque basée sur le temps de réponse." },
  { w:'bypass',         d:"Contourner une protection ou un filtre." },
  { w:'webshell',       d:"Script déposé pour piloter le serveur via le web." },
  { w:'maldoc',         d:"Document Office piégé avec macro malveillante." },
  { w:'macro',          d:"Script Office détourné pour infecter." },
  { w:'ddos',           d:"Saturer un service avec un flot de requêtes." },
  { w:'amplification',  d:"DDoS amplifié via des serveurs tiers." },
  { w:'keylogging',     d:"Capture furtive de la frappe clavier." },
];

const WORD_BANK_BLUE = [
  { w:'firewall',       d:"Pare-feu : filtre le trafic réseau." },
  { w:'waf',            d:"Pare-feu spécialisé pour les applications web." },
  { w:'ids',            d:"Détecte les intrusions sur le réseau." },
  { w:'ips',            d:"Détecte ET bloque les intrusions." },
  { w:'siem',           d:"Centralise et analyse les logs de sécurité." },
  { w:'soc',            d:"Équipe qui surveille la sécurité 24/7." },
  { w:'edr',            d:"Surveille et répond aux menaces sur les postes." },
  { w:'xdr',            d:"EDR étendu à tout l'environnement." },
  { w:'antivirus',      d:"Détecte et supprime les malwares." },
  { w:'sandbox',        d:"Zone isolée pour exécuter du code suspect." },
  { w:'honeypot',       d:"Faux système-appât pour piéger les attaquants." },
  { w:'dmz',            d:"Zone réseau tampon exposée à internet." },
  { w:'vpn',            d:"Tunnel chiffré pour naviguer en sécurité." },
  { w:'tls',            d:"Protocole qui chiffre les communications." },
  { w:'https',          d:"HTTP chiffré (cadenas du navigateur)." },
  { w:'hsts',           d:"Force le navigateur à toujours utiliser HTTPS." },
  { w:'csp',            d:"En-tête qui bloque les scripts non autorisés." },
  { w:'cors',           d:"Contrôle quels sites peuvent appeler ton API." },
  { w:'encryption',     d:"Chiffrer pour rendre illisible sans clé." },
  { w:'hashing',        d:"Empreinte irréversible d'un mot de passe." },
  { w:'salt',           d:"Valeur aléatoire ajoutée avant de hasher." },
  { w:'pepper',         d:"Secret serveur ajouté au hash." },
  { w:'bcrypt',         d:"Algo de hash lent adapté aux mots de passe." },
  { w:'argon2',         d:"Algo de hash moderne très résistant." },
  { w:'pbkdf2',         d:"Dérivation de clé lente par itérations." },
  { w:'scrypt',         d:"Hash gourmand en mémoire, anti-GPU." },
  { w:'aes',            d:"Chiffrement symétrique standard et rapide." },
  { w:'rsa',            d:"Chiffrement asymétrique à clé publique/privée." },
  { w:'ecc',            d:"Crypto à courbes elliptiques (clés courtes)." },
  { w:'pki',            d:"Infrastructure de gestion des certificats." },
  { w:'certificate',    d:"Prouve l'identité d'un site web." },
  { w:'keypair',        d:"Paire clé publique / clé privée." },
  { w:'mfa',            d:"Plusieurs preuves d'identité pour se connecter." },
  { w:'totp',           d:"Code temporaire généré par une appli." },
  { w:'otp',            d:"Code à usage unique." },
  { w:'sso',            d:"Une seule connexion pour plusieurs services." },
  { w:'oauth',          d:"Déléguer l'accès sans donner son mot de passe." },
  { w:'oidc',           d:"Couche d'identité au-dessus d'OAuth." },
  { w:'saml',           d:"Standard d'authentification entre services." },
  { w:'jwt',            d:"Jeton signé prouvant une session." },
  { w:'kerberos',       d:"Protocole d'authentification par tickets." },
  { w:'ldap',           d:"Annuaire centralisé d'utilisateurs." },
  { w:'rbac',           d:"Droits selon le rôle de l'utilisateur." },
  { w:'abac',           d:"Droits selon des attributs / le contexte." },
  { w:'acl',            d:"Liste de qui peut accéder à quoi." },
  { w:'zerotrust',      d:"Ne jamais faire confiance, toujours vérifier." },
  { w:'segmentation',   d:"Cloisonner le réseau en zones." },
  { w:'isolation',      d:"Isoler les systèmes sensibles du reste." },
  { w:'hardening',      d:"Durcir un système, réduire sa surface." },
  { w:'baseline',       d:"Configuration sécurisée de référence." },
  { w:'patching',       d:"Appliquer les correctifs régulièrement." },
  { w:'patch',          d:"Correctif d'une faille." },
  { w:'update',         d:"Mise à jour logicielle." },
  { w:'backup',         d:"Sauvegarde pour restaurer après incident." },
  { w:'snapshot',       d:"Copie figée d'un système à un instant T." },
  { w:'redundancy',     d:"Doubler les composants critiques." },
  { w:'failover',       d:"Bascule auto sur un système de secours." },
  { w:'raid',           d:"Plusieurs disques pour tolérer une panne." },
  { w:'replication',    d:"Copier les données en temps réel ailleurs." },
  { w:'recovery',       d:"Plan de reprise après sinistre." },
  { w:'rto',            d:"Temps max acceptable d'interruption." },
  { w:'rpo',            d:"Perte de données max acceptable." },
  { w:'monitoring',     d:"Surveillance continue des systèmes." },
  { w:'logging',        d:"Enregistrer les événements pour analyse." },
  { w:'audit',          d:"Examen complet de la sécurité." },
  { w:'alerting',       d:"Notifier en cas d'événement suspect." },
  { w:'threathunt',     d:"Chercher activement des menaces cachées." },
  { w:'whitelisting',   d:"N'autoriser que ce qui est listé." },
  { w:'allowlist',      d:"Liste des éléments autorisés." },
  { w:'denylist',       d:"Liste des éléments interdits." },
  { w:'validation',     d:"Vérifier les entrées utilisateur." },
  { w:'sanitization',   d:"Nettoyer les entrées dangereuses." },
  { w:'escaping',       d:"Neutraliser les caractères spéciaux." },
  { w:'parameterized',  d:"Requête SQL avec paramètres séparés." },
  { w:'ratelimit',      d:"Limiter le nombre de requêtes." },
  { w:'captcha',        d:"Test pour prouver qu'on est humain." },
  { w:'lockout',        d:"Bloquer un compte après trop d'échecs." },
  { w:'dlp',            d:"Empêche la fuite de données sensibles." },
  { w:'casb',           d:"Sécurise l'usage des services cloud." },
  { w:'ztna',           d:"Accès réseau zéro confiance." },
  { w:'nac',            d:"Contrôle qui se connecte au réseau." },
  { w:'hids',           d:"Détection d'intrusion sur un hôte." },
  { w:'nids',           d:"Détection d'intrusion sur le réseau." },
  { w:'quarantine',     d:"Isoler un fichier suspect." },
  { w:'signing',        d:"Signer du code pour prouver son origine." },
  { w:'integrity',      d:"Garantir que les données n'ont pas changé." },
  { w:'checksum',       d:"Empreinte pour vérifier l'intégrité." },
  { w:'hmac',           d:"Signature de message avec clé secrète." },
  { w:'nonce',          d:"Valeur unique à usage unique." },
  { w:'gpo',            d:"Stratégie de groupe Windows centralisée." },
  { w:'leastprivilege', d:"Donner le minimum de droits nécessaires." },
  { w:'tokenization',   d:"Remplacer une donnée par un jeton sans valeur." },
  { w:'masking',        d:"Masquer partiellement une donnée sensible." },
  { w:'anonymization',  d:"Rendre des données non rattachables à qqn." },
  { w:'pseudonymization',d:"Remplacer l'identité par un pseudonyme." },
  { w:'incident',       d:"Événement de sécurité à traiter." },
  { w:'forensics',      d:"Analyse après incident pour comprendre." },
  { w:'pentest',        d:"Test d'intrusion autorisé pour trouver les failles." },
  { w:'compliance',     d:"Respect des normes et réglementations." },
  { w:'mitigation',     d:"Mesures pour réduire l'impact d'une menace." },
];

const TypingGame = (function () {
  function shuffle(a) { return [...a].sort(() => Math.random() - 0.5); }

  function start(opts) {
    const {
      words,
      accent = '#ff5560',
      title = 'Échauffement',
      subtitle = 'Lexique cyber',
      duration = 60,
      onComplete,
    } = opts;

    const pool = shuffle(words);
    let idx = 0;
    const typed = [];
    let timeLeft = duration;
    let timer = null;
    let ended = false;

    const ov = document.createElement('div');
    ov.className = 'tg-overlay';
    ov.style.setProperty('--tg-accent', accent);
    document.body.appendChild(ov);

    /* ---------- INTRO ---------- */
    function renderIntro() {
      ov.innerHTML = `
        <div class="tg-card tg-intro">
          <h2>⌨️ ${title}</h2>
          <div class="tg-sub">${subtitle}</div>
          <div class="tg-rules">
            <strong>Règle :</strong> un mot s'affiche, tu le tapes puis appuies sur <kbd>Entrée</kbd> pour valider.<br/>
            Le mot ne change <strong>que si</strong> tu l'as tapé correctement. Pas de saut possible.<br/>
            <strong>Temps :</strong> ${duration} secondes chrono.<br/>
            <strong>Bonus :</strong> +2 points par mot validé.<br/>
            <strong>À la fin :</strong> tous tes mots s'affichent avec leur définition — ton lexique cyber.
          </div>
          <button class="tg-btn" id="tgStart">▶ Démarrer</button>
        </div>`;
      ov.querySelector('#tgStart').onclick = startGame;
    }

    /* ---------- GAME ---------- */
    function renderGame() {
      ov.innerHTML = `
        <div class="tg-card tg-play">
          <div class="tg-hud">
            <div class="tg-timer" id="tgTimer">${timeLeft}</div>
            <div class="tg-count">mots : <strong id="tgCount">0</strong></div>
          </div>
          <div class="tg-word" id="tgWord"></div>
          <input class="tg-input" id="tgInput" autocomplete="off" autocapitalize="off"
                 autocorrect="off" spellcheck="false" placeholder="tape ici…" />
          <div class="tg-skip">tape le mot puis <kbd>Entrée</kbd> pour valider</div>
        </div>`;
      paintWord();
      const input = ov.querySelector('#tgInput');
      input.focus();
      input.addEventListener('input', paintWord);
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const val = input.value;
        if (val.length === 0) return;               // vide → on reste
        if (val === currentWord()) {
          nextWord();                               // exact → on avance
        } else {
          input.classList.remove('tg-wrong');
          void input.offsetWidth;
          input.classList.add('tg-wrong');          // erreur → on reste
        }
      });
    }

    function currentWord() {
      return pool[idx] ? pool[idx].w : '';
    }

    function paintWord() {
      const word = currentWord();
      const inp = ov.querySelector('#tgInput');
      const val = inp ? inp.value : '';
      const wordEl = ov.querySelector('#tgWord');
      if (!wordEl) return;
      wordEl.innerHTML = word.split('').map((ch, i) => {
        let cls = 'tg-ch';
        if (i < val.length) cls += (val[i] === ch ? ' ok' : ' bad');
        else if (i === val.length) cls += ' cur';
        return `<span class="${cls}">${ch}</span>`;
      }).join('');
    }

    function nextWord() {
      typed.push(pool[idx]);
      ov.querySelector('#tgCount').textContent = typed.length;
      idx++;
      if (idx >= pool.length) { endGame(); return; }   // pool épuisé (improbable)
      const input = ov.querySelector('#tgInput');
      input.value = '';
      input.classList.remove('tg-wrong');
      paintWord();
      input.focus();
    }

    function startGame() {
      renderGame();
      timer = setInterval(() => {
        timeLeft--;
        const t = ov.querySelector('#tgTimer');
        if (t) {
          t.textContent = timeLeft;
          if (timeLeft <= 10) t.classList.add('low');
        }
        if (timeLeft <= 0) endGame();
      }, 1000);
    }

    function endGame() {
      if (ended) return;
      ended = true;
      clearInterval(timer);
      renderLexicon();
    }

    /* ---------- LEXICON ---------- */
    function renderLexicon() {
      const bonus = typed.length * 2;
      const list = typed.length
        ? typed.map(e => `
            <div class="tg-lex-item">
              <div class="tg-lex-w">${e.w}</div>
              <div class="tg-lex-d">${e.d}</div>
            </div>`).join('')
        : `<div class="tg-lex-empty">Aucun mot validé… l'entraînement, c'est la clé. 💪</div>`;
      ov.innerHTML = `
        <div class="tg-card tg-lex">
          <h2>📖 Ton lexique cyber</h2>
          <div class="tg-stats"><strong>${typed.length}</strong> mots · +${bonus} pts bonus</div>
          <div class="tg-lex-list">${list}</div>
          <button class="tg-btn" id="tgContinue">▶ Continuer vers la mission</button>
        </div>`;
      ov.querySelector('#tgContinue').onclick = () => {
        ov.remove();
        if (onComplete) onComplete({ typed: typed.length, bonus });
      };
    }

    renderIntro();
  }

  return { start };
})();

window.TypingGame = TypingGame;
window.WORD_BANK_RED = WORD_BANK_RED;
window.WORD_BANK_BLUE = WORD_BANK_BLUE;
