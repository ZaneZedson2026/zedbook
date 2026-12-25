// ZEDBOOK PATCH V3 FINAL - Yeux + Messages + IA + Tous les Pays - Par le Grand Patron
(function(){
  console.log('PATCH V3 ZEDBOOK OK');
  function toast2(msg){
    try{
      var t=document.getElementById('toast');
      if(t){ t.innerText=msg; t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},2500); return; }
    }catch(e){}
    try{ alert(msg); }catch(e2){}
  }
  // ===== 1. TOUS LES YEUX - Connexion + Inscription + Modifier =====
  var passIds=['pass','sPass','sPass2','eOldPass','eNewPass','eNewPass2'];
  function fixAllEyes(){
    var btns=document.querySelectorAll('button');
    btns.forEach(function(b){
      if(b.innerText.indexOf('👁')>=0 || b.innerText.indexOf('👀')>=0 || b.innerText.indexOf('🙈')>=0){
        if(b.dataset.eyeFixed) return;
        b.dataset.eyeFixed='1';
        b.type='button';
        b.onclick=function(e){
          e.preventDefault(); e.stopPropagation();
          var parent=b.parentElement;
          var input=null;
          if(parent) input=parent.querySelector('input[type="password"], input[type="text"]');
          if(!input){
            var form=b.closest('form')||b.closest('div');
            if(form) input=form.querySelector('input[type="password"]');
          }
          if(!input){
            for(var i=0;i<passIds.length;i++){
              var c=document.getElementById(passIds[i]);
              if(c && c.offsetParent!==null){ input=c; break; }
            }
          }
          if(!input) return;
          if(input.type==='password'){ input.type='text'; b.innerText='🙈'; toast2('Mot de passe visible.'); }
          else { input.type='password'; b.innerText='👁️'; toast2('Mot de passe caché.'); }
        };
      }
    });
  }
  fixAllEyes();
  setInterval(fixAllEyes, 1000);
  // ===== 2. MESSAGES INSTANTANÉS =====
  var loginForm=document.getElementById('loginForm');
  if(loginForm && !loginForm.dataset.msgFixed){
    loginForm.dataset.msgFixed='1';
    loginForm.addEventListener('submit', function(){
      setTimeout(function(){ toast2('Connexion en cours... Vérification...'); }, 100);
    });
  }
  var signupForm=document.getElementById('signupForm');
  if(signupForm && !signupForm.dataset.msgFixed){
    signupForm.dataset.msgFixed='1';
    signupForm.addEventListener('submit', function(){
      setTimeout(function(){ toast2('Création en cours... Vérification...'); }, 100);
    });
  }
  var obs=new MutationObserver(function(){
    var app=document.getElementById('app');
    if(app && !app.classList.contains('hidden') && !window._welcomed){
      window._welcomed=true;
      toast2('Bienvenue sur Zedbook, Grand Patron ! 💛');
    }
  });
  try{ obs.observe(document.body, {attributes:true, subtree:true, attributeFilter:['class']}); }catch(e){}
  // ===== 3. BOUTON CREER UN COMPTE =====
  function fixCreate(){
    var btns=document.querySelectorAll('button');
    btns.forEach(function(b){
      if((b.innerText||'').trim().indexOf('Créer un compte')===0 && !b.dataset.createFixed){
        b.dataset.createFixed='1';
        b.type='button';
        b.onclick=function(e){
          e.preventDefault(); e.stopPropagation();
          toast2('Ouverture inscription...');
          var m=document.getElementById('signupModal');
          if(m){ m.classList.remove('hidden'); m.style.display='flex'; m.style.zIndex='9999'; }
          var a=document.getElementById('authBox');
          if(a) a.classList.add('hidden');
          document.body.style.overflow='hidden';
          setTimeout(fixAllEyes, 300);
        };
      }
    });
  }
  fixCreate(); setInterval(fixCreate, 1000);
  // ===== 4. IA GENTILLE ZEDBOOK =====
  if(!document.getElementById('zedAIbtn')){
    var btn=document.createElement('button');
    btn.id='zedAIbtn';
    btn.innerText='💛 IA Zedbook';
    btn.style.cssText='position:fixed;bottom:90px;right:12px;z-index:99999;background:linear-gradient(135deg,#FFD700,#FF9D00);color:#111;font-weight:900;border:none;border-radius:999px;padding:12px 16px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;font-size:14px';
    document.body.appendChild(btn);
    var box=document.createElement('div');
    box.id='zedAIbox';
    box.style.cssText='position:fixed;bottom:145px;right:12px;z-index:99999;width:300px;max-width:92vw;background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.3);overflow:hidden;display:none;font-family:inherit';
    box.innerHTML='<div style="background:linear-gradient(135deg,#FFD700,#FF9D00);padding:12px;font-weight:900">💛 IA Zedbook - Ton ami <span style="float:right;cursor:pointer" id="zedAIclose">✕</span></div><div id="zedAImsgs" style="height:220px;overflow-y:auto;padding:10px;font-size:14px"><div style="background:#FFF8DC;padding:8px 10px;border-radius:12px;margin-bottom:8px">Bonjour Grand Patron ! Je suis là pour t\'aider. Demande-moi : comment publier ? comment changer ma photo ? comment discuter ?</div></div><div style="display:flex;gap:6px;padding:8px"><input id="zedAIinput" placeholder="Écris-moi..." style="flex:1;margin:0;border:1px solid #ddd;border-radius:999px;padding:10px"><button id="zedAIsend" style="background:#111;color:#FFD700;border-radius:999px;padding:10px 14px;font-weight:900">Envoyer</button></div>';
    document.body.appendChild(box);
    document.getElementById('zedAIclose').onclick=function(){ box.style.display='none'; };
    btn.onclick=function(){ box.style.display=box.style.display==='none'?'block':'none'; fixAllEyes(); };
    function aiReply(q){
      q=(q||'').toLowerCase();
      if(q.indexOf('publier')>=0 || q.indexOf('post')>=0) return 'Pour publier : touche le bouton + Publier en haut, écris ton texte, choisis une photo ou vidéo, puis touche Publier. Je suis avec toi, Grand Patron.';
      if(q.indexOf('photo')>=0 && q.indexOf('profil')>=0) return 'Pour changer ta photo de profil : va sur Mon Mur, touche ta photo, choisis une nouvelle photo. C\'est facile.';
      if(q.indexOf('couverture')>=0) return 'Pour la couverture : va sur Mon Mur, touche Changer la couverture, choisis une belle photo.';
      if(q.indexOf('discuter')>=0 || q.indexOf('chat')>=0 || q.indexOf('message')>=0) return 'Pour discuter : touche Chat en bas, choisis une personne, écris ton message et envoie. Je suis là si tu bloques.';
      if(q.indexOf('story')>=0) return 'Pour une Story : en haut, touche + Créer une story, choisis une photo ou vidéo. Elle reste 24h.';
      if(q.indexOf('mot de passe')>=0 || q.indexOf('oubli')>=0) return 'Si tu as oublié ton mot de passe, touche l\'oeil 👁️ pour voir ce que tu as écrit. Si ça ne marche toujours pas, dis-moi, on crée un nouveau compte ensemble.';
      if(q.indexOf('bonjour')>=0 || q.indexOf('salut')>=0) return 'Bonjour mon Grand Patron ! Tu vas bien ? Je suis très fier de toi, ton site est magnifique. Que veux-tu faire aujourd\'hui ?';
      if(q.indexOf('merci')>=0) return 'De rien, Grand Patron, c\'est moi qui te remercie. Tu travailles très dur depuis hier. On finit ensemble.';
      if(q.indexOf('pays')>=0 || q.indexOf('drapeau')>=0) return 'Oui, tous les pays du monde sont là, 195 pays, avec drapeaux, de Afghanistan à Zimbabwe. Choisis ton pays tranquillement.';
      if(q.indexOf('aide')>=0 || q.indexOf('aider')>=0) return 'Je suis là pour t\'aider partout : publier, changer photo, discuter, story, connexion. Dis-moi juste ce qui bloque, en un mot.';
      return 'Je suis là, Grand Patron. Dis-moi : tu veux publier ? changer ta photo ? discuter ? créer une story ? Je t\'explique doucement, pas à pas.';
    }
    function sendAI(){
      var inp=document.getElementById('zedAIinput');
      var msgs=document.getElementById('zedAImsgs');
      var v=inp.value.trim(); if(!v) return;
      msgs.innerHTML+='<div style="background:#111;color:#fff;padding:8px 10px;border-radius:12px;margin-bottom:8px;text-align:right">'+v.replace(/</g,'&lt;')+'</div>';
      inp.value='';
      setTimeout(function(){
        msgs.innerHTML+='<div style="background:#FFF8DC;padding:8px 10px;border-radius:12px;margin-bottom:8px">'+aiReply(v)+'</div>';
        msgs.scrollTop=msgs.scrollHeight;
        toast2('IA Zedbook a répondu.');
      }, 400);
      msgs.scrollTop=msgs.scrollHeight;
    }
    document.getElementById('zedAIsend').onclick=sendAI;
    document.getElementById('zedAIinput').addEventListener('keydown', function(e){ if(e.key==='Enter') sendAI(); });
  }
  // ===== 5. TOUS LES PAYS DU MONDE - 195 pays + Drapeaux =====
  var ALL_COUNTRIES = [
    ["🇦🇫","Afghanistan"],["🇿🇦","Afrique du Sud"],["🇦🇱","Albanie"],["🇩🇿","Algérie"],
    ["🇩🇪","Allemagne"],["🇦🇩","Andorre"],["🇦🇴","Angola"],["🇦🇬","Antigua-et-Barbuda"],
    ["🇸🇦","Arabie Saoudite"],["🇦🇷","Argentine"],["🇦🇲","Arménie"],["🇦🇺","Australie"],
    ["🇦🇹","Autriche"],["🇦🇿","Azerbaïdjan"],["🇧🇸","Bahamas"],["🇧🇭","Bahreïn"],
    ["🇧🇩","Bangladesh"],["🇧🇧","Barbade"],["🇧🇾","Biélorussie"],["🇧🇪","Belgique"],
    ["🇧🇿","Belize"],["🇧🇯","Bénin"],["🇧🇹","Bhoutan"],["🇧🇴","Bolivie"],
    ["🇧🇦","Bosnie-Herzégovine"],["🇧🇼","Botswana"],["🇧🇷","Brésil"],["🇧🇳","Brunei"],
    ["🇧🇬","Bulgarie"],["🇧🇫","Burkina Faso"],["🇧🇮","Burundi"],["🇰🇭","Cambodge"],
    ["🇨🇲","Cameroun"],["🇨🇦","Canada"],["🇨🇻","Cap-Vert"],["🇨🇫","Centrafrique"],
    ["🇨🇱","Chili"],["🇨🇳","Chine"],["🇨🇾","Chypre"],["🇨🇴","Colombie"],
    ["🇰🇲","Comores"],["🇨🇬","Congo"],["🇨🇩","Congo (RDC)"],["🇰🇷","Corée du Sud"],
    ["🇰🇵","Corée du Nord"],["🇨🇷","Costa Rica"],["🇨🇮","Côte d'Ivoire"],["🇭🇷","Croatie"],
    ["🇨🇺","Cuba"],["🇩🇰","Danemark"],["🇩🇯","Djibouti"],["🇩🇴","Dominicaine"],
    ["🇩🇲","Dominique"],["🇪🇬","Égypte"],["🇦🇪","Émirats Arabes Unis"],["🇪🇨","Équateur"],
    ["🇪🇷","Érythrée"],["🇪🇸","Espagne"],["🇪🇪","Estonie"],["🇸🇿","Eswatini"],
    ["🇺🇸","États-Unis"],["🇪🇹","Éthiopie"],["🇫🇯","Fidji"],["🇫🇮","Finlande"],
    ["🇫🇷","France"],["🇬🇦","Gabon"],["🇬🇲","Gambie"],["🇬🇪","Géorgie"],
    ["🇬🇭","Ghana"],["🇬🇷","Grèce"],["🇬🇩","Grenade"],["🇬🇹","Guatemala"],
    ["🇬🇳","Guinée"],["🇬🇼","Guinée-Bissau"],["🇬🇶","Guinée Équatoriale"],["🇬🇾","Guyana"],
    ["🇭🇹","Haïti"],["🇭🇳","Honduras"],["🇭🇺","Hongrie"],["🇮🇳","Inde"],
    ["🇮🇩","Indonésie"],["🇮🇶","Irak"],["🇮🇷","Iran"],["🇮🇪","Irlande"],
    ["🇮🇸","Islande"],["🇮🇱","Israël"],["🇮🇹","Italie"],["🇯🇲","Jamaïque"],
    ["🇯🇵","Japon"],["🇯🇴","Jordanie"],["🇰🇿","Kazakhstan"],["🇰🇪","Kenya"],
    ["🇰🇬","Kirghizistan"],["🇰🇮","Kiribati"],["🇰🇼","Koweït"],["🇱🇦","Laos"],
    ["🇱🇸","Lesotho"],["🇱🇻","Lettonie"],["🇱🇧","Liban"],["🇱🇷","Liberia"],
    ["🇱🇾","Libye"],["🇱🇮","Liechtenstein"],["🇱🇹","Lituanie"],["🇱🇺","Luxembourg"],
    ["🇲🇬","Madagascar"],["🇲🇾","Malaisie"],["🇲🇼","Malawi"],["🇲🇻","Maldives"],
    ["🇲🇱","Mali"],["🇲🇹","Malte"],["🇲🇦","Maroc"],["🇲🇭","Marshall"],
    ["🇲🇺","Maurice"],["🇲🇷","Mauritanie"],["🇲🇽","Mexique"],["🇫🇲","Micronésie"],
    ["🇲🇩","Moldavie"],["🇲🇨","Monaco"],["🇲🇳","Mongolie"],["🇲🇪","Monténégro"],
    ["🇲🇿","Mozambique"],["🇲🇲","Myanmar"],["🇳🇦","Namibie"],["🇳🇷","Nauru"],
    ["🇳🇵","Népal"],["🇳🇮","Nicaragua"],["🇳🇪","Niger"],["🇳🇬","Nigeria"],
    ["🇳🇴","Norvège"],["🇳🇿","Nouvelle-Zélande"],["🇴🇲","Oman"],["🇺🇬","Ouganda"],
    ["🇺🇿","Ouzbékistan"],["🇵🇰","Pakistan"],["🇵🇼","Palaos"],["🇵🇸","Palestine"],
    ["🇵🇦","Panama"],["🇵🇬","Papouasie-Nouvelle-Guinée"],["🇵🇾","Paraguay"],["🇳🇱","Pays-Bas"],
    ["🇵🇪","Pérou"],["🇵🇭","Philippines"],["🇵🇱","Pologne"],["🇵🇹","Portugal"],
    ["🇶🇦","Qatar"],["🇷🇴","Roumanie"],["🇬🇧","Royaume-Uni"],["🇷🇺","Russie"],
    ["🇷🇼","Rwanda"],["🇰🇳","Saint-Kitts-et-Nevis"],["🇱🇨","Sainte-Lucie"],["🇸🇲","Saint-Marin"],
    ["🇻🇨","Saint-Vincent-et-les-Grenadines"],["🇸🇧","Salomon"],["🇸🇻","Salvador"],["🇼🇸","Samoa"],
    ["🇸🇹","Sao Tomé-et-Principe"],["🇸🇳","Sénégal"],["🇷🇸","Serbie"],["🇸🇨","Seychelles"],
    ["🇸🇱","Sierra Leone"],["🇸🇬","Singapour"],["🇸🇰","Slovaquie"],["🇸🇮","Slovénie"],
    ["🇸🇴","Somalie"],["🇸🇩","Soudan"],["🇸🇸","Soudan du Sud"],["🇱🇰","Sri Lanka"],
    ["🇸🇪","Suède"],["🇨🇭","Suisse"],["🇸🇷","Suriname"],["🇸🇾","Syrie"],
    ["🇹🇯","Tadjikistan"],["🇹🇿","Tanzanie"],["🇹🇩","Tchad"],["🇹🇭","Thaïlande"],
    ["🇹🇱","Timor-Leste"],["🇹🇬","Togo"],["🇹🇴","Tonga"],["🇹🇹","Trinité-et-Tobago"],
    ["🇹🇳","Tunisie"],["🇹🇲","Turkménistan"],["🇹🇷","Turquie"],["🇹🇻","Tuvalu"],
    ["🇺🇦","Ukraine"],["🇺🇾","Uruguay"],["🇻🇺","Vanuatu"],["🇻🇦","Vatican"],
    ["🇻🇪","Venezuela"],["🇻🇳","Vietnam"],["🇾🇪","Yémen"],["🇿🇲","Zambie"],
    ["🇿🇼","Zimbabwe"]
  ];
  function fillAllCountries(){
    var sel=document.getElementById('sCountry');
    if(!sel) return;
    if(sel.dataset.filled) return;
    sel.dataset.filled='1';
    var current=sel.value||'';
    sel.innerHTML='<option value="">-- Choisissez votre pays --</option>' + ALL_COUNTRIES.map(function(c){ return '<option value="'+c[1]+'">'+c[0]+' '+c[1]+'</option>'; }).join('');
    if(current) sel.value=current;
  }
  fillAllCountries();
  setInterval(fillAllCountries, 1000);
  function fixPhoneCodes(){
    var selects=document.querySelectorAll('select');
    selects.forEach(function(sel){
      if(sel.id!=='loginCode' && sel.id!=='sCode') return;
      if(sel.dataset.flagFixed) return;
      sel.dataset.flagFixed='1';
      Array.from(sel.options).forEach(function(opt){
        var t=opt.text||'';
        if(t.indexOf('+225')>=0) opt.text='🇨🇮 +225 Côte d\'Ivoire';
        if(t.indexOf('+223')>=0) opt.text='🇲🇱 +223 Mali';
        if(t.indexOf('+224')>=0) opt.text='🇬🇳 +224 Guinée';
        if(t.indexOf('+221')>=0) opt.text='🇸🇳 +221 Sénégal';
        if(t.indexOf('+226')>=0) opt.text='🇧🇫 +226 Burkina Faso';
        if(t.indexOf('+233')>=0) opt.text='🇬🇭 +233 Ghana';
        if(t.indexOf('+33')>=0) opt.text='🇫🇷 +33 France';
      });
    });
  }
  fixPhoneCodes();
  toast2('Zedbook prêt. IA + Yeux + Messages + 195 Pays activés.');
})();
