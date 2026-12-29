// ===== ZEDBOOK PATCH V7 FINAL - TOUT COMME FACEBOOK =====
(function(){
  let MOI=()=>localStorage.getItem('zed_nom')||window.MOI||'Ousmane Coulibaly';
  let MONID=()=>localStorage.getItem('zed_device_id')||'';
  function toast(m){ let d=document.createElement('div'); d.textContent=m; d.style.cssText='position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#000;color:#fff;padding:10px 16px;border-radius:20px;z-index:99999'; document.body.appendChild(d); setTimeout(()=>d.remove(),2500); }

  // --- 0. PLUS RIEN QUI FLOTTE ---
  function enleverFlottant(){
    let a=document.getElementById('btnPatchOr'); if(a) a.remove();
    let b=document.getElementById('btnPatch'); if(b) b.remove();
    document.querySelectorAll('button').forEach(x=>{ if(x.textContent.trim()==='Nouveautés') x.remove(); });
  }
  setInterval(enleverFlottant,1000); enleverFlottant();

  // --- 1. PAGE PLEIN ECRAN ---
  function ouvrirPage(titre, html){
    let old=document.getElementById('zedPage'); if(old) old.remove();
    let d=document.createElement('div'); d.id='zedPage';
    d.style.cssText='position:fixed;inset:0;background:#fff;z-index:99999;overflow-y:auto';
    d.innerHTML=`<div style="position:sticky;top:0;background:#FFD700;padding:12px;display:flex;align-items:center;gap:10px"><button onclick="document.getElementById('zedPage').remove()" style="border:0;background:#fff;width:36px;height:36px;border-radius:50%;font-size:18px">←</button><b style="font-size:18px">${titre}</b></div><div style="padding:14px">${html||''}</div>`;
    document.body.appendChild(d);
  }
  window.zedPage=ouvrirPage; window.ouvrirPage=ouvrirPage;
  window.zedFermerPage=function(){ let p=document.getElementById('zedPage'); if(p) p.remove(); };

  // --- 2. AUTHENTIFICATION COMME FACEBOOK : UN COMPTE = UN E-MAIL / NUMERO, VERIFIE ---
  window.zedVerifierAuth=async function(){
    // Si tu es déjà vérifié, on ne te dérange pas
    if(localStorage.getItem('zed_verified')==='1') return true;
    // Si tu viens de t'inscrire, on te demande de vérifier tout de suite
    // On ne bloque pas le fil, comme Facebook, on te laisse voir, mais pour publier, il faut être vérifié
    return false;
  };
  // Quand tu publies, il faut être vérifié, sinon on te demande le code
  let OLD_PUBLIER=window.publierPost;
  window.zedPublierVerifie=async function(){
    let ok=await window.zedVerifierAuth();
    if(!ok){
      if(confirm('Pour publier comme sur Facebook, confirme ton e-mail / numéro avec un code. Tu veux le faire maintenant ?')){
        window.zedDemanderOTP();
      }
      return false;
    }
    return true;
  };
  // Vérifier que le même e-mail / numéro n'a pas déjà un compte
  window.zedVerifierUnicite=async function(contact){
    try{
      let client=window.supabaseClient; if(!client) return true;
      let r=await client.from('utilisateurs').select('id').eq('contact',contact).single();
      if(r.data){ alert('Ce e-mail / numéro a déjà un compte. Connecte-toi, ne crée pas un 2ème compte.'); return false; }
      return true;
    }catch(e){ return true; }
  };

  // --- 3. FIL COMME FACEBOOK : CACHE + 5 PAR 5 ---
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
      // Après chaque chargement, on optimise les médias et on active le lecteur vidéo
      setTimeout(()=>{ window.zedOptimiserMedias(); window.zedActiverLecteurVideo(); },300);
    }catch(e){ ZB_LOADING=false; return; }
    ZB_LOADING=false;
  };
  window.addEventListener('scroll',()=>{ if(window.innerHeight+window.scrollY>document.body.scrollHeight-800) window.chargerGlobal(false); });
  setTimeout(()=>window.chargerGlobal(true),300);

  // --- 4. VERROU : LE CONTENU NE PART PLUS ---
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

  // --- 5. SECURITE POST ---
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

  // --- 6. COMPLETER L'ANCIEN PARAMETRES, C'EST TOUT ---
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

  // --- 8. OTP + EMPREINTE ---
  window.zedDemanderOTP=function(){
    ouvrirPage('Confirmation par code', `<p>Entre ton e-mail ou ton numéro, on t'envoie un code :</p><input id="zedOtpContact" placeholder="E-mail ou +225..." style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedEnvoyerOTP()" style="width:100%;padding:14px;background:#FFD700;border:0;border-radius:12px;font-weight:900">Envoyer le code</button><br><br><input id="zedOtpCode" placeholder="Code à 6 chiffres" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ddd"><br><br><button onclick="zedVerifierOTP()" style="width:100%;padding:14px;background:#000;color:#fff;border:0;border-radius:12px;font-weight:900">Vérifier</button>`);
  };
  window.zedEnvoyerOTP=async function(){
    let contact=document.getElementById('zedOtpContact').value.trim(); if(!contact){ toast('Entre ton contact'); return; }
    let unique=await window.zedVerifierUnicite(contact); if(!unique) return;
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
      if(v.error) toast('Code incorrect'); else { toast('Confirmé, bienvenue'); localStorage.setItem('zed_verified','1'); localStorage.setItem('zed_contact',contact); zedFermerPage(); }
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

  // --- 9. STORY ---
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

  // --- 10. COMME FACEBOOK : LECTEUR VIDEO DANS LE FIL + CHARGEMENT RAPIDE MOBILE ---
  // 10A. Lecteur vidéo : joue tout seul quand tu scrolles, s'arrête quand tu pars
  window.zedActiverLecteurVideo=function(){
    let videos=document.querySelectorAll('#listePosts video');
    videos.forEach(v=>{
      if(v.dataset.zedPlayer) return; v.dataset.zedPlayer='1';
      v.setAttribute('playsinline',''); v.setAttribute('preload','metadata'); v.setAttribute('controls',''); v.muted=true; v.loop=false;
      // Bouton plein écran + son, comme Facebook
      if(!v.parentNode.querySelector('.zedVideoBtns')){
        let wrap=document.createElement('div'); wrap.className='zedVideoBtns'; wrap.style.cssText='display:flex;gap:8px;margin-top:6px';
        wrap.innerHTML=`<button onclick="this.closest('.post,div').querySelector('video').muted=false; this.textContent='🔊 Son activé'" style="padding:8px 12px;border-radius:20px;border:1px solid #ddd;background:#fff">🔇 Son</button><button onclick="let vid=this.closest('.post,div').querySelector('video'); if(vid.requestFullscreen) vid.requestFullscreen();" style="padding:8px 12px;border-radius:20px;border:1px solid #ddd;background:#fff">⛶ Plein écran</button>`;
        v.parentNode.appendChild(wrap);
      }
    });
    // Auto-play / auto-pause quand tu scrolles, comme Facebook
    if(!window.zedVideoObserver){
      window.zedVideoObserver=new IntersectionObserver((entries)=>{
        entries.forEach(en=>{
          let vid=en.target;
          if(en.isIntersecting && en.intersectionRatio>0.5){ vid.play().catch(()=>{}); }
          else { vid.pause(); }
        });
      },{threshold:[0.5]});
    }
    videos.forEach(v=>{ try{ window.zedVideoObserver.observe(v); }catch(e){} });
    // Si une vidéo joue, les autres s'arrêtent, comme Facebook
    document.querySelectorAll('#listePosts video').forEach(v=>{
      v.onplay=()=>{ document.querySelectorAll('#listePosts video').forEach(o=>{ if(o!==v) o.pause(); }); };
    });
  };
  setInterval(()=>window.zedActiverLecteurVideo(),1500);
  // 10B. Chargement rapide mobile : photo floue d'abord puis nette, lazy loading
  window.zedOptimiserMedias=function(){
    // Images : on ne charge que quand tu arrives dessus, comme Facebook
    document.querySelectorAll('#listePosts img').forEach(img=>{
      if(img.dataset.zedOpt) return; img.dataset.zedOpt='1';
      img.setAttribute('loading','lazy'); img.setAttribute('decoding','async');
      // Effet flou puis net, comme Facebook
      if(!img.style.filter) img.style.filter='blur(8px)';
      img.style.transition='filter 0.4s';
      img.onload=()=>{ img.style.filter='blur(0px)'; };
      if(img.complete) img.style.filter='blur(0px)';
    });
    // Vidéos : on ne précharge que le début, pas toute la vidéo, pour économiser la 4G
    document.querySelectorAll('#listePosts video').forEach(v=>{
      v.setAttribute('preload','metadata');
    });
  };
  setInterval(()=>window.zedOptimiserMedias(),1500);

  // --- 11. STORAGE + TUS + COMPRESSION ---
  function montrerProgression(pct, texte){
    let b=document.getElementById('zedProgress');
    if(!b){
      b=document.createElement('div'); b.id='zedProgress';
      b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:#fff;padding:10px;box-shadow:0 2px 10px #0003';
      b.innerHTML=`<div style="display:flex;justify-content:space-between"><b id="zedProgTxt">${texte||'Envoi...'}</b><b id="zedProgPct">0%</b></div><div style="height:8px;background:#eee;border-radius:10px;margin-top:6px"><div id="zedProgBar" style="height:8px;background:#FFD700;width:0%;border-radius:10px"></div></div>`;
      document.body.appendChild(b);
    }
    document.getElementById('zedProgBar').style.width=pct+'%';
    document.getElementById('zedProgPct').textContent=Math.round(pct)+'%';
    if(texte) document.getElementById('zedProgTxt').textContent=texte;
    if(pct>=100) setTimeout(()=>{ let x=document.getElementById('zedProgress'); if(x) x.remove(); },800);
  }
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
  window.zedVerifierVideo=function(file){
    if(file.size > 45*1024*1024){ alert('Vidéo trop lourde pour le plan gratuit (max 50 Mo). Choisis une vidéo plus courte.'); return false; }
    return true;
  };
  window.zedEnvoyerMediaFacebook=async function(file){
    let client=window.supabaseClient; if(!client){ toast('Supabase non connecté'); return null; }
    if(file.type.startsWith('image/')) file=await window.zedCompresserPhoto(file);
    if(file.type.startsWith('video/') && !window.zedVerifierVideo(file)) return null;
    let nom=Date.now()+'_'+MONID().slice(0,6)+'_'+file.name.replace(/[^a-z0-9.]/gi,'_');
    let CHUNK=6*1024*1024;
    if(file.size <= CHUNK){
      montrerProgression(10,'Envoi...');
      let up=await client.storage.from('media').upload(nom, file, {upsert:true});
      if(up.error){ toast('Erreur envoi : '+up.error.message); let p=document.getElementById('zedProgress'); if(p) p.remove(); return null; }
      montrerProgression(100,'Envoyé !');
      return client.storage.from('media').getPublicUrl(nom).data.publicUrl;
    }
    try{
      montrerProgression(5,'Envoi en morceaux, comme Facebook...');
      let session=await client.auth.getSession();
      let token=session.data.session?.access_token || '';
      if(!window.tus){
        await new Promise((res,rej)=>{ let s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/tus-js-client@4.2.1/dist/tus.min.js'; s.onload=res; s.onerror=rej; document.head.appendChild(s); });
      }
      let supabaseUrl=''; try{ supabaseUrl=client.supabaseUrl; }catch(e){}
      return await new Promise((resolve,reject)=>{
        let upload=new window.tus.Upload(file,{
          endpoint: supabaseUrl + '/storage/v1/upload/resumable',
          retryDelays:[0,1000,3000,5000],
          headers:{ authorization:'Bearer '+token, 'x-upsert':'true' },
          metadata:{ bucketName:'media', objectName:nom, contentType:file.type, cacheControl:'3600' },
          chunkSize:CHUNK,
          onError:(err)=>{ let p=document.getElementById('zedProgress'); if(p) p.remove(); toast('Erreur envoi, ça reprend...'); reject(null); },
          onProgress:(sent,total)=>{ montrerProgression(sent/total*100, 'Envoi en morceaux... '+Math.round(sent/total*100)+'%'); },
          onSuccess:()=>{ montrerProgression(100,'Envoyé !'); resolve(client.storage.from('media').getPublicUrl(nom).data.publicUrl); }
        });
        upload.findPreviousUploads().then((prev)=>{ if(prev.length>0) upload.resumeFromPreviousUpload(prev[0]); upload.start(); });
      });
    }catch(e){
      let up=await client.storage.from('media').upload(nom, file, {upsert:true});
      if(up.error){ toast('Erreur envoi : '+up.error.message); return null; }
      montrerProgression(100,'Envoyé !');
      return client.storage.from('media').getPublicUrl(nom).data.publicUrl;
    }
  };
  window.zedPublierAvecMedia=async function(texte, file, isStory){
    let verif=await window.zedPublierVerifie(); if(!verif) return null;
    if(file){
      let lien=await window.zedEnvoyerMediaFacebook(file);
      if(!lien) return null;
      let client=window.supabaseClient;
      let r=await client.from('posts').insert([{author:MOI(), author_name:MOI(), content:texte, media_url:lien, is_story:!!isStory, created_at:new Date().toISOString()}]);
      if(r.error){ toast(r.error.message); return null; }
      toast('Publié, comme Facebook');
      window.chargerGlobal(true);
      return lien;
    }
    return null;
  };

  // --- 12. OEIL PARTOUT ---
  setInterval(()=>{
    document.querySelectorAll('input[type="password"]').forEach(inp=>{
      if(inp.dataset.oeil) return; inp.dataset.oeil='1';
      let span=document.createElement('span'); span.textContent='👁️';
      span.style.cssText='cursor:pointer;margin-left:6px;font-size:20px';
      span.onclick=()=>{ inp.type=inp.type==='password'?'text':'password'; };
      if(inp.parentNode) inp.parentNode.appendChild(span);
    });
  },1000);

  // --- 13. GROUPES ---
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

  // --- 14. ... DEVANT CHAQUE COMMENTAIRE ET REPONSE ---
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
  // --- CORRECTIF FIL QUI NE SAUTE PAS : ON ENLEVE 'views' ---
  window.chargerGlobal=async function(reset){
    let box=document.getElementById('listePosts');
    // Si ton code n'appelle pas la liste 'listePosts', on cherche le vrai conteneur du fil
    if(!box) box=document.querySelector('#feed, #posts, .feed, .listePosts');
    if(!box) return;
    if(reset){ ZB_PAGE=0; ZB_FIN=false; }
    if(ZB_LOADING||ZB_FIN) return; ZB_LOADING=true;
    if(ZB_PAGE===0){
      box.innerHTML='<div style="padding:12px"><div style="height:90px;background:#eee;border-radius:12px;margin-bottom:10px"></div><div style="height:90px;background:#eee;border-radius:12px"></div></div>';
    }
    try{
      let client=window.supabaseClient; if(!client){ ZB_LOADING=false; return; }
      let from=ZB_PAGE*ZB_SIZE, to=from+ZB_SIZE-1;
      // SANS 'views', SANS 'is_story' si ça bloque, juste les colonnes qui existent pour de vrai
      let r=await client.from('posts').select('id,author,author_name,content,media_url,image_url,created_at').order('created_at',{ascending:false}).range(from,to);
      if(r.error){ console.log('Erreur fil:', r.error.message); box.innerHTML='<p style="padding:14px">Erreur : '+r.error.message+'</p>'; ZB_LOADING=false; return; }
      let posts=r.data||[];
      if(posts.length<ZB_SIZE) ZB_FIN=true;
      if(posts.length===0){ if(ZB_PAGE===0) box.innerHTML='<p style="padding:14px">Aucun post pour le moment.</p>'; ZB_LOADING=false; return; }
      let ids=posts.map(p=>p.id);
      let likesR=await client.from('likes').select('post_id,user_phone').in('post_id',ids);
      let comR=await client.from('commentaires').select('id,post_id,author,content,created_at').in('post_id',ids).order('created_at',{ascending:true}).limit(50);
      let html='';
      if(typeof window.postHTML==='function'){
        html=posts.map(p=>window.postHTML(p,likesR.data||[],[],comR.data||[],[],[],[],[],[])).join('');
      } else {
        html=posts.map(p=>'<div style="border:1px solid #eee;border-radius:12px;padding:12px;margin-bottom:10px"><b>'+(p.author_name||p.author||'')+'</b><p>'+(p.content||'')+'</p>'+(p.media_url?'<img src="'+p.media_url+'" style="width:100%;border-radius:10px">':'')+'</div>').join('');
      }
      if(ZB_PAGE===0) box.innerHTML=html; else box.innerHTML+=html;
      ZB_PAGE++;
      setTimeout(()=>{ window.zedOptimiserMedias(); window.zedActiverLecteurVideo(); },300);
    }catch(e){ console.log('Erreur fil:', e.message); ZB_LOADING=false; return; }
    ZB_LOADING=false;
  };
    // --- CORRECTIF FIL : ON REMET LE FIL EN VERTICAL, COMME FACEBOOK ---
  function remettreFilVertical(){
    let box=document.getElementById('listePosts') || document.getElementById('feed') || document.querySelector('.feed');
    if(!box) return;
    // On force le fil en vertical, pas en horizontal
    box.style.cssText='display:flex !important;flex-direction:column !important;gap:12px !important;overflow:visible !important;overflow-x:hidden !important;width:100% !important;max-width:100% !important;padding:0 8px !important;box-sizing:border-box !important;scroll-snap-type:none !important';
    // Chaque post prend toute la largeur, il n'est plus coupé à droite
    box.querySelectorAll('.post, div').forEach(p=>{
      if(p.parentElement===box){
        p.style.cssText+='width:100% !important;max-width:100% !important;flex:none !important;scroll-snap-align:none !important;margin:0 0 12px 0 !important;box-sizing:border-box !important;';
      }
    });
    // On enlève le défilement horizontal du parent, s'il y en a un
    if(box.parentElement){
      box.parentElement.style.overflowX='hidden';
      box.parentElement.style.display='block';
    }
    // On enlève aussi le style carrousel qui pourrait être sur le body du fil
    document.querySelectorAll('[style*="overflow-x: scroll"], [style*="overflow-x:scroll"]').forEach(el=>{
      if(el.contains(box) || el===box) el.style.overflowX='hidden';
    });
  }
  setInterval(remettreFilVertical,800);
  setTimeout(remettreFilVertical,500);
  // --- CORRECTIF FIL TELEPHONE V2 : ON ATTEND QUE SUPABASE SOIT PRET ---
  window.zedFixFilTelephone=async function(){
    let box=document.getElementById('listePosts') || document.getElementById('feed') || document.getElementById('posts') || document.querySelector('.feed');
    if(!box) return;
    // On attend jusqu'à 10 secondes que Supabase soit prêt, on ne dit plus "non connecté" trop vite
    let essais=0;
    while(!window.supabaseClient && essais<20){
      await new Promise(r=>setTimeout(r,500)); essais++;
    }
    if(!window.supabaseClient){
      // Si vraiment pas connecté après 10s, on montre le cache, pas un message d'erreur qui efface tout
      let cache=localStorage.getItem('zb_cache_posts');
      if(cache){
        let posts=JSON.parse(cache);
        box.innerHTML=posts.map(p=>`<div style="border:1px solid #eee;border-radius:12px;padding:12px;margin-bottom:10px;background:#fff"><b>${p.author_name||p.author||''}</b><p>${p.content||''}</p>${p.media_url?`<img src="${p.media_url}" style="width:100%;border-radius:10px">`:''}</div>`).join('');
      }
      return;
    }
    try{
      let client=window.supabaseClient;
      let r=await client.from('posts').select('id,author,author_name,content,media_url,image_url,created_at').order('created_at',{ascending:false}).limit(5);
      if(r.error){ box.innerHTML='<p style="padding:14px">Erreur fil : '+r.error.message+'</p>'; return; }
      let posts=r.data||[];
      if(posts.length===0){ box.innerHTML='<p style="padding:14px">Aucun post pour le moment.</p>'; return; }
      // On sauvegarde en cache, pour que la prochaine fois ça s'affiche tout de suite, même sans connexion
      localStorage.setItem('zb_cache_posts', JSON.stringify(posts));
      box.innerHTML=posts.map(p=>{
        let img=p.media_url||p.image_url||'';
        let isVideo=img.includes('.mp4')||img.includes('.webm')||img.includes('.mov');
        let media=isVideo?`<video src="${img}" controls playsinline style="width:100%;border-radius:10px;margin-top:8px" preload="metadata"></video>`:(img?`<img src="${img}" loading="lazy" style="width:100%;border-radius:10px;margin-top:8px">`:'');
        return `<div style="border:1px solid #eee;border-radius:12px;padding:12px;margin-bottom:10px;background:#fff"><b>${p.author_name||p.author||'Utilisateur'}</b><p style="margin:6px 0">${p.content||''}</p>${media}<small style="color:#888">${p.created_at||''}</small></div>`;
      }).join('');
    }catch(e){ /* On ne touche pas au fil si ça plante, on laisse ce qui est déjà là */ }
  };
  setTimeout(()=>window.zedFixFilTelephone(),1500);
})();
