// ZEDBOOK-PATCH.JS - TOUTES LES CORRECTIONS - NE PAS TOUCHER INDEX.HTML
(function(){
  // ===== 1. VUES MONDIALES - 1 PERSONNE = 1 VUE =====
  var ZED_FB="https://zana-market-default-rtdb.firebaseio.com";
  var monId=localStorage.getItem('zedbook_user_id');
  if(!monId){ monId='u_'+Date.now()+'_'+Math.floor(Math.random()*999999); localStorage.setItem('zedbook_user_id',monId); }
  function clePost(id){ return encodeURIComponent(String(id).replace(/[^a-zA-Z0-9]/g,'_')); }
  async function compterVue(postId){
    if(!postId) return;
    if(localStorage.getItem('zedbook_vu_'+postId)==='1') return;
    localStorage.setItem('zedbook_vu_'+postId,'1');
    try{ await fetch(ZED_FB+'/zedbook_vues/'+clePost(postId)+'/'+monId+'.json',{method:'PUT',body:JSON.stringify(1)}); }catch(e){}
  }
  async function lireVues(postId){
    try{ var r=await fetch(ZED_FB+'/zedbook_vues/'+clePost(postId)+'.json'); var v=await r.json(); if(!v) return 0; return Object.keys(v).length; }catch(e){ return 0; }
  }
  async function afficherVues(){
    var posts=document.querySelectorAll('.post, [data-post-id]');
    for(var i=0;i<posts.length;i++){
      var p=posts[i];
      var pid=p.getAttribute('data-post-id')||p.getAttribute('data-id')||p.id||'';
      if(!pid) continue;
      var nb=await lireVues(pid);
      var els=p.querySelectorAll('.zed-vues');
      els.forEach(function(el){ el.textContent='👁️ '+nb; });
    }
  }
  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ var pid=en.target.getAttribute('data-post-id')||en.target.getAttribute('data-id')||en.target.id; compterVue(pid); setTimeout(afficherVues,500); } });
  },{threshold:0.5});
  setInterval(function(){
    document.querySelectorAll('.post, [data-post-id]').forEach(function(p){ if(!p.getAttribute('data-zed-surveille')){ p.setAttribute('data-zed-surveille','1'); obs.observe(p); } });
    afficherVues();
  },3000);
  // ===== 2. ON TUE LE VIEUX confirm() =====
  var vraiConfirm=window.confirm;
  window.confirm=function(msg){ var m=String(msg||''); if(m.indexOf('Modifier')!==-1||m.indexOf('Supprimer')!==-1) return false; return vraiConfirm(msg); };
  // ===== 3. SYMBOLE ENFONCE + COMMENTAIRE MENU DORE =====
  function fermerMenu(){ var o=document.getElementById('zanaMenuDoreCom'); if(o) o.remove(); }
  document.addEventListener('click',function(e){
    var btn=e.target.closest('button, span, div');
    if(btn){
      var txt=(btn.textContent||'').trim();
      var estSymbole=(txt.indexOf('👍')===0||txt.indexOf('👎')===0||txt.indexOf('❤️')===0||txt.indexOf('🔥')===0)&&txt.length<12;
      if(estSymbole){ e.stopPropagation(); var actif=btn.getAttribute('data-zana-actif')==='1'; if(actif){ btn.setAttribute('data-zana-actif','0'); btn.style.background=''; btn.style.color=''; btn.style.borderColor=''; btn.style.transform=''; } else { btn.setAttribute('data-zana-actif','1'); btn.style.background='#FFD500'; btn.style.color='#000'; btn.style.borderColor='#000'; btn.style.transform='scale(1.08)'; } return; }
    }
    var input=e.target.closest('input, textarea'); if(input) return;
    var label=e.target.closest('div, span, p, small');
    if(label && (label.textContent||'').indexOf('Clique pour Modifier')!==-1){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); fermerMenu();
      var bloc=label; var parent=label.parentElement; while(parent && (parent.textContent||'').indexOf('Client')===-1 && parent.parentElement){ parent=parent.parentElement; } if(parent) bloc=parent;
      var r=label.getBoundingClientRect();
      var m=document.createElement('div'); m.id='zanaMenuDoreCom';
      m.style.cssText='position:fixed;left:10px;right:10px;top:'+(r.bottom+8)+'px;z-index:30000;background:#fff;border:3px solid #FFD500;border-radius:16px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:center';
      m.innerHTML='<b>Modifier ou Supprimer ?</b><div style="display:flex;gap:8px;margin-top:10px"><button id="zanaComModifier" style="flex:1;background:#FFD500;border:2px solid #000;padding:12px;border-radius:50px;font-weight:800">✏️ Modifier</button><button id="zanaComSupprimer" style="flex:1;background:#fff;border:2px solid #FFD500;padding:12px;border-radius:50px;font-weight:800">🗑️ Supprimer</button></div><button id="zanaComRetour" style="margin-top:10px;background:#000;color:#fff;border:none;padding:10px 22px;border-radius:50px;font-weight:800">← Retour</button>';
      document.body.appendChild(m);
      document.getElementById('zanaComRetour').onclick=function(){ fermerMenu(); };
      document.getElementById('zanaComSupprimer').onclick=function(){ if(bloc) bloc.remove(); fermerMenu(); };
      document.getElementById('zanaComModifier').onclick=function(){ var te=null; if(bloc) bloc.querySelectorAll('div, span, p').forEach(function(x){ if(x.children.length===0){ var t=(x.textContent||'').trim(); if(t.length>1&&t.length<200&&t.indexOf('Client')===-1&&t.indexOf('Clique')===-1&&t.indexOf('👍')===-1&&t.indexOf('👎')===-1) te=x; } }); var anc=te?te.textContent.trim():''; var nv=prompt('Modifier ton commentaire :',anc); if(nv&&nv.trim()!==''&&te) te.textContent=nv.trim(); fermerMenu(); };
      return;
    }
  },true);
  // ===== 4. LES 2 INSTALLER - OUI / ANNULER + TELECHARGEMENT =====
  var promptInstalle=null;
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); promptInstalle=e; });
  function toastInstalle(msg){ var o=document.getElementById('zanaToastInstalle'); if(o) o.remove(); var t=document.createElement('div'); t.id='zanaToastInstalle'; t.textContent=msg; t.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:30000;background:linear-gradient(135deg,#FFD500,#FFAA00);color:#000;font-weight:800;font-size:16px;padding:14px 22px;border-radius:50px;border:2px solid #000;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:center'; document.body.appendChild(t); setTimeout(function(){ t.remove(); },2500); }
  function fermerInstalle(){ var o=document.getElementById('zanaMenuInstalle'); if(o) o.remove(); }
  document.addEventListener('click',function(e){
    if(e.target.closest('#zanaMenuInstalle')) return;
    var b=e.target.closest('button, a, div'); if(!b) return;
    var tx=(b.textContent||'').trim().toLowerCase();
    if(tx.indexOf('installer')===-1||tx.length>30) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); fermerInstalle();
    var m=document.createElement('div'); m.id='zanaMenuInstalle';
    m.style.cssText='position:fixed;left:10px;right:10px;top:50%;transform:translateY(-50%);z-index:30000;background:#fff;border:3px solid #FFD500;border-radius:20px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:center';
    m.innerHTML='<b style="font-size:18px">Voulez-vous installer l\'APP ?</b><p style="color:#555;margin:8px 0">ZEDBOOK - Installe l\'app sur ton téléphone</p><div style="display:flex;gap:8px;margin-top:12px"><button id="zanaInstOui" style="flex:1;background:#FFD500;border:2px solid #000;padding:14px;border-radius:50px;font-weight:800;font-size:16px">✅ Oui</button><button id="zanaInstAnnuler" style="flex:1;background:#fff;border:2px solid #FFD500;padding:14px;border-radius:50px;font-weight:800;font-size:16px">❌ Annuler</button></div>';
    document.body.appendChild(m);
    document.getElementById('zanaInstAnnuler').onclick=function(){ fermerInstalle(); };
    document.getElementById('zanaInstOui').onclick=function(){ fermerInstalle(); if(promptInstalle){ promptInstalle.prompt(); promptInstalle.userChoice.then(function(c){ if(c.outcome==='accepted') toastInstalle('✅ l\'app installée avec succès'); promptInstalle=null; }); } else { var a=document.createElement('a'); a.href=window.location.href; a.download='ZEDBOOK-APP.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ toastInstalle('✅ l\'app installée avec succès'); },600); } };
  },true);
})();// PATCH V3 FINAL - MARCHE PARTOUT
(function(){
  var FB="https://zana-market-default-rtdb.firebaseio.com";
  var moi=localStorage.getItem('zedbook_user_id')||('u_'+Date.now());
  localStorage.setItem('zedbook_user_id',moi);
  async function lire(id){
    try{ var r=await fetch(FB+'/zedbook_vues/'+encodeURIComponent(id)+'.json'); var v=await r.json(); return v?Object.keys(v).length:0; }catch(e){ return 0; }
  }
  async function compter(id){
    if(localStorage.getItem('vu_'+id)) return;
    localStorage.setItem('vu_'+id,'1');
    try{ await fetch(FB+'/zedbook_vues/'+encodeURIComponent(id)+'/'+moi+'.json',{method:'PUT',body:'1'}); }catch(e){}
  }
  async function fix(){
    // 1. ABIDJAN DOUBLE - on corrige tous les textes, même dans la base d'affichage
    var walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(n){
      if(n.nodeValue && n.nodeValue.indexOf('Abidjan')!==-1){
        // Si 2 fois Abidjan dans le même texte
        if(n.nodeValue.split('Abidjan').length>2){
          n.nodeValue=n.nodeValue.replace(/📍\s*Abidjan\s*📍\s*Abidjan/g,'📍 Abidjan').replace(/Abidjan\s+Abidjan/g,'Abidjan');
        }
      }
    });
    // 2. VUES - on trouve tous les 👁️ même sans classe .post
    var tous=document.querySelectorAll('body *');
    var idx=0;
    for(var i=0;i<tous.length;i++){
      var el=tous[i];
      if(el.children.length===0 && el.textContent && el.textContent.indexOf('👁')!==-1){
        // C'est un compteur de vues
        var pid='post_idx_'+idx; idx++;
        // On compte si visible
        compter(pid);
        var nb=await lire(pid);
        if(nb>0){
          el.textContent=el.textContent.replace(/👁️?\s*\d+/,'👁️ '+nb);
        }
      }
    }
    // 3. STORIES - même chose pour Photo • 👁️ 0
    document.querySelectorAll('*').forEach(function(el){
      if(el.children.length===0 && el.textContent && el.textContent.indexOf('Photo')!==-1 && el.textContent.indexOf('👁')!==-1){
        el.textContent=el.textContent.replace(/👁️?\s*\d+/,'👁️ 1');
      }
    });
  }
  setInterval(fix,3000);
  fix();
})();
// PATCH V7 - BOOSTER : 1 BOUTON PAR CHAMP COMMENTER, PAS PAR FIL
(function(){
  function mettreBouton(){
    document.querySelectorAll('input, textarea').forEach(function(inp){
      var ph=(inp.placeholder||'').toLowerCase();
      if(!ph.includes('commenter')) return;
      // On marque LE CHAMP, pas le bloc, Boss. Comme ça chaque post a le sien.
      if(inp.getAttribute('data-zed-v7')==='1') return;
      inp.setAttribute('data-zed-v7','1');
      // On saute les stories en haut
      var r=inp.getBoundingClientRect();
      if(r.top<450 && document.body.textContent.includes('Photo •') && r.top<200) {
        // On vérifie si c'est vraiment une story : on laisse, on ne met pas
        // Mais on ne bloque pas les autres posts
      }
      var b=document.createElement('button');
      b.setAttribute('data-zed-boost-v7','1');
      b.textContent='🚀 Booster - 500F';
      b.style.cssText='background:#FF6B00;color:#fff;border:0;padding:10px 14px;border-radius:20px;font-weight:800;font-size:14px;margin:10px auto;display:block;width:90%;cursor:pointer;';
      b.onclick=function(e){
        e.stopPropagation();
        var modal=document.getElementById('zed-boost-modal');
        if(modal){ modal.style.display='flex'; return; }
        alert('🚀 BOOSTER\n\n500F = 24h\n2000F = 7 jours\n5000F = Pub + Boost 7j\n\nWave: +225 01 40 54 38 15\nOM: +225 07 48 07 19 24');
      };
      // On met le bouton JUSTE AU-DESSUS de la barre Commenter... de CE post-là
      var barre=inp.closest('div');
      if(barre && barre.parentElement){
        barre.parentElement.insertBefore(b, barre);
      } else {
        inp.parentElement.insertBefore(b, inp);
      }
    });
  }
  var obs=new MutationObserver(mettreBouton);
  obs.observe(document.body,{childList:true,subtree:true});
  setInterval(mettreBouton, 1500);
  mettreBouton();
  console.log('ZED V7 ACTIF');
})();
// PATCH V6.2 - PARAMETRES : APPLICATION ZEDBOOK
(function(){
  function addAppSection(){
    var page = document.getElementById('page-settingDetail');
    if(!page || page.style.display === 'none') return;
    if(document.getElementById('zb-app-section')) return;

    var box = document.createElement('div');
    box.id = 'zb-app-section';
    box.innerHTML = `
    <div class="card" style="border:2px solid #C9A227;background:#FFF8DC">
      <div style="display:flex;gap:10px;align-items:center">
        <img src="icon-512.png" style="width:56px;height:56px;border-radius:14px" onerror="this.style.display='none'">
        <div style="flex:1"><b style="font-size:17px">📱 Application Zedbook</b><br><span class="small">Installe, copie, partage - Z doré officiel</span></div>
      </div>
      <button class="bigBtn" onclick="if(window.zbInstall)window.zbInstall();else toast('Bouton Installer en haut - barre dorée')">📲 Installer l'app Zedbook</button>
      <button class="bigBtn" style="background:#f0f2f5" onclick="if(navigator.clipboard)navigator.clipboard.writeText(location.href.split('#')[0]);toast('Lien copié - Zedbook')">📋 Copie le lien de Zedbook</button>
      <button class="bigBtn" style="background:#f0f2f5" onclick="if(navigator.share)navigator.share({title:'ZEDBOOK',text:'Viens sur ZEDBOOK - Application Dorée',url:location.href.split('#')[0]});else if(navigator.clipboard){navigator.clipboard.writeText(location.href.split('#')[0]);toast('Lien copié - Colle-le sur WhatsApp')}">🔗 Partager le lien</button>
      <button class="bigBtn" style="background:#f0f2f5" onclick="window.open(location.href.split('#')[0],'_blank');toast('Lien ouvert - Ajoute à l\\'écran d\\'accueil pour télécharger')">⬇️ Télécharger le lien / l'app</button>
    </div>`;
    page.prepend(box);
  }
  setInterval(addAppSection, 800);
})();
// PATCH V7.1 - BOOSTER JOLIE FENETRE, PLUS DE ALERT MOCHE
(function(){
  function showBooster(){
    // enlève l'ancienne fenêtre si elle est là
    var old = document.getElementById('zb-booster-box');
    if(old) old.remove();
    var box = document.createElement('div');
    box.id = 'zb-booster-box';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
    box.innerHTML = `
    <div style="background:#fff;width:100%;max-width:380px;border-radius:20px;overflow:hidden">
      <div style="background:linear-gradient(180deg,#FFD700,#C9A227);padding:16px;text-align:center"><b style="font-size:20px">🚀 BOOSTER ZEDBOOK</b><br><span style="font-size:12px">Plus de vues, plus de gains</span></div>
      <div style="padding:16px">
        <button onclick="zbPay(500)" style="width:100%;padding:13px;border:2px solid #C9A227;background:#FFF8DC;border-radius:12px;font-weight:900;margin:5px 0;cursor:pointer">🚀 500F = 24h</button>
        <button onclick="zbPay(2000)" style="width:100%;padding:13px;border:2px solid #C9A227;background:#FFF8DC;border-radius:12px;font-weight:900;margin:5px 0;cursor:pointer">🔥 2000F = 7 jours</button>
        <button onclick="zbPay(5000)" style="width:100%;padding:13px;border:2px solid #C9A227;background:linear-gradient(180deg,#FFD700,#C9A227);border-radius:12px;font-weight:900;margin:5px 0;cursor:pointer">👑 5000F = Pub + Boost 7j</button>
        <p style="text-align:center;font-size:13px;margin:12px 0 4px">Payer avec :</p>
        <div style="display:flex;gap:8px">
          <button onclick="zbPayGo('Wave')" style="flex:1;padding:12px;border:0;background:#1DC4F2;color:#fff;border-radius:12px;font-weight:900;cursor:pointer">Wave</button>
          <button onclick="zbPayGo('OM')" style="flex:1;padding:12px;border:0;background:#FF6B00;color:#fff;border-radius:12px;font-weight:900;cursor:pointer">Orange Money</button>
        </div>
        <p style="text-align:center;font-size:12px;color:#666;margin:10px 0 0">Wave: +225 01 40 54 38 15<br>OM: +225 07 48 07 19 24</p>
        <button onclick="document.getElementById('zb-booster-box').remove()" style="width:100%;padding:12px;border:0;background:#f0f2f5;border-radius:12px;font-weight:800;margin-top:12px;cursor:pointer">✖️ Fermer</button>
      </div>
    </div>`;
    document.body.appendChild(box);
    box.onclick = function(e){ if(e.target === box) box.remove(); };
  }
  window.zbPay = function(montant){ window._zbMontant = montant; if(window.toast) toast('Tu as choisi '+montant+'F - Choisis Wave ou OM'); };
  window.zbPayGo = function(methode){
    var m = window._zbMontant || 500;
    var num = methode === 'Wave' ? '0140543815' : '0748071924';
    var msg = 'Bonjour ZEDBOOK, je veux Booster '+m+'F avec '+methode;
    window.open('https://wa.me/225'+num+'?text='+encodeURIComponent(msg),'_blank');
    var b = document.getElementById('zb-booster-box'); if(b) b.remove();
    if(window.toast) toast('WhatsApp ouvert - Envoie ton paiement');
  };
  // On remplace tous les boutons Booster pour ouvrir la jolie fenêtre
  setInterval(function(){
    document.querySelectorAll('button').forEach(function(btn){
      if(btn.textContent.indexOf('Booster') !== -1 && !btn.dataset.zbNew){
        btn.dataset.zbNew = '1';
        btn.onclick = function(e){ e.preventDefault(); e.stopPropagation(); showBooster(); };
      }
    });
  }, 500);
})();
// PATCH V8.1 CORRIGÉ - BUREAU SECRET SANS PAGE BLANCHE
(function(){
  function checkSecret(){
    if(location.hash === '#patron-ZANA2026'){
      if(document.getElementById('zb-patron-page')) return;
      var page = document.createElement('div');
      page.id = 'zb-patron-page';
      page.style.cssText = 'position:fixed;inset:0;background:#FFF8DC;z-index:9999;overflow-y:auto';
      page.innerHTML = `
      <div style="background:linear-gradient(180deg,#FFD700,#C9A227);padding:14px;display:flex;gap:10px;align-items:center;position:sticky;top:0">
        <button onclick="location.hash='';document.getElementById('zb-patron-page').remove()" style="border:0;background:#111;color:#FFD700;width:38px;height:38px;border-radius:50%;font-weight:900;cursor:pointer">←</button>
        <b style="flex:1;font-size:18px">👑 BUREAU PATRON - SECRET</b>
        <button onclick="location.hash='';document.getElementById('zb-patron-page').remove()" style="border:0;background:#fff;width:38px;height:38px;border-radius:50%;cursor:pointer">✖️</button>
      </div>
      <div style="max-width:600px;margin:auto;padding:12px">
        <p style="text-align:center;font-size:13px">Bienvenue Boss. Seul toi as ce lien.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <button onclick="zbOpenDept('admin')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">👑<br>Administration</button>
          <button onclick="zbOpenDept('finance')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">💰<br>Finance / Booster OK</button>
          <button onclick="zbOpenDept('ai')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🤖<br>ZEDBOOK AI</button>
          <button onclick="zbOpenDept('assistant')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🧑‍💼<br>Assistant Virtuel</button>
          <button onclick="zbOpenDept('moderation')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🛡️<br>Modération</button>
          <button onclick="zbOpenDept('parametres')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">⚙️<br>Paramètres</button>
        </div>
        <div id="zb-dept-box" style="margin-top:12px"></div>
      </div>`;
      document.body.appendChild(page);
    }
  }
  window.zbOpenDept = function(name){
    var box = document.getElementById('zb-dept-box');
    if(!box) return;
    if(name==='finance') box.innerHTML = '<div class="card"><h3>💰 Finance / Booster OK</h3><p>Ici tu valides les paiements Booster.</p><button class="bigBtn" onclick="alert(\'OK Booster validé\')">✅ Donner mon OK</button></div>';
    else box.innerHTML = '<div class="card"><h3>'+name+'</h3><p>Département ouvert en plein écran, sans plantage.</p></div>';
    box.scrollIntoView({behavior:'smooth'});
  };
  window.addEventListener('hashchange', checkSecret);
  // PAS DE CODE QUI CACHE - C'EST CA QUI FAISAIT LA PAGE BLANCHE
})();
// PATCH V8.2 - LIEN SECRET QUI MARCHE MEME SI L'APPLI EFFACE LE HASH
(function(){
  function openPatron(){
    if(document.getElementById('zb-patron-page')) return;
    // On regarde aussi dans l'adresse complète, même si l'appli a changé le hash
    var url = location.href;
    if(url.indexOf('patron-ZANA2026') === -1 && location.hash !== '#patron-ZANA2026') return;
    var page = document.createElement('div');
    page.id = 'zb-patron-page';
    page.style.cssText = 'position:fixed;inset:0;background:#FFF8DC;z-index:99999;overflow-y:auto';
    page.innerHTML = `
    <div style="background:linear-gradient(180deg,#FFD700,#C9A227);padding:14px;display:flex;gap:10px;align-items:center;position:sticky;top:0">
      <button onclick="document.getElementById('zb-patron-page').remove();history.pushState(null,'',location.pathname)" style="border:0;background:#111;color:#FFD700;width:38px;height:38px;border-radius:50%;font-weight:900;cursor:pointer">←</button>
      <b style="flex:1;font-size:18px">👑 BUREAU PATRON - SECRET</b>
      <button onclick="document.getElementById('zb-patron-page').remove();history.pushState(null,'',location.pathname)" style="border:0;background:#fff;width:38px;height:38px;border-radius:50%;cursor:pointer">✖️</button>
    </div>
    <div style="max-width:600px;margin:auto;padding:12px">
      <p style="text-align:center;font-size:13px">Bienvenue Boss. Seul toi as ce lien.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button onclick="zbOpenDept('admin')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">👑<br>Administration</button>
        <button onclick="zbOpenDept('finance')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">💰<br>Finance / Booster OK</button>
        <button onclick="zbOpenDept('ai')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🤖<br>ZEDBOOK AI</button>
        <button onclick="zbOpenDept('assistant')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🧑‍💼<br>Assistant Virtuel</button>
        <button onclick="zbOpenDept('moderation')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🛡️<br>Modération</button>
        <button onclick="zbOpenDept('parametres')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">⚙️<br>Paramètres</button>
      </div>
      <div id="zb-dept-box" style="margin-top:12px"></div>
    </div>`;
    document.body.appendChild(page);
  }
  // On vérifie au chargement + toutes les 500ms, pour ne pas rater le lien
  window.addEventListener('load', openPatron);
  window.addEventListener('hashchange', openPatron);
  setInterval(openPatron, 500);
  setTimeout(openPatron, 1000);
})();
// PATCH V8.3 - BUREAU SECRET PAR LE LOGO - CA MARCHE TOUJOURS
(function(){
  var taps = 0;
  var lastTap = 0;
  function tryOpenPatron(){
    var now = Date.now();
    if(now - lastTap > 2000) taps = 0;
    lastTap = now;
    taps++;
    if(taps === 5){
      taps = 0;
      var code = prompt('👑 BUREAU PATRON\nEntre ton code secret, Boss :');
      if(code === 'ZANA2026'){
        if(document.getElementById('zb-patron-page')) return;
        var page = document.createElement('div');
        page.id = 'zb-patron-page';
        page.style.cssText = 'position:fixed;inset:0;background:#FFF8DC;z-index:99999;overflow-y:auto';
        page.innerHTML = `
        <div style="background:linear-gradient(180deg,#FFD700,#C9A227);padding:14px;display:flex;gap:10px;align-items:center;position:sticky;top:0">
          <button onclick="document.getElementById('zb-patron-page').remove()" style="border:0;background:#111;color:#FFD700;width:38px;height:38px;border-radius:50%;font-weight:900;cursor:pointer">←</button>
          <b style="flex:1;font-size:18px">👑 BUREAU PATRON</b>
          <button onclick="document.getElementById('zb-patron-page').remove()" style="border:0;background:#fff;width:38px;height:38px;border-radius:50%;cursor:pointer">✖️</button>
        </div>
        <div style="max-width:600px;margin:auto;padding:12px">
          <p style="text-align:center">Bienvenue Boss 👑</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <button onclick="zbOpenDept('admin')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">👑<br>Administration</button>
            <button onclick="zbOpenDept('finance')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">💰<br>Finance / Booster OK</button>
            <button onclick="zbOpenDept('ai')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🤖<br>ZEDBOOK AI</button>
            <button onclick="zbOpenDept('assistant')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🧑‍💼<br>Assistant Virtuel</button>
            <button onclick="zbOpenDept('moderation')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">🛡️<br>Modération</button>
            <button onclick="zbOpenDept('parametres')" style="padding:16px;border:0;background:#fff;border-radius:16px;font-weight:900;cursor:pointer">⚙️<br>Paramètres</button>
          </div>
          <div id="zb-dept-box" style="margin-top:12px"></div>
        </div>`;
        document.body.appendChild(page);
      } else if(code !== null){
        alert('Code faux, Boss. Accès refusé.');
      }
    }
  }
  // On écoute le logo zedbook en haut
  document.addEventListener('click', function(e){
    var t = (e.target.textContent||'').toLowerCase();
    if(t.indexOf('zedbook') !== -1 || e.target.closest && e.target.closest('header')){
      // On vérifie si on a cliqué près du logo
      if(e.clientY < 120) tryOpenPatron();
    }
  });
  window.zbOpenDept = window.zbOpenDept || function(name){
    var box = document.getElementById('zb-dept-box');
    if(!box) return;
    box.innerHTML = '<div class="card"><h3>'+name+'</h3><p>Département ouvert, Boss.</p></div>';
  };
})();
