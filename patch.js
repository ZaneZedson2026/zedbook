// ===== ZEDBOOK PATCH V4 FINAL - PROPRE - COMME FACEBOOK =====
(function(){
  let MOI=()=>localStorage.getItem('zed_nom')||window.MOI||'Ousmane Coulibaly';
  let MONID=()=>localStorage.getItem('zed_device_id')||'';
  function toast(m){ let d=document.createElement('div'); d.textContent=m; d.style.cssText='position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#000;color:#fff;padding:10px 16px;border-radius:20px;z-index:99999'; document.body.appendChild(d); setTimeout(()=>d.remove(),2500); }

  // --- 1. ICONE OR EN BAS A DROITE, ELLE OUVRE LE PARAMETRES NORMAL ---
  function creerIcone(){
    let old=document.getElementById('btnPatch'); if(old) old.remove();
    document.querySelectorAll('button').forEach(b=>{ if(b.textContent.includes('Nouveautés')) b.remove(); });
    if(document.getElementById('btnPatchOr')) return;
    let b=document.createElement('button'); b.id='btnPatchOr'; b.innerHTML='⭐';
    b.style.cssText='position:fixed;bottom:95px;right:12px;z-index:9999;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#FFD700,#FFA500);border:2px solid #000;font-size:19px;cursor:pointer;box-shadow:0 3px 10px #0004';
    b.onclick=()=>{
      if(typeof window.ouvrirSheet==='function'){ window.ouvrirSheet('sheetParametres'); }
      else { document.querySelectorAll('.sheet').forEach(s=>s.style.display='none'); let p=document.getElementById('sheetParametres'); if(p) p.style.display='block'; else ouvrirPage('Paramètres'); }
    };
    document.body.appendChild(b);
  }
  setInterval(creerIcone,1000); creerIcone();

  // --- 2. UNE SEULE FONCTION POUR OUVRIR LES PAGES PLEIN ECRAN ---
  function ouvrirPage(titre, html){
    let old=document.getElementById('zedPage'); if(old) old.remove();
    let d=document.createElement('div'); d.id='zedPage';
    d.style.cssText='position:fixed;inset:0;background:#fff;z-index:99999;overflow-y:auto';
    d.innerHTML=`<div style="position:sticky;top:0;background:#FFD700;padding:12px;display:flex;align-items:center;gap:10px"><button onclick="document.getElementById('zedPage').remove()" style="border:0;background:#fff;width:36px;height:36px;border-radius:50%;font-size:18px">←</button><b style="font-size:18px">${titre}</b></div><div style="padding:14px">${html||''}</div>`;
    document.body.appendChild(d);
  }
  window.zedPage=ouvrirPage; window.ouvrirPage=ouvrirPage;
  window.zedFermerPage=function(){ let p=document.getElementById('zedPage'); if(p) p.remove(); };

  // --- 3. CHARGEMENT : CACHE D'ABORD, 5 POSTS, JAMAIS TOUT ---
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
    }catch(e){ setTimeout(()=>{ ZB_LOADING=false; },1000); ZB_LOADING=false; return; }
    ZB_LOADING=false;
  };
  window.addEventListener('scroll',()=>{ if(window.innerHeight+window.scrollY>document.body.scrollHeight-800) window.chargerGlobal(false); });
  setTimeout(()=>window.chargerGlobal(true),300);

  // --- 4. VERROU : LE CONTENU NE PART PLUS ---
  let ZB_DERNIER_BON='';
  setInterval(()=>{
    let box=document.getElementById('listePosts'); if(!box) return;
    if(box.innerHTML.length>200 && !box.innerHTML.includes('canceling') && !box.innerHTML.includes('Erreur :')){
      ZB_DERNIER_BON=box.innerHTML;
      try{ localStorage.setItem('zb_dernier_bon',ZB_DERNIER_BON); }catch(e){}
    }
    if(box.innerHTML.includes('canceling') || box.innerHTML.includes('Erreur :') || box.innerHTML.includes('statement timeout')){
      let bon=ZB_DERNIER_BON || localStorage.getItem('zb_dernier_bon') || '';
      if(bon) box.innerHTML=bon;
    }
  },800);

  // --- 5. SECURITE : NE PAS SUPPRIMER LE POST D'UN AUTRE ---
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

  // --- 6. ELEMENTS DIRECTEMENT DANS LE PARAMETRES NORMAL, SANS TITRE NOUVEAUTE ---
  function injecterDansParametres(){
    let sheets=document.querySelectorAll('.sheet');
    sheets.forEach(s=>{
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

  // --- 7. PAGES ---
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

  // --- 8. STORY DEDANS ---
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

  // --- 9. PHOTOS : PLUS JAMAIS DE BASE64 DE 5 MEGA ---
  // Si quelqu'un choisit une photo trop grosse, on la compresse avant de l'envoyer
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
  window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); window.deferredPrompt=e; });
})();
