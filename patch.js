// ===== ZEDBOOK PATCH V5 FINAL - POUR DE BON - COMPLETE L'ANCIEN PARAMETRES =====
(function(){
  let MOI=()=>localStorage.getItem('zed_nom')||window.MOI||'Ousmane Coulibaly';
  let MONID=()=>localStorage.getItem('zed_device_id')||'';
  function toast(m){ let d=document.createElement('div'); d.textContent=m; d.style.cssText='position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#000;color:#fff;padding:10px 16px;border-radius:20px;z-index:99999'; document.body.appendChild(d); setTimeout(()=>d.remove(),2500); }

  // --- 0. ON ENLEVE TOUT CE QUI FLOTTE, POUR DE BON ---
  function enleverFlottant(){
    let a=document.getElementById('btnPatchOr'); if(a) a.remove();
    let b=document.getElementById('btnPatch'); if(b) b.remove();
    document.querySelectorAll('button').forEach(x=>{ if(x.textContent.trim()==='Nouveautés' || x.textContent.includes('Nouveautés')) x.remove(); });
  }
  setInterval(enleverFlottant,1000); enleverFlottant();

  // --- 1. PAGE PLEIN ECRAN AVEC FLECHE RETOUR ---
  function ouvrirPage(titre, html){
    let old=document.getElementById('zedPage'); if(old) old.remove();
    let d=document.createElement('div'); d.id='zedPage';
    d.style.cssText='position:fixed;inset:0;background:#fff;z-index:99999;overflow-y:auto';
    d.innerHTML=`<div style="position:sticky;top:0;background:#FFD700;padding:12px;display:flex;align-items:center;gap:10px"><button onclick="document.getElementById('zedPage').remove()" style="border:0;background:#fff;width:36px;height:36px;border-radius:50%;font-size:18px">←</button><b style="font-size:18px">${titre}</b></div><div style="padding:14px">${html||''}</div>`;
    document.body.appendChild(d);
  }
  window.zedPage=ouvrirPage; window.ouvrirPage=ouvrirPage;
  window.zedFermerPage=function(){ let p=document.getElementById('zedPage'); if(p) p.remove(); };

  // --- 2. FIL RAPIDE : CACHE D'ABORD, 5 PAR 5 ---
  let ZB_PAGE=0, ZB_SIZE=5, ZB_LOADING=false, ZB_FIN=false;
  window.chargerGlobal=async function(reset){
    let box=document.getElementById('listePosts'); if(!box) return;
    if(reset){ ZB_PAGE=0; ZB_FIN=false; }
    if(ZB_LOADING||ZB_FIN) return; ZB_LOADING=true;
    if(ZB_PAGE===0){
      try{
        let cache=localStorage.getItem('zb_cache_posts');
        if(cache){
          let posts=JSON.parse(cache);
          if(posts.length && typeof window.postHTML==='function') box.innerHTML=posts.slice(0,5).map(p=>window.postHTML(p,[],[],[],[],[],[],[],[])).join('');
        } else {
          box.innerHTML='<div style="padding:12px"><div style="height:90px;background:#eee;border-radius:12px;margin-bottom:10px"></div><div style="height:90px;background:#eee;border-radius:12px"></div></div>';
        }
      }catch(e){}
    }
    try{
      let client=window.supabaseClient; if(!client){ ZB_LOADING=false; return; }
      if(typeof window.enregistrerUtilisateur==='function') window.enregistrerUtilisateur();
      let from=ZB_PAGE*ZB_SIZE, to=from+ZB_SIZE-1;
      let r=await client.from('posts').select('id,author,author_name,content,media_url,image_url,created_at,is_story,views').order('created_at',{ascending:false}).range(from,to);
      if(r.error) throw r.error;
      let posts=r.data||[];
      if(posts.length<ZB_SIZE) ZB_FIN=true;
      if(posts.length===0){ ZB_LOADING=false; return; }
      if(ZB_PAGE===0) localStorage.setItem('zb_cache_posts', JSON.stringify(posts));
      let ids=posts.map(p=>p.id);
      let [likesR,comR]=await Promise.all([
        client.from('likes').select('post_id,user_phone').in('post_id',ids),
        client.from('commentaires').select('id,post_id,author,content,created_at').in('post_id',ids).order('created_at',{ascending:true}).limit(50)
      ]);
      let html='';
      if(typeof window.postHTML==='function'){
        let feed=posts.filter(p=>!p.is_story);
        html=feed.map(p=>window.postHTML(p,likesR.data||[],[],comR.data||[],[],[],[],[],[])).join('');
      } else { html=posts.map(p=>'<div class="post"><b>'+(p.author_name||'')+'</b><p>'+(p.content||'')+'</p></div>').join(''); }
      if(ZB_PAGE===0) box.innerHTML=html; else box.innerHTML+=html;
      ZB_PAGE++;
    }catch(e){ ZB_LOADING=false; return; }
    ZB_LOADING=false;
  };
  window.addEventListener('scroll',()=>{ if(window.innerHeight+window.scrollY>document.body.scrollHeight-800) window.chargerGlobal(false); });
  setTimeout(()=>window.chargerGlobal(true),300);

  // --- 3. VERROU : LE CONTENU NE PART PLUS ---
  let ZB_DERNIER_BON='';
  setInterval(()=>{
    let box=document.getElementById('listePosts'); if(!box) return;
    if(box.innerHTML.length>200 && !box.innerHTML.includes('canceling') && !box.innerHTML.includes('Erreur :')){
      ZB_DERNIER_BON=box.innerHTML; try{ localStorage.setItem('zb_dernier_bon',ZB_DERNIER_BON); }catch(e){}
    }
    if(box.innerHTML.includes('canceling') || box.innerHTML.includes('Erreur :') || box.innerHTML.includes('statement timeout')){
      let bon=ZB_DERNIER_BON || localStorage.getItem('zb_dernier_bon') || '';
      if(bon) box.innerHTML=bon;
    }
  },800);

  // --- 4. SECURITE POST : NE PAS SUPPRIMER LE POST D'UN AUTRE ---
  let OLD_SUPPR=window.supprimerCible;
  window.supprimerCible=async function(){
    try{
      let c=window.menuCible; if(c && window.supabaseClient){
        let table=c.type==='post'?'posts':c.type==='commentaire'?'commentaires':'reponses';
        let v=await window.supabaseClient.from(table).select('author,author_name,user_phone').eq('id',c.id).single();
        if(v.data && v.data.author!==MOI() && v.data.author_name!==MOI() && v.data.user_phone!==MONID()){ alert('Tu ne peux pas supprimer la publication d\'un autre. Tu peux juste Masquer ou Bloquer.'); if(window.fermerMenuDore) window.fermerMenuDore(); return; }
      }
    }catch(e){}
    if(OLD_SUPPR) return OLD_SUPPR();
  };

  // --- 5. COMPLETER L'ANCIEN PARAMETRES, C'EST TOUT - SANS TITRE NOUVEAUTE ---
  function injecterDansParametres(){
    document.querySelectorAll('.sheet').forEach(s=>{
      if(s.innerHTML.includes('Confidentialité') && !s.dataset.patchInject){
        s.dataset.patchInject='1';
        let div=document.createElement('div');
        div.style.cssText='display:flex;flex-direction:column;gap:8px;margin-top:12px;border-top:2px solid #FFD700;padding-top:12px';
        div.innerHTML=`
          <button onclick="zedInstaller()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📲 Installer l'app</button>
          <button onclick="zedCopierLien()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🔗 Copier le lien</button>
          <button onclick="zedOuvrir('Marketplace')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🛒 Marketplace</button>
          <button onclick="zedOuvrir('Espace pub')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📢 Espace pub</button>
          <button onclick="zedOuvrir('Abonnement')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">⭐ Abonnement</button>
          <button onclick="zedOuvrir('Événements')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📅 Événements</button>
          <button onclick="zedOuvrir('Messenger Kids')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🧒 Messenger Kids</button>
          <button onclick="zedOuvrir('Gestionnaire des publicités')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📊 Gestionnaire des publicités</button>
          <button onclick="zedOuvrir('Page')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📄 Page</button>
          <button onclick="zedOuvrir('WhatsApp')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">💚 WhatsApp</button>
          <button onclick="zedCreerGroupe()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">👥 Créer un groupe</button>
          <hr><b>Mon mur</b>
          <button onclick="zedProfil()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">👤 Informations personnelles</button>
          <button onclick="zedOuvrir('Photos')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📸 Photos</button>
          <button onclick="zedOuvrir('Vidéos')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🎥 Vidéos</button>
          <button onclick="zedOuvrir('Dossiers')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📁 Dossiers</button>
          <button onclick="zedOuvrir('Album')" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🖼️ Album</button>
          <button onclick="zedAmis()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🔍 Rechercher des amis</button>
          <button onclick="zedInviter()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">✉️ Inviter des amis</button>
          <button onclick="zedAmisEnLigne()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🟢 Amis en ligne</button>
          <hr><b>Sécurité</b>
          <button onclick="zedVerifEmpreinte()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🔐 Clé de sécurité - Empreinte</button>
          <button onclick="zed2Etapes()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">🛡️ Vérification en 2 étapes</button>
          <button onclick="zedDemanderOTP()" style="padding:12px;border-radius:10px;border:1px solid #ddd;background:#fff;text-align:left">📱 Confirmer par code</button>
        `;
        s.appendChild(div);
      }
    });
  }
  setInterval(injecterDansParametres,1000); injecterDansParametres();

  // --- 6. PAGES ---
  window.zedInstaller=function(){ ouvrirPage('Installer l\'app', `<p>Voulez-vous installer l'app ?</p><button onclick="if(window.deferredPrompt) window.deferredPrompt.prompt(); zedFermerPage();" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Oui</button><br><br><button onclick="zedFermerPage()" style="width:100%;padding:14px;background:#fff;border:1px solid #ddd;border-radius:12px">Annulé</button>`); };
  window.zedCopierLien=function(){ navigator.clipboard.writeText(location.href).then(()=>toast('Lien copié')); };
  window.zedOuvrir=function(nom){
    if(nom==='Marketplace') ouvrirPage('Marketplace', `<input placeholder="Rechercher..." style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><div style="border:1px solid #eee;border-radius:12px;padding:12px">🛒 Article 1<br><b>10 000 F</b></div><br><button style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">+ Publier un article</button>`);
    else if(nom==='Photos') ouvrirPage('Photos', `<p>Tes photos</p><p style="color:#888">Aucune photo pour le moment.</p>`);
    else if(nom==='Vidéos') ouvrirPage('Vidéos', `<p>Tes vidéos</p><p style="color:#888">Aucune vidéo pour le moment.</p>`);
    else if(nom==='Dossiers') ouvrirPage('Dossiers', `<p>Mes dossiers</p><button style="width:100%;padding:12px;background:#FFD700;border:0;border-radius:10px">+ Créer un dossier</button>`);
    else if(nom==='Album') ouvrirPage('Album', `<p>Tes albums</p><p style="color:#888">Aucun album pour le moment.</p>`);
    else if(nom==='Espace pub') ouvrirPage('Espace pub', `<input placeholder="Titre de la pub" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedFermerPage()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Publier la publicité</button>`);
    else if(nom==='Abonnement') ouvrirPage('Abonnement', `<div style="border:2px solid #FFD700;border-radius:12px;padding:14px"><b>Gratuit</b><br>0 F / mois</div><br><div style="border:1px solid #ddd;border-radius:12px;padding:14px"><b>Premium</b><br>2 000 F / mois</div>`);
    else if(nom==='Événements') ouvrirPage('Événements', `<p>Événements près de chez toi</p><div style="border:1px solid #eee;border-radius:12px;padding:12px">📅 Concert - Abidjan<br><small>Samedi, 20h</small></div>`);
    else if(nom==='Messenger Kids') ouvrirPage('Messenger Kids', `<p>Espace sécurisé pour les enfants, contrôlé par les parents.</p><button style="width:100%;padding:12px;background:#FFD700;border:0;border-radius:10px">Ajouter un enfant</button>`);
    else if(nom==='Gestionnaire des publicités') ouvrirPage('Gestionnaire des publicités', `<p>Tes publicités</p><p style="color:#888">Aucune publicité pour le moment.</p>`);
    else if(nom==='Page') ouvrirPage('Page', `<input placeholder="Nom de la Page" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedFermerPage()" style="width:100%;padding:12px;background:#FFD700;border:0;border-radius:10px">Créer</button>`);
    else if(nom==='WhatsApp') ouvrirPage('WhatsApp', `<a href="https://wa.me/2250700000000" style="display:block;text-align:center;padding:14px;background:#25D366;color:#fff;border-radius:12px;text-decoration:none;font-weight:900">Ouvrir WhatsApp</a>`);
    else ouvrirPage(nom, `<p>${nom}</p>`);
  };
  window.zedProfil=function(){
    ouvrirPage('Informations personnelles', `
      <label>Nom</label><input id="zpNom" value="${localStorage.getItem('zed_nom')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Prénoms</label><input id="zpPrenom" value="${localStorage.getItem('zed_prenom')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Âge</label><input id="zpAge" type="number" value="${localStorage.getItem('zed_age')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Formation</label><input id="zpFormation" value="${localStorage.getItem('zed_formation')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Domaine</label><input id="zpDomaine" value="${localStorage.getItem('zed_domaine')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Pays</label><input id="zpPays" value="${localStorage.getItem('zed_pays')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Région</label><input id="zpRegion" value="${localStorage.getItem('zed_region')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Ville</label><input id="zpVille" value="${localStorage.getItem('zed_ville')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Langues</label><input id="zpLangues" value="${localStorage.getItem('zed_langues')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Famille</label><input id="zpFamille" value="${localStorage.getItem('zed_famille')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Situation matrimoniale</label><input id="zpSit" value="${localStorage.getItem('zed_situation')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <label>Résidence</label><input id="zpRes" value="${localStorage.getItem('zed_residence')||''}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #ddd;margin-bottom:8px">
      <button onclick="localStorage.setItem('zed_nom',document.getElementById('zpNom').value);localStorage.setItem('zed_prenom',document.getElementById('zpPrenom').value);localStorage.setItem('zed_age',document.getElementById('zpAge').value);localStorage.setItem('zed_formation',document.getElementById('zpFormation').value);localStorage.setItem('zed_domaine',document.getElementById('zpDomaine').value);localStorage.setItem('zed_pays',document.getElementById('zpPays').value);localStorage.setItem('zed_region',document.getElementById('zpRegion').value);localStorage.setItem('zed_ville',document.getElementById('zpVille').value);localStorage.setItem('zed_langues',document.getElementById('zpLangues').value);localStorage.setItem('zed_famille',document.getElementById('zpFamille').value);localStorage.setItem('zed_situation',document.getElementById('zpSit').value);localStorage.setItem('zed_residence',document.getElementById('zpRes').value);zedFermerPage();" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Enregistrer</button>
    `);
  };
  window.zedAmis=function(){ ouvrirPage('Rechercher des amis', `<input placeholder="Nom de l'ami..." style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><div style="border:1px solid #eee;border-radius:12px;padding:12px">Aïcha Diallo<br><button style="padding:8px 14px;background:#FFD700;border:0;border-radius:8px;margin-top:6px">Ajouter</button></div>`); };
  window.zedInviter=function(){ ouvrirPage('Inviter des amis', `<input placeholder="E-mail ou numéro" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedFermerPage()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Envoyer l'invitation</button>`); };
  window.zedAmisEnLigne=function(){ ouvrirPage('Amis en ligne', `<p><b>5</b> amis en ligne</p><div style="border:1px solid #eee;border-radius:12px;padding:12px">🟢 Aïcha Diallo</div><br><div style="border:1px solid #eee;border-radius:12px;padding:12px">🟢 Moussa Koné</div>`); };

  // --- 7. OTP + 2 ETAPES + EMPREINTE ---
  window.zedDemanderOTP=function(){
    ouvrirPage('Confirmation par code', `<p>Entre ton e-mail ou ton numéro, on t'envoie un code :</p><input id="zedOtpContact" placeholder="E-mail ou +225..." style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedEnvoyerOTP()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Envoyer le code</button><br><br><input id="zedOtpCode" placeholder="Code à 6 chiffres" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedVerifierOTP()" style="width:100%;padding:14px;background:#000;color:#fff;border:0;border-radius:12px;font-weight:900">Vérifier</button>`);
  };
  window.zedEnvoyerOTP=async function(){
    let contact=document.getElementById('zedOtpContact').value.trim(); if(!contact){ toast('Entre ton contact'); return; }
    try{
      let client=window.supabaseClient;
      let res=contact.includes('@')?await client.auth.signInWithOtp({email:contact}):await client.auth.signInWithOtp({phone:contact.startsWith('+')?contact:'+225'+contact.replace(/^0/,'')});
      if(res.error) toast(res.error.message); else toast('Code envoyé à '+contact);
    }catch(e){ toast(e.message); }
  };
  window.zedVerifierOTP=async function(){
    let contact=document.getElementById('zedOtpContact').value.trim(); let code=document.getElementById('zedOtpCode').value.trim();
    try{
      let client=window.supabaseClient;
      let v=await client.auth.verifyOtp({email:contact.includes('@')?contact:undefined, phone:contact.includes('@')?undefined:(contact.startsWith('+')?contact:'+225'+contact.replace(/^0/,'')), token:code, type:contact.includes('@')?'email':'sms'});
      if(v.error) toast('Code incorrect'); else { toast('Confirmé, bienvenue'); localStorage.setItem('zed_verified','1'); zedFermerPage(); }
    }catch(e){ toast(e.message); }
  };
  window.zed2Etapes=function(){ window.zedDemanderOTP(); };
  window.zedVerifEmpreinte=function(){ ouvrirPage('Clé de sécurité', `<p>Utilise ton empreinte digitale ou Face ID pour sécuriser ton compte.</p><button onclick="zedLancerEmpreinte()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Activer l'empreinte</button>`); };
  window.zedLancerEmpreinte=async function(){
    try{
      if(!window.PublicKeyCredential){ toast('Ton téléphone ne supporte pas l\'empreinte'); window.zedDemanderOTP(); return; }
      let credId=localStorage.getItem('zed_cred_id');
      let challenge=new Uint8Array(32); window.crypto.getRandomValues(challenge);
      if(!credId){
        let cred=await navigator.credentials.create({publicKey:{challenge, rp:{name:'Zedbook'}, user:{id:new Uint8Array([1,2,3,4]), name:MOI(), displayName:MOI()}, pubKeyCredParams:[{alg:-7,type:'public-key'},{alg:-257,type:'public-key'}], authenticatorSelection:{authenticatorAttachment:'platform', userVerification:'required'}, timeout:60000}});
        localStorage.setItem('zed_cred_id', btoa(String.fromCharCode(...new Uint8Array(cred.rawId))));
        toast('Empreinte enregistrée'); zedFermerPage();
      } else {
        let raw=Uint8Array.from(atob(credId),c=>c.charCodeAt(0));
        await navigator.credentials.get({publicKey:{challenge, allowCredentials:[{id:raw,type:'public-key'}], userVerification:'required', timeout:60000}});
        toast('Empreinte vérifiée, bienvenue'); zedFermerPage();
      }
    }catch(e){ toast('Empreinte annulée'); }
  };

  // --- 8. STORY : UNE PERSONNE = UNE VUE ---
  window.zedVoirStory=async function(postId){
    try{
      let client=window.supabaseClient; if(!client) return;
      let device=localStorage.getItem('zed_device_id')||'anon';
      let deja=await client.from('vues').select('*').eq('post_id',postId).eq('user_phone',device).single();
      if(!deja.data) await client.from('vues').insert([{post_id:postId, user_phone:device, viewer_name:MOI(), created_at:new Date().toISOString()}]);
    }catch(e){}
  };
  document.addEventListener('click',function(e){
    let s=e.target.closest('[data-story-id], .storyItem, .story-item');
    if(s && s.dataset.storyId) window.zedVoirStory(s.dataset.storyId);
  });
  window.zedChargerStories=async function(){
    try{
      let client=window.supabaseClient; if(!client) return;
      let r=await client.from('posts').select('id,author,author_name,media_url,image_url,created_at').eq('is_story',true).order('created_at',{ascending:false}).limit(6);
      if(r.data && r.data.length){ window.stories=r.data; if(typeof window.afficherStories==='function') window.afficherStories(); }
    }catch(e){}
  };
  setTimeout(()=>window.zedChargerStories(),600);

  // --- 9. PHOTOS : PLUS JAMAIS DE BASE64 DE 5 MEGA, ON COMPRESSE ---
  window.zedCompresserPhoto=function(file){
    return new Promise((res)=>{
      if(file.size < 300000){ res(file); return; }
      let img=new Image(); let url=URL.createObjectURL(file);
      img.onload=()=>{
        let c=document.createElement('canvas'); let max=1200; let w=img.width, h=img.height;
        if(w>max){ h=h*max/w; w=max; }
        if(h>max){ w=w*max/h; h=max; }
        c.width=w; c.height=h; c.getContext('2d').drawImage(img,0,0,w,h);
        c.toBlob(b=>{ res(new File([b], file.name, {type:'image/jpeg'})); }, 'image/jpeg', 0.7);
      };
      img.src=url;
    });
  };

  // --- 10. OEIL PARTOUT POUR MOT DE PASSE ---
  setInterval(()=>{
    document.querySelectorAll('input[type="password"]').forEach(inp=>{
      if(inp.dataset.oeil) return; inp.dataset.oeil='1';
      let span=document.createElement('span'); span.textContent='👁️';
      span.style.cssText='cursor:pointer;margin-left:6px;font-size:20px';
      span.onclick=()=>{ inp.type=inp.type==='password'?'text':'password'; };
      if(inp.parentNode) inp.parentNode.appendChild(span);
    });
  },1000);

  // --- 11. GROUPES : CREATEUR SEUL, IL PEUT AJOUTER DES ADMINS ---
  window.zedCreerGroupe=function(){
    ouvrirPage('Créer un groupe', `<input id="zedNomGroupe" placeholder="Nom du groupe" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedSauverGroupe()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Créer</button>`);
  };
  window.zedSauverGroupe=function(){
    let nom=document.getElementById('zedNomGroupe').value.trim(); if(!nom){ toast('Entre le nom'); return; }
    let groupes=JSON.parse(localStorage.getItem('zed_groupes')||'[]');
    groupes.push({nom, createur:MOI(), createur_id:MONID(), admins:[]});
    localStorage.setItem('zed_groupes',JSON.stringify(groupes));
    toast('Groupe créé, seul toi peux le modifier'); zedFermerPage();
  };
  window.zedModifierGroupe=function(nom){
    let groupes=JSON.parse(localStorage.getItem('zed_groupes')||'[]');
    let g=groupes.find(x=>x.nom===nom);
    if(!g){ toast('Groupe introuvable'); return; }
    if(g.createur!==MOI() && g.createur_id!==MONID() && !(g.admins||[]).includes(MOI())){ alert('Seul le créateur du groupe peut modifier son groupe.'); return; }
    ouvrirPage('Modifier le groupe', `<input id="zedNvGroupe" value="${g.nom}" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedSauverModifGroupe('${g.nom}')" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Enregistrer</button><br><br><button onclick="zedAjouterAdminPage('${g.nom}')" style="width:100%;padding:14px;background:#fff;border:1px solid #ddd;border-radius:12px">+ Ajouter un admin</button>`);
  };
  window.zedSauverModifGroupe=function(ancien){
    let nv=document.getElementById('zedNvGroupe').value.trim();
    let groupes=JSON.parse(localStorage.getItem('zed_groupes')||'[]');
    let g=groupes.find(x=>x.nom===ancien); if(g) g.nom=nv;
    localStorage.setItem('zed_groupes',JSON.stringify(groupes));
    toast('Groupe modifié'); zedFermerPage();
  };
  window.zedAjouterAdminPage=function(nomGroupe){
    ouvrirPage('Ajouter un admin', `<input id="zedNomAdmin" placeholder="Nom de l'admin" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedSauverAdmin('${nomGroupe}')" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Ajouter</button>`);
  };
  window.zedSauverAdmin=function(nomGroupe){
    let groupes=JSON.parse(localStorage.getItem('zed_groupes')||'[]');
    let g=groupes.find(x=>x.nom===nomGroupe);
    if(!g) return;
    if(g.createur!==MOI() && g.createur_id!==MONID()){ alert('Seul le créateur peut ajouter un admin.'); return; }
    let nom=document.getElementById('zedNomAdmin').value.trim();
    g.admins=g.admins||[]; g.admins.push(nom);
    localStorage.setItem('zed_groupes',JSON.stringify(groupes));
    toast('Admin ajouté par le créateur'); zedFermerPage();
  };

  // --- 12. ... DEVANT CHAQUE COMMENTAIRE ET CHAQUE REPONSE ---
  function ajouterTroisPoints(){
    document.querySelectorAll('.commentaire, .com, .reponse, .rep, [data-comment-id], [data-reponse-id]').forEach(el=>{
      if(el.dataset.hasDots) return; el.dataset.hasDots='1';
      let btn=document.createElement('button');
      btn.textContent='...';
      btn.style.cssText='border:0;background:transparent;font-size:20px;font-weight:900;cursor:pointer;padding:2px 8px;float:right';
      btn.onclick=(e)=>{
        e.stopPropagation();
        let id=el.dataset.commentId || el.dataset.reponseId || el.dataset.id || '';
        let type=el.classList.contains('reponse')||el.classList.contains('rep')||el.dataset.reponseId?'reponse':'commentaire';
        ouvrirMenuCommentaire(e, type, id, el);
      };
      el.appendChild(btn);
    });
  }
  setInterval(ajouterTroisPoints,1000);
  function ouvrirMenuCommentaire(e, type, id, el){
    let old=document.getElementById('zedMenuCom'); if(old) old.remove();
    let d=document.createElement('div'); d.id='zedMenuCom';
    d.style.cssText='position:fixed;z-index:99999;background:#fff;border-radius:14px;box-shadow:0 5px 20px #0005;padding:8px;width:220px;border:1px solid #FFD700';
    let x=e.clientX||100, y=e.clientY||100;
    if(x>window.innerWidth-240) x=window.innerWidth-240;
    d.style.left=x+'px'; d.style.top=y+'px';
    d.innerHTML=`
      <button onclick="zedModifierCom()" style="width:100%;padding:11px;border:0;background:#fff;text-align:left;border-radius:8px">✏️ Modifier</button>
      <button onclick="zedSupprimerCom()" style="width:100%;padding:11px;border:0;background:#fff;text-align:left;border-radius:8px">🗑️ Supprimer</button>
      <button onclick="zedMasquerCom()" style="width:100%;padding:11px;border:0;background:#fff;text-align:left;border-radius:8px">🙈 Masquer</button>
      <button onclick="zedBloquerCom()" style="width:100%;padding:11px;border:0;background:#fff;text-align:left;border-radius:8px">🚫 Bloquer</button>
      <button onclick="zedCopierCom()" style="width:100%;padding:11px;border:0;background:#fff;text-align:left;border-radius:8px">🔗 Copier</button>
      <button onclick="document.getElementById('zedMenuCom').remove()" style="width:100%;padding:11px;border:0;background:#FFD700;text-align:center;border-radius:8px;font-weight:900">Fermer</button>
    `;
    document.body.appendChild(d);
    window.zedMenuComEl=el; window.zedMenuComType=type; window.zedMenuComId=id;
    setTimeout(()=>{ document.addEventListener('click',function fermer(ev){ if(!ev.target.closest('#zedMenuCom')){ let m=document.getElementById('zedMenuCom'); if(m) m.remove(); document.removeEventListener('click',fermer); } }); },100);
  }
  window.zedModifierCom=function(){
    let el=window.zedMenuComEl; if(!el){ toast('Commentaire introuvable'); return; }
    let texte=el.innerText.replace('...','').trim();
    ouvrirPage('Modifier', `<textarea id="zedEditCom" style="width:100%;height:100px;padding:12px;border-radius:10px;border:1px solid #ddd">${texte}</textarea><br><br><button onclick="zedSauverCom()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Enregistrer</button>`);
    let m=document.getElementById('zedMenuCom'); if(m) m.remove();
  };
  window.zedSauverCom=async function(){
    let nv=document.getElementById('zedEditCom').value.trim();
    let type=window.zedMenuComType, id=window.zedMenuComId, el=window.zedMenuComEl;
    if(id && window.supabaseClient){
      let table=type==='commentaire'?'commentaires':'reponses';
      let r=await window.supabaseClient.from(table).update({content:nv}).eq('id',id);
      if(r.error){ toast('Tu ne peux modifier que ton propre commentaire'); return; }
    }
    if(el) el.innerHTML=el.innerHTML.replace(el.innerText, nv);
    toast('Modifié'); zedFermerPage();
  };
  window.zedSupprimerCom=async function(){
    if(!confirm('Supprimer ce commentaire ?')) return;
    let type=window.zedMenuComType, id=window.zedMenuComId, el=window.zedMenuComEl;
    if(id && window.supabaseClient){
      let table=type==='commentaire'?'commentaires':'reponses';
      let v=await window.supabaseClient.from(table).select('author,author_name,user_phone').eq('id',id).single();
      if(v.data && v.data.author!==MOI() && v.data.author_name!==MOI() && v.data.user_phone!==MONID()){ alert('Tu ne peux pas supprimer le commentaire d\'un autre. Tu peux juste Masquer ou Bloquer.'); let m=document.getElementById('zedMenuCom'); if(m) m.remove(); return; }
      let r=await window.supabaseClient.from(table).delete().eq('id',id);
      if(r.error){ toast('Erreur suppression'); return; }
    }
    if(el) el.remove();
    let m=document.getElementById('zedMenuCom'); if(m) m.remove();
    toast('Supprimé');
  };
  window.zedMasquerCom=function(){ let el=window.zedMenuComEl; if(el) el.style.display='none'; let m=document.getElementById('zedMenuCom'); if(m) m.remove(); toast('Masqué'); };
  window.zedBloquerCom=function(){ let m=document.getElementById('zedMenuCom'); if(m) m.remove(); toast('Bloqué'); };
  window.zedCopierCom=function(){ let el=window.zedMenuComEl; if(el) navigator.clipboard.writeText(el.innerText.replace('...','')).then(()=>toast('Copié')); let m=document.getElementById('zedMenuCom'); if(m) m.remove(); };
  let zedLongTimer=null;
  document.addEventListener('touchstart',function(e){
    let el=e.target.closest('.commentaire, .com, .reponse, .rep');
    if(!el) return;
    zedLongTimer=setTimeout(()=>{ ouvrirMenuCommentaire(e, 'commentaire', '', el); },600);
  });
  document.addEventListener('touchend',function(){ if(zedLongTimer) clearTimeout(zedLongTimer); });

  window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); window.deferredPrompt=e; });
})();
