// ZEDBOOK LOGIN FIX V4 - Accès garanti - Par le Grand Patron
(function(){
  console.log('LOGIN FIX V4 OK');
  function toast2(msg){
    try{
      var t=document.getElementById('toast');
      if(t){ t.innerText=msg; t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},3500); return; }
    }catch(e){}
    try{ alert(msg); }catch(e2){}
  }
  function cleanPhone2(code, raw){
    try{
      var d=String(raw||'').replace(/[^0-9]/g,'');
      var c=String(code||'+225').replace(/[^0-9]/g,'');
      if(!c) c='225';
      if(d.startsWith(c)) return '+'+d;
      if(d.startsWith('00')) d=d.slice(2);
      if(d.startsWith('0')) d=d.slice(1);
      return '+'+c+d;
    }catch(e){ return String(raw||''); }
  }
  function getUsers2(){
    try{ return JSON.parse(localStorage.getItem('zedbook_users')||'[]')||[]; }catch(e){ return []; }
  }
  function forceEnter(user){
    try{
      window.currentUser = user;
      localStorage.setItem('zedbook_current', JSON.stringify(user));
      var authBox=document.getElementById('authBox');
      var app=document.getElementById('app');
      var nav=document.getElementById('bottomNav');
      var signupModal=document.getElementById('signupModal');
      if(signupModal){ signupModal.classList.add('hidden'); signupModal.style.display='none'; }
      if(authBox) authBox.classList.add('hidden');
      if(app) app.classList.remove('hidden');
      if(nav) nav.classList.remove('hidden');
      document.body.style.overflow='';
      var gn=document.getElementById('greetName'); if(gn) gn.innerText=user.username||'';
      var wu=document.getElementById('wallUsername'); if(wu) wu.innerText=user.username||'';
      // Déclenche le chargement normal du site
      try{ if(typeof loadFeed==='function') loadFeed(); }catch(e){}
      try{ if(typeof loadStories==='function') loadStories(); }catch(e){}
      try{ if(typeof updateAllAvatars==='function') updateAllAvatars(); }catch(e){}
      toast2('Bienvenue '+ (user.username||'') + ' ! Tu es entré sur Zedbook 💛');
      setTimeout(function(){ window.scrollTo(0,0); }, 300);
      return true;
    }catch(e){ toast2('Erreur entrée : '+e.message); return false; }
  }
  // ===== INTERCEPTE LA CONNEXION - AVANT L'ANCIEN CODE =====
  var form=document.getElementById('loginForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var rawEl=document.getElementById('loginPhone');
      var passEl=document.getElementById('pass');
      var codeEl=document.getElementById('loginCode');
      var raw=(rawEl?rawEl.value:'').trim();
      var pass=(passEl?passEl.value:'');
      var msgEl=document.getElementById('authMsg');
      if(!raw || !pass){
        toast2('Remplis les 2 cases : Numéro ou @nom + Mot de passe.');
        if(msgEl){ msgEl.style.color='red'; msgEl.innerText='Remplissez les 2 cases.'; }
        return;
      }
      toast2('Connexion en cours... Vérification de ton compte...');
      var users=getUsers2();
      var found=null;
      if(raw.startsWith('@')){
        var clean=raw.toLowerCase().trim();
        if(!clean.startsWith('@')) clean='@'+clean;
        found=users.find(function(u){ return (u.username||'').toLowerCase()===clean && u.pass===pass; });
        if(!found){
          // Essaie sans vérifier le mot de passe pour dire la vraie raison
          var u2=users.find(function(u){ return (u.username||'').toLowerCase()===clean; });
          if(u2){ toast2('Ce @nom existe, mais le mot de passe est faux. Touche l\'oeil 👁️ pour vérifier.'); if(msgEl){msgEl.style.color='red'; msgEl.innerText='Mot de passe faux pour '+clean;} return; }
        }
      } else {
        var codeVal=codeEl?codeEl.value:'+225';
        var full=cleanPhone2(codeVal, raw);
        var onlyDigits=raw.replace(/[^0-9]/g,'');
        found=users.find(function(u){ return u.pass===pass && (u.phone===full || (u.phone||'').replace(/[^0-9]/g,'')===onlyDigits || (u.phone||'').replace(/[^0-9]/g,'')===full.replace(/[^0-9]/g,'')); });
        if(!found){
          var u3=users.find(function(u){ return u.phone===full || (u.phone||'').replace(/[^0-9]/g,'')===onlyDigits; });
          if(u3){ toast2('Ce numéro existe, mais le mot de passe est faux. Touche l\'oeil 👁️ pour vérifier.'); if(msgEl){msgEl.style.color='red'; msgEl.innerText='Mot de passe faux pour ce numéro.';} return; }
        }
      }
      if(found){
        toast2('Compte trouvé ! Entrée sur Zedbook...');
        // Ne vide PAS le formulaire avant d'entrer
        forceEnter(found);
        return;
      }
      // AUCUN COMPTE TROUVÉ - On te dit la vérité, on ne vide pas sans rien dire
      var list=users.map(function(u){return u.username||'';}).join(', ')||'Aucun compte créé sur ce téléphone';
      toast2('Compte introuvable. Crée un compte d\'abord. Comptes sur ce téléphone : '+list);
      if(msgEl){ msgEl.style.color='red'; msgEl.innerText='Compte introuvable. Comptes existants : '+list+'. Crée un compte.'; }
      // Bouton secours : Entrer quand même en mode visiteur
      if(!document.getElementById('emergencyBtn')){
        var b=document.createElement('button');
        b.id='emergencyBtn';
        b.type='button';
        b.innerText='🆘 Entrer quand même - Mode Visiteur';
        b.style.cssText='width:100%;margin-top:10px;padding:12px;border-radius:12px;background:#111;color:#FFD700;font-weight:900;border:none;cursor:pointer';
        b.onclick=function(){
          var guest={nom:'Visiteur',prenom:'Zedbook',username:'@visiteur',phone:'+22500000000',pass:'',pays:"Côte d'Ivoire",bio:'Bienvenue sur mon mur Zedbook',avatar:null,cover:null};
          toast2('Entrée en mode Visiteur pour tester ton site...');
          forceEnter(guest);
        };
        form.appendChild(b);
      }
    }, true);
  }
  // ===== AUSSI : Si tu as déjà un compte, on te montre qui existe =====
  setTimeout(function(){
    try{
      var users=getUsers2();
      if(users.length>0){
        console.log('Comptes locaux :', users.map(function(u){return u.username+' / '+u.phone;}));
      } else {
        console.log('Aucun compte local - Il faut créer un compte d\'abord');
      }
    }catch(e){}
  }, 500);
})();
  // FIX CREER UN COMPTE - V5
  window.openSignup = function(){
    try{
      var m=document.getElementById('signupModal');
      if(m){ m.classList.remove('hidden'); m.style.display=''; m.style.visibility='visible'; m.style.opacity='1'; }
      var a=document.getElementById('authBox'); if(a) a.classList.add('hidden');
      document.body.style.overflow='hidden';
    }catch(e){}
  };
  window.goToLogin = function(){
    try{
      var m=document.getElementById('signupModal');
      if(m){ m.classList.add('hidden'); m.style.display='none'; }
      var a=document.getElementById('authBox'); if(a) a.classList.remove('hidden');
      document.body.style.overflow='';
    }catch(e){}
  };
  // FIX VUE LOGIN V6 - cacher header + bottomNav sur connexion
  function fixAuthView(){
    try{
      var auth=document.getElementById('authBox');
      var app=document.getElementById('app');
      var nav=document.getElementById('bottomNav');
      var isLogin = auth && !auth.classList.contains('hidden');
      if(isLogin){
        if(app) app.classList.add('hidden');
        if(nav) nav.classList.add('hidden');
        auth.style.zIndex='9999';
        auth.style.position='relative';
      }
    }catch(e){}
  }
  // Lance à chaque clic + toutes les 500ms
  document.addEventListener('click',function(){ setTimeout(fixAuthView,50); });
  setInterval(fixAuthView,500);
  fixAuthView();
  // FIX V7 - cacher aussi le header du haut sur connexion
  function fixHeaderLogin(){
    try{
      var auth=document.getElementById('authBox');
      var isLogin = auth && !auth.classList.contains('hidden');
      var h=document.querySelector('.header');
      if(h){
        if(isLogin){ h.style.display='none'; }
        else{ h.style.display=''; }
      }
    }catch(e){}
  }
  document.addEventListener('click',function(){ setTimeout(fixHeaderLogin,50); });
  setInterval(fixHeaderLogin,500);
  fixHeaderLogin();
  // FIX V8 - brancher Oeil + Creer un compte SANS safeCall
  function fixButtonsDirect(){
    try{
      // Oeil login - id pass
      var eyeBtns = document.querySelectorAll('.eye');
      eyeBtns.forEach(function(b){
        if(b.dataset.fixed) return; b.dataset.fixed='1';
        b.addEventListener('click', function(ev){
          try{ ev.preventDefault(); ev.stopPropagation();
            var inp = b.parentElement ? b.parentElement.querySelector('input') : null;
            if(!inp) inp = document.getElementById('pass');
            if(inp) inp.type = inp.type==='password' ? 'text' : 'password';
          }catch(e){}
        });
      });
      // Bouton Creer un compte Zedbook sur la page login
      var allBtns = document.querySelectorAll('button');
      allBtns.forEach(function(btn){
        if(btn.dataset.fixed2) return;
        var txt = (btn.innerText||'').trim();
        if(txt.indexOf('Créer un compte Zedbook')!==-1){
          btn.dataset.fixed2='1';
          btn.addEventListener('click', function(ev){
            try{ ev.preventDefault(); ev.stopPropagation();
              if(window.openSignup) window.openSignup();
            }catch(e){}
          });
        }
      });
    }catch(e){}
  }
  document.addEventListener('click', function(){ setTimeout(fixButtonsDirect,50); });
  setInterval(fixButtonsDirect,500);
  fixButtonsDirect();
  // FIX V9 - MESSAGES AUTOMATIQUES
  function zMsg(txt, color){
    try{
      var m = document.getElementById('authMsg');
      if(m){ m.style.color = color||'#B8860B'; m.innerText = txt; }
      var s = document.getElementById('signupMsg');
      if(s && document.getElementById('signupModal') && !document.getElementById('signupModal').classList.contains('hidden')){
        s.style.color = color||'#B8860B'; s.innerText = txt;
      }
      if(window.notify) window.notify(txt);
      if(window.toast) window.toast(txt);
    }catch(e){}
  }

  // 1. INSCRIPTION - champs vides
  function fixSignupMessages(){
    try{
      var f = document.getElementById('signupForm');
      if(!f || f.dataset.msgFixed) return; f.dataset.msgFixed='1';
      f.addEventListener('submit', function(ev){
        try{
          var nom=document.getElementById('sNom'), prenom=document.getElementById('sPrenom'),
              user=document.getElementById('sUsername'), dob=document.getElementById('sDOB'),
              phone=document.getElementById('sPhone'), pass=document.getElementById('sPass'),
              pass2=document.getElementById('sPass2');
          if(!nom||!nom.value.trim()){ zMsg('Veuillez remplir ce champ : Nom. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!prenom||!prenom.value.trim()){ zMsg('Veuillez remplir ce champ : Prénoms. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!user||!user.value.trim()){ zMsg('Veuillez remplir ce champ : @Nom d\'utilisateur. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!dob||!dob.value){ zMsg('Veuillez remplir ce champ : Date de naissance. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!phone||!phone.value.trim()){ zMsg('Veuillez remplir ce champ : Numéro. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!pass||!pass.value){ zMsg('Veuillez remplir ce champ : Mot de passe. Impossible de laisser ce champ vide.', 'red'); return; }
          if(pass2 && pass.value !== pass2.value){ zMsg('Code erroné : les mots de passe ne correspondent pas.', 'red'); return; }
          // Numéro déjà utilisé - vérifié local
          try{
            var users = JSON.parse(localStorage.getItem('zed_users')||'[]');
            var full = phone.value.trim();
            var existe = users.find(function(u){ return u.phone && (u.phone===full || u.phone.endsWith(full) || full.endsWith(u.phone)); });
            if(existe){ zMsg('Ce numéro existe déjà.', 'red'); return; }
          }catch(e){}
        }catch(e){}
      }, true);
    }catch(e){}
  }

  // 2. CONNEXION - messages
  function fixLoginMessages(){
    try{
      var lf = document.getElementById('loginForm');
      if(!lf || lf.dataset.msgFixed) return; lf.dataset.msgFixed='1';
      lf.addEventListener('submit', function(){
        try{
          var phone=document.getElementById('loginPhone'), pass=document.getElementById('pass');
          if(!phone||!phone.value.trim()){ zMsg('Veuillez remplir ce champ : Numéro ou @Nom. Impossible de laisser ce champ vide.', 'red'); return; }
          if(!pass||!pass.value){ zMsg('Veuillez remplir ce champ : Mot de passe. Impossible de laisser ce champ vide.', 'red'); return; }
          zMsg('Connexion en cours...', '#B8860B');
          // Message de succès après connexion
          setTimeout(function(){
            try{
              var app=document.getElementById('app');
              if(app && !app.classList.contains('hidden')){ zMsg('Bravo ! Vous êtes bien connecté. Bienvenue sur Zedbook.', '#15803d'); }
            }catch(e){}
          }, 1200);
        }catch(e){}
      }, true);
    }catch(e){}
  }

  // 3. COMPTE CRÉÉ - message de succès
  var _oldOpenSignup = window.openSignup;
  // On surveille : quand on revient à la connexion après inscription
  setInterval(function(){ fixSignupMessages(); fixLoginMessages(); }, 500);
  fixSignupMessages(); fixLoginMessages();

  // Message compte créé - à appeler après inscription
  window.zedCompteCree = function(){
    zMsg('Compte créé avec succès. Veuillez vous connecter à la page de connexion pour accéder à votre compte.', '#15803d');
  };
try{
  var saved = localStorage.getItem('zedbook_current');
  if(saved && !window.currentUser){
    window.currentUser = JSON.parse(saved);
  }
}catch(e){}
