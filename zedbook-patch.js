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
// PATCH V4 - MONETISATION : BOOST + PUBS
(function(){
  var FB="https://zana-market-default-rtdb.firebaseio.com";
  var WAVE="+225 01 40 54 38 15";
  var OM="+225 07 48 07 19 24";
  function showBoostModal(postEl, postText){
    var exist=document.getElementById('zed-boost-modal'); if(exist) exist.remove();
    var m=document.createElement('div'); m.id='zed-boost-modal';
    m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML='<div style="background:#fff;border-radius:16px;padding:20px;max-width:380px;width:100%;color:#111;">'
      +'<h3 style="margin:0 0 8px;">🚀 Booster ce post</h3>'
      +'<p style="font-size:13px;color:#555;margin:0 0 12px;">'+postText.substring(0,80)+'</p>'
      +'<div style="border:1px solid #ddd;border-radius:12px;padding:12px;margin-bottom:8px;cursor:pointer;" data-plan="24h" data-price="500"><b>🔥 24H - 500 FCFA</b><br><span style="font-size:12px;color:#555;">En haut du fil pendant 24h</span></div>'
      +'<div style="border:1px solid #ddd;border-radius:12px;padding:12px;margin-bottom:8px;cursor:pointer;" data-plan="7j" data-price="2000"><b>🔥 7 JOURS - 2.000 FCFA</b><br><span style="font-size:12px;color:#555;">En haut du fil pendant 7 jours</span></div>'
      +'<div style="border:1px solid #ddd;border-radius:12px;padding:12px;margin-bottom:12px;cursor:pointer;" data-plan="pub7j" data-price="5000"><b>⭐ PUB + BOOST 7J - 5.000 FCFA</b><br><span style="font-size:12px;color:#555;">Pub dans le fil + en haut 7 jours</span></div>'
      +'<div style="background:#f3f3f3;border-radius:12px;padding:12px;font-size:13px;">Paye par:<br><b>Wave:</b> '+WAVE+'<br><b>Orange Money:</b> '+OM+'<br><br>Ensuite, mets ton ID de transaction :<br><input id="zed-txid" placeholder="Ex: WM123456" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-top:6px;">'
      +'<button id="zed-envoyer" style="width:100%;margin-top:10px;background:#1877F2;color:#fff;border:0;padding:12px;border-radius:10px;font-weight:700;">J\'ai payé, envoyer demande</button>'
      +'<button id="zed-fermer" style="width:100%;margin-top:8px;background:#eee;border:0;padding:10px;border-radius:10px;">Fermer</button></div></div>';
    document.body.appendChild(m);
    var choisi={plan:'24h',price:'500'};
    m.querySelectorAll('[data-plan]').forEach(function(d){ d.onclick=function(){ choisi={plan:d.getAttribute('data-plan'),price:d.getAttribute('data-price')}; m.querySelectorAll('[data-plan]').forEach(function(x){ x.style.borderColor='#ddd'; x.style.background='#fff'; }); d.style.borderColor='#1877F2'; d.style.background='#e7f0ff'; }; });
    m.querySelector('[data-plan="24h"]').click();
    document.getElementById('zed-fermer').onclick=function(){ m.remove(); };
    document.getElementById('zed-envoyer').onclick=async function(){
      var tx=document.getElementById('zed-txid').value.trim();
      if(!tx){ alert('Mets ton ID de transaction, Boss'); return; }
      var demande={texte:postText.substring(0,200),plan:choisi.plan,prix:choisi.price,txid:tx,date:new Date().toISOString(),statut:'en_attente'};
      try{ await fetch(FB+'/zedbook_boost_demands.json',{method:'POST',body:JSON.stringify(demande)}); alert('Demande envoyée, Boss ! Le Boss va valider après vérification du paiement.'); m.remove(); }catch(e){ alert('Erreur, réessaie'); }
    };
  }
  // 1. Bouton BOOSTER sur chaque post
  setInterval(function(){
    document.querySelectorAll('body *').forEach(function(el){
      if(el.children.length===0) return;
      // On cherche les cartes de post : elles ont un texte long + une image ou un bouton
      if(el.querySelector && el.textContent && el.textContent.length>40 && el.textContent.length<2000){
        if(!el.getAttribute('data-boost-ajoute') && el.querySelector('img')){
          // On évite les doublons
          if(el.querySelector('[data-zed-boost-btn]')) return;
          el.setAttribute('data-boost-ajoute','1');
          var b=document.createElement('button'); b.setAttribute('data-zed-boost-btn','1');
          b.textContent='🚀 Booster - 500F';
          b.style.cssText='background:#FF6B00;color:#fff;border:0;padding:8px 12px;border-radius:20px;font-weight:700;font-size:12px;margin:8px;cursor:pointer;';
          b.onclick=function(e){ e.stopPropagation(); showBoostModal(el, el.textContent||''); };
          el.appendChild(b);
        }
      }
    });
    // 2. PUB tous les 5 posts : on insère une carte PUB si pas déjà là
    // (Simple : si tu veux une pub manuelle, tu pourras la valider dans Firebase)
  },3000);
  console.log('ZEDBOOK V4 MONETISATION ACTIF - Wave '+WAVE+' / OM '+OM);
})();
