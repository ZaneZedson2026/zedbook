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
})();
// PATCH V2 - VUES SANS ID + ABIDJAN EN DOUBLE
(function(){
  var ZED_FB="https://zana-market-default-rtdb.firebaseio.com";
  var monId=localStorage.getItem('zedbook_user_id');
  if(!monId){ monId='u_'+Date.now()+'_'+Math.floor(Math.random()*999999); localStorage.setItem('zedbook_user_id',monId); }
  function idDuPost(el){
    // On fabrique un ID avec le texte + l'image, même sans data-post-id
    var txt=(el.textContent||'').substring(0,80);
    var img=el.querySelector('img'); var src=img?img.src.substring(img.src.length-30):'';
    var brut=txt+'|'+src;
    var h=0; for(var i=0;i<brut.length;i++){ h=((h*31)+brut.charCodeAt(i))>>>0; }
    return 'post_'+h;
  }
  function cle(id){ return encodeURIComponent(id); }
  async function compter(pid){
    if(localStorage.getItem('zedbook_vu_'+pid)==='1') return;
    localStorage.setItem('zedbook_vu_'+pid,'1');
    try{ await fetch(ZED_FB+'/zedbook_vues/'+cle(pid)+'/'+monId+'.json',{method:'PUT',body:JSON.stringify(1)}); }catch(e){}
  }
  async function lire(pid){
    try{ var r=await fetch(ZED_FB+'/zedbook_vues/'+cle(pid)+'.json'); var v=await r.json(); if(!v) return 0; return Object.keys(v).length; }catch(e){ return 0; }
  }
  async function maj(){
    // 1. ABIDJAN EN DOUBLE : on enlève le 2ème
    document.querySelectorAll('*').forEach(function(x){
      if(x.children.length===0){
        var t=x.textContent||'';
        if(t.indexOf('Abidjan')!==-1 && t.indexOf('Abidjan', t.indexOf('Abidjan')+1)!==-1){
          // On garde 1 seul Abidjan
          x.textContent=t.replace('📍 Abidjan 📍 Abidjan','📍 Abidjan').replace('Abidjan  Abidjan','Abidjan');
        }
      }
    });
    // 2. VUES : posts + stories
    var els=document.querySelectorAll('.post, [class*="post"], [class*="story"]');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      var pid=idDuPost(el);
      el.setAttribute('data-zed-pid',pid);
      var nb=await lire(pid);
      // On met à jour le 👁️ 0 dans cet élément
      var txtHtml=el.innerHTML;
      // On ne touche pas si déjà bon, sinon on remplace le compteur visible
      el.querySelectorAll('span, small, div').forEach(function(s){
        if(s.children.length===0){
          var st=(s.textContent||'').trim();
          if(st.indexOf('👁')===0 || st.indexOf('👁')!==-1 && st.length<12){
            s.textContent=s.textContent.replace(/👁️?\s*\d+/, '👁️ '+nb).replace(/👁\s*\d+/, '👁️ '+nb);
            if(s.textContent.indexOf('👁')===-1) s.textContent='👁️ '+nb;
          }
        }
      });
    }
  }
  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ var pid=idDuPost(en.target); compter(pid); setTimeout(maj,500); } });
  },{threshold:0.4});
  setInterval(function(){
    document.querySelectorAll('.post, [class*="post"], [class*="story"]').forEach(function(p){
      if(!p.getAttribute('data-zed-surveille2')){ p.setAttribute('data-zed-surveille2','1'); obs.observe(p); }
    });
    maj();
  },3000);
  maj();
})();
