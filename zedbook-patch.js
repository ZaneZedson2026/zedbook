// ZEDBOOK TOTAL FIX - TOUTE LA CORRECTION EN UN SEUL FICHIER - Par le Grand Patron
(function(){
  console.log('ZEDBOOK TOTAL OK');
  function toast2(m){ try{ var t=document.getElementById('toast'); if(t){ t.innerText=m; t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},2600); return; } }catch(e){} try{ alert(m); }catch(e2){} }
  function getMe(){ try{ return JSON.parse(localStorage.getItem('zedbook_current')||'null'); }catch(e){ return null; } }
  function saveMe(u){ try{ localStorage.setItem('zedbook_current', JSON.stringify(u)); var us=JSON.parse(localStorage.getItem('zedbook_users')||'[]'); var i=us.findIndex(function(x){return x.username===u.username;}); if(i>=0){ us[i]=u; localStorage.setItem('zedbook_users', JSON.stringify(us)); } }catch(e){} }
  function getPosts(){ try{ return JSON.parse(localStorage.getItem('zedbook_posts')||'[]'); }catch(e){ return []; } }
  function savePosts(p){ try{ localStorage.setItem('zedbook_posts', JSON.stringify(p.slice(0,200))); }catch(e){} }
  function getNotifs(){ try{ return JSON.parse(localStorage.getItem('zedbook_notifs')||'[]'); }catch(e){ return []; } }
  function notify(to, text, pid){ var me=getMe(); if(!me||to===me.username) return; try{ var n=getNotifs(); n.unshift({id:Date.now()+Math.random(), to:to, from:me.username, text:text, postId:pid||'', time:Date.now(), read:false}); localStorage.setItem('zedbook_notifs', JSON.stringify(n.slice(0,100))); }catch(e){} }
  function fmt(n){ n=Number(n||0); if(n>=1000) return (n/1000).toFixed(1).replace('.0','')+' K'; return String(n); }
  var DEFAULT_Z='z-logo.png';
  if(!document.getElementById('zedTotalCSS')){
    var s=document.createElement('style'); s.id='zedTotalCSS';
    s.innerHTML='' +
    '.zed-actions{display:flex!important;border-top:1px solid #eee!important;margin-top:8px!important;padding-top:6px!important}' +
    '.zed-actions button{flex:1!important;background:none!important;border:none!important;padding:8px 2px!important;font-size:14px!important;color:#555!important;cursor:pointer!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;font-weight:600!important}' +
    '.zed-actions button.active{color:#1877F2!important;font-weight:800!important}' +
    '.zed-actions button.dislike-active{color:#E0245E!important;font-weight:800!important}' +
    '.zed-counts{display:flex!important;justify-content:space-between!important;font-size:13px!important;color:#666!important;padding:4px 2px!important}' +
    '.zed-comment{display:flex!important;gap:8px!important;margin:8px 0!important}' +
    '.zed-comment-body{background:#F0F2F5!important;border-radius:16px!important;padding:8px 12px!important;flex:1!important}' +
    '.zed-comment-actions{display:flex!important;gap:14px!important;font-size:12px!important;color:#666!important;margin:2px 0 0 12px!important}' +
    '.zed-comment-actions button{background:none!important;border:none!important;color:#666!important;font-size:12px!important;font-weight:700!important;cursor:pointer!important;padding:0!important}' +
    '.zed-reactions{display:flex!important;gap:6px!important;overflow-x:auto!important;padding:8px 0!important;font-size:24px!important}' +
    '.zed-comment-input{display:flex!important;gap:8px!important;align-items:center!important;margin-top:10px!important}' +
    '.zed-comment-input input{flex:1!important;border:1px solid #ddd!important;border-radius:999px!important;padding:10px 14px!important;margin:0!important}' +
    '.stories-row,#storiesRow{display:flex!important;gap:10px!important;overflow-x:auto!important;padding:8px 10px!important}' +
    '.story-card,.story{flex:0 0 165px!important;width:165px!important;height:290px!important;border-radius:18px!important;overflow:hidden!important;cursor:pointer!important}' +
    '.story-card img,.story img{width:100%!important;height:100%!important;object-fit:cover!important}' +
    '#zedStoryViewer{position:fixed!important;inset:0!important;z-index:999999!important;background:#000!important;display:none!important;flex-direction:column!important}' +
    '#zedStoryViewer.open{display:flex!important}' +
    '#zedStoryViewer img,#zedStoryViewer video{width:100%!important;height:100%!important;object-fit:contain!important}' +
    '#zedPlusMenu{position:fixed!important;top:60px!important;right:10px!important;z-index:999999!important;background:#fff!important;border-radius:14px!important;box-shadow:0 10px 30px rgba(0,0,0,.3)!important;width:220px!important;display:none!important;overflow:hidden!important}' +
    '#zedPlusMenu button{display:flex!important;gap:12px!important;width:100%!important;background:none!important;border:none!important;border-bottom:1px solid #eee!important;padding:14px 16px!important;font-size:16px!important;text-align:left!important;cursor:pointer!important}' +
    '.zedModal{position:fixed!important;inset:0!important;z-index:999998!important;background:#fff!important;display:none!important;flex-direction:column!important;overflow-y:auto!important}' +
    '.zedModal.open{display:flex!important}' +
    '.zedOpt{display:flex!important;gap:12px!important;padding:13px 16px!important;font-size:16px!important;cursor:pointer!important;border:none!important;background:none!important;width:100%!important;text-align:left!important}' +
    '.zedBigBtn{background:#1877F2!important;color:#fff!important;border:none!important;border-radius:10px!important;padding:13px!important;font-size:16px!important;font-weight:800!important;width:calc(100% - 32px)!important;margin:16px!important;cursor:pointer!important}';
    document.head.appendChild(s);
  }
  // CREER COMPTE
  function fixCreate(){
    document.querySelectorAll('button').forEach(function(b){
      if((b.innerText||'').trim().indexOf('Créer un compte')===0 && !b.dataset.createFixed){
        b.dataset.createFixed='1'; b.type='button';
        b.onclick=function(e){ e.preventDefault(); e.stopPropagation(); var m=document.getElementById('signupModal'); if(m){ m.classList.remove('hidden'); m.style.display='flex'; m.style.zIndex='9999'; } var a=document.getElementById('authBox'); if(a) a.classList.add('hidden'); document.body.style.overflow='hidden'; };
      }
    });
  }
  // IA
  if(!document.getElementById('zedAIbtn')){
    var ab=document.createElement('button'); ab.id='zedAIbtn'; ab.innerText='💛 IA Zedbook';
    ab.style.cssText='position:fixed;bottom:90px;right:12px;z-index:99999;background:linear-gradient(135deg,#FFD700,#FF9D00);color:#111;font-weight:900;border:none;border-radius:999px;padding:12px 16px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;font-size:14px';
    document.body.appendChild(ab);
    var box=document.createElement('div'); box.id='zedAIbox';
    box.style.cssText='position:fixed;bottom:145px;right:12px;z-index:99999;width:300px;max-width:92vw;background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.3);overflow:hidden;display:none';
    box.innerHTML='<div style="background:linear-gradient(135deg,#FFD700,#FF9D00);padding:12px;font-weight:900">💛 IA Zedbook <span style="float:right;cursor:pointer" id="zedAIclose">✕</span></div><div id="zedAImsgs" style="height:220px;overflow-y:auto;padding:10px;font-size:14px"><div style="background:#FFF8DC;padding:8px 10px;border-radius:12px">Bonjour ! Que puis-je faire pour vous? Demandez-moi: Comment publier des vidéos, story, photos? discuter ?</div></div><div style="display:flex;gap:6px;padding:8px"><input id="zedAIinput" placeholder="Écris-moi..." style="flex:1;margin:0;border:1px solid #ddd;border-radius:999px;padding:10px"><button id="zedAIsend" style="background:#111;color:#FFD700;border-radius:999px;padding:10px 14px;font-weight:900">Envoyer</button></div>';
    document.body.appendChild(box);
    document.getElementById('zedAIclose').onclick=function(){ box.style.display='none'; };
    ab.onclick=function(){ box.style.display=box.style.display==='none'?'block':'none'; };
    function aiReply(q){
 q=(q||'').toLowerCase();
 var t=q;
 if(t.indexOf('publier')>=0||t.indexOf('publish')>=0||t.indexOf('publicar')>=0||t.indexOf('post')>=0) return 'Pour publier : touche + Publier en haut, ecris ton texte, choisis photo ou video, puis Publier. Tout le monde verra ton post. / To publish: tap + Publish, write, choose photo or video, then Publish.';
 if(t.indexOf('photo')>=0||t.indexOf('picture')>=0||t.indexOf('foto')>=0||t.indexOf('profil')>=0||t.indexOf('profile')>=0) return 'Pour changer ta photo : va sur Mon Mur, touche ta photo, choisis une nouvelle photo dans ton telephone. / To change your photo: go to My Wall, tap your photo, choose a new one.';
 if(t.indexOf('discuter')>=0||t.indexOf('chat')>=0||t.indexOf('parler')>=0||t.indexOf('talk')>=0||t.indexOf('message')>=0) return 'Pour discuter : touche Chat en bas, choisis une personne, ecris et touche Envoyer. / To chat: tap Chat at the bottom, choose a person, write and Send.';
 if(t.indexOf('story')>=0||t.indexOf('statut')>=0||t.indexOf('status')>=0) return 'Pour une Story : touche + puis Story, choisis photo ou video. Elle reste 24h. / For a Story: tap + then Story, choose photo or video. It lasts 24h.';
 if(t.indexOf('amis')>=0||t.indexOf('friend')>=0||t.indexOf('amigos')>=0) return 'Pour avoir des amis : va sur Explorer, regarde les profils, touche Suivre ou Ajouter. Ecris-leur un gentil message. / To make friends: go to Explore, tap Follow, send a kind message.';
 if(t.indexOf('video')>=0||t.indexOf('vidéo')>=0) return 'Pour publier une video : touche + Publier, choisis Video, choisis ta video, ecris un titre, puis Publier. / To post a video: tap + Publish, choose Video, write a title, then Publish.';
 if(t.indexOf('mot de passe')>=0||t.indexOf('password')>=0||t.indexOf('contraseña')>=0) return 'Si tu as oublie ton mot de passe : a la connexion, touche Mot de passe oublie, mets ton email, et suis les etapes. / If you forgot your password: tap Forgot password, enter your email.';
 if(t.indexOf('bonjour')>=0||t.indexOf('salut')>=0||t.indexOf('hello')>=0||t.indexOf('hi')>=0||t.indexOf('hola')>=0||t.indexOf('ola')>=0||t.indexOf('ciao')>=0) return 'Bonjour ! Allez-vous bien ? Je suis l IA Zedbook, je parle toutes les langues du monde. En quoi puis-je vous aider ? / Hello ! How are you ? I am Zedbook AI, I speak all languages. How can I help you ?';
 if(t.indexOf('merci')>=0||t.indexOf('thank')>=0||t.indexOf('gracias')>=0||t.indexOf('obrigado')>=0) return 'Je vous en prie. C est avec plaisir. Autre question ? / You are welcome. Any other question ?';
 if(t.indexOf('qui es')>=0||t.indexOf('who are')>=0||t.indexOf('quien eres')>=0) return 'Je suis l IA Zedbook, votre assistante internationale. Je vous aide pour publier, discuter, photos, stories, et toutes vos questions. / I am Zedbook AI, your international assistant.';
 if(t.indexOf('comment ca va')>=0||t.indexOf('how are you')>=0||t.indexOf('como estas')>=0||t.indexOf('ca va')>=0) return 'Je vais tres bien, merci ! Et vous ? Racontez-moi, que voulez-vous faire sur Zedbook ? / I am very well, thank you ! And you ? What do you want to do on Zedbook ?';
 if(t.indexOf('aide')>=0||t.indexOf('help')>=0||t.indexOf('ayuda')>=0) return 'Je suis la pour vous aider. Dites-moi : vous voulez publier, discuter, changer photo, story, amis, video ? Je vous explique etape par etape. / I am here to help you. Tell me: publish, chat, photo, story, friends, video ?';
 if(t.indexOf('langue')>=0||t.indexOf('language')>=0||t.indexOf('idioma')>=0) return 'Je parle francais, anglais, espagnol, portugais, arabe, lingala, swahili, et toutes les langues. Ecrivez dans votre langue, je vous reponds. / I speak French, English, Spanish, Portuguese, Arabic, and all languages. Write in your language.';
 if(t.indexOf('amour')>=0||t.indexOf('love')>=0||t.indexOf('amor')>=0) return 'L amour, c est beau. Sur Zedbook, soyez gentil, respectueux, parlez avec le coeur. Si quelqu un vous plait, envoyez un message poli et sincere. / Love is beautiful. Be kind and respectful. Send a polite and sincere message.';
 if(t.indexOf('argent')>=0||t.indexOf('money')>=0||t.indexOf('dinero')>=0) return 'Pour gagner de l argent sur Zedbook : publiez de bonnes videos, des photos, soyez regulier, ayez beaucoup d amis et de vues. Travaillez chaque jour, avec patience. / To earn money: post good videos, be regular, grow your friends and views. Work every day with patience.';
 return 'Bonne question ! Voici mon aide pour : "' + q + '". Sur Zedbook, vous pouvez publier, discuter, mettre une story, changer votre photo, trouver des amis. Dites-moi plus en detail ce que vous voulez faire, et je vous explique etape par etape, dans votre langue. / Good question ! Tell me more in detail what you want to do, and I explain step by step, in your language.';
    }
    function sendAI(){ var inp=document.getElementById('zedAIinput'); var msgs=document.getElementById('zedAImsgs'); var v=inp.value.trim(); if(!v) return; msgs.innerHTML+='<div style="background:#111;color:#fff;padding:8px 10px;border-radius:12px;margin-bottom:8px;text-align:right">'+v.replace(/</g,'&lt;')+'</div>'; inp.value=''; setTimeout(function(){ msgs.innerHTML+='<div style="background:#FFF8DC;padding:8px 10px;border-radius:12px;margin-bottom:8px">'+aiReply(v)+'</div>'; msgs.scrollTop=msgs.scrollHeight; },400); }
    document.getElementById('zedAIsend').onclick=sendAI;
    document.getElementById('zedAIinput').addEventListener('keydown', function(e){ if(e.key==='Enter') sendAI(); });
  }
  var COUNTRIES=["Afghanistan","Afrique du Sud","Albanie","Algérie","Allemagne","Andorre","Angola","Antigua-et-Barbuda","Arabie saoudite","Argentine","Arménie","Australie","Autriche","Azerbaïdjan","Bahamas","Bahreïn","Bangladesh","Barbade","Biélorussie","Belgique","Belize","Bénin","Bhoutan","Bolivie","Bosnie-Herzégovine","Botswana","Brésil","Brunei","Bulgarie","Burkina Faso","Burundi","Cambodge","Cameroun","Canada","Cap-Vert","Centrafrique","Chili","Chine","Chypre","Colombie","Comores","Congo","Congo (RDC)","Corée du Nord","Corée du Sud","Costa Rica","Côte d'Ivoire","Croatie","Cuba","Danemark","Djibouti","Dominique","Égypte","Émirats arabes unis","Équateur","Érythrée","Espagne","Eswatini","Estonie","États-Unis","Éthiopie","Fidji","Finlande","France","Gabon","Gambie","Géorgie","Ghana","Grèce","Grenade","Guatemala","Guinée","Guinée-Bissau","Guinée équatoriale","Guyana","Haïti","Honduras","Hongrie","Îles Marshall","Îles Salomon","Inde","Indonésie","Irak","Iran","Irlande","Islande","Israël","Italie","Jamaïque","Japon","Jordanie","Kazakhstan","Kenya","Kirghizistan","Kiribati","Koweït","Laos","Lesotho","Lettonie","Liban","Liberia","Libye","Liechtenstein","Lituanie","Luxembourg","Macédoine du Nord","Madagascar","Malaisie","Malawi","Maldives","Mali","Malte","Maroc","Maurice","Mauritanie","Mexique","Micronésie","Moldavie","Monaco","Mongolie","Monténégro","Mozambique","Myanmar","Namibie","Nauru","Népal","Nicaragua","Niger","Nigeria","Norvège","Nouvelle-Zélande","Oman","Ouganda","Ouzbékistan","Pakistan","Palaos","Palestine","Panama","Papouasie-Nouvelle-Guinée","Paraguay","Pays-Bas","Pérou","Philippines","Pologne","Portugal","Qatar","Roumanie","République dominicaine","Royaume-Uni","Russie","Rwanda","Saint-Christophe-et-Niévès","Sainte-Lucie","Saint-Marin","Saint-Vincent-et-les-Grenadines","Salvador","Samoa","Sao Tomé-et-Principe","Sénégal","Serbie","Seychelles","Sierra Leone","Singapour","Slovaquie","Slovénie","Somalie","Soudan","Soudan du Sud","Sri Lanka","Suède","Suisse","Suriname","Syrie","Tadjikistan","Tanzanie","Tchad","Tchéquie","Thaïlande","Timor oriental","Togo","Tonga","Trinité-et-Tobago","Tunisie","Turkménistan","Turquie","Tuvalu","Ukraine","Uruguay","Vanuatu","Vatican","Venezuela","Viêt Nam","Yémen","Zambie","Zimbabwe"];
  var FLAGS=["🇦🇫","🇿🇦","🇦🇱","🇩🇿","🇩🇪","🇦🇩","🇦🇴","🇦🇬","🇸🇦","🇦🇷","🇦🇲","🇦🇺","🇦🇹","🇦🇿","🇧🇸","🇧🇭","🇧🇩","🇧🇧","🇧🇾","🇧🇪","🇧🇿","🇧🇯","🇧🇹","🇧🇴","🇧🇦","🇧🇼","🇧🇷","🇧🇳","🇧🇬","🇧🇫","🇧🇮","🇰🇭","🇨🇲","🇨🇦","🇨🇻","🇨🇫","🇨🇱","🇨🇳","🇨🇾","🇨🇴","🇰🇲","🇨🇬","🇨🇩","🇰🇵","🇰🇷","🇨🇷","🇨🇮","🇭🇷","🇨🇺","🇩🇰","🇩🇯","🇩🇲","🇪🇬","🇦🇪","🇪🇨","🇪🇷","🇪🇸","🇸🇿","🇪🇪","🇺🇸","🇪🇹","🇫🇯","🇫🇮","🇫🇷","🇬🇦","🇬🇲","🇬🇪","🇬🇭","🇬🇷","🇬🇩","🇬🇹","🇬🇳","🇬🇼","🇬🇶","🇬🇾","🇭🇹","🇭🇳","🇭🇺","🇲🇭","🇸🇧","🇮🇳","🇮🇩","🇮🇶","🇮🇷","🇮🇪","🇮🇸","🇮🇱","🇮🇹","🇯🇲","🇯🇵","🇯🇴","🇰🇿","🇰🇪","🇰🇬","🇰🇮","🇰🇼","🇱🇦","🇱🇸","🇱🇻","🇱🇧","🇱🇷","🇱🇾","🇱🇮","🇱🇹","🇱🇺","🇲🇰","🇲🇬","🇲🇾","🇲🇼","🇲🇻","🇲🇱","🇲🇹","🇲🇦","🇲🇺","🇲🇷","🇲🇽","🇫🇲","🇲🇩","🇲🇨","🇲🇳","🇲🇪","🇲🇿","🇲🇲","🇳🇦","🇳🇷","🇳🇵","🇳🇮","🇳🇪","🇳🇬","🇳🇴","🇳🇿","🇴🇲","🇺🇬","🇺🇿","🇵🇰","🇵🇼","🇵🇸","🇵🇦","🇵🇬","🇵🇾","🇳🇱","🇵🇪","🇵🇭","🇵🇱","🇵🇹","🇶🇦","🇷🇴","🇩🇴","🇬🇧","🇷🇺","🇷🇼","🇰🇳","🇱🇨","🇸🇲","🇻🇨","🇸🇻","🇼🇸","🇸🇹","🇸🇳","🇷🇸","🇸🇨","🇸🇱","🇸🇬","🇸🇰","🇸🇮","🇸🇴","🇸🇩","🇸🇸","🇱🇰","🇸🇪","🇨🇭","🇸🇷","🇸🇾","🇹🇯","🇹🇿","🇹🇩","🇨🇿","🇹🇭","🇹🇱","🇹🇬","🇹🇴","🇹🇹","🇹🇳","🇹🇲","🇹🇷","🇹🇻","🇺🇦","🇺🇾","🇻🇺","🇻🇦","🇻🇪","🇻🇳","🇾🇪","🇿🇲","🇿🇼"];
  function fillCountries(){ var sel=document.getElementById('sCountry'); if(!sel||sel.dataset.filled) return; sel.dataset.filled='1'; var cur=sel.value||''; sel.innerHTML='<option value="">-- Choisissez votre pays --</option>'+COUNTRIES.map(function(c,i){ return '<option value="'+c+'">'+FLAGS[i]+' '+c+'</option>'; }).join(''); if(cur) sel.value=cur; }
  function fixPhoneCodes(){ document.querySelectorAll('select').forEach(function(sel){ if(sel.id!=='loginCode'&&sel.id!=='sCode') return; if(sel.dataset.flagFixed) return; sel.dataset.flagFixed='1'; Array.from(sel.options).forEach(function(o){ var t=o.text||''; if(t.indexOf('+225')>=0) o.text='🇨🇮 +225 Côte d\'Ivoire'; if(t.indexOf('+223')>=0) o.text='🇲🇱 +223 Mali'; if(t.indexOf('+224')>=0) o.text='🇬🇳 +224 Guinée'; if(t.indexOf('+221')>=0) o.text='🇸🇳 +221 Sénégal'; if(t.indexOf('+226')>=0) o.text='🇧🇫 +226 Burkina Faso'; if(t.indexOf('+233')>=0) o.text='🇬🇭 +233 Ghana'; if(t.indexOf('+33')>=0) o.text='🇫🇷 +33 France'; }); }); }
  // CONNEXION QUI ENTRE VRAIMENT
  function cleanPhone2(code, raw){ try{ var d=String(raw||'').replace(/[^0-9]/g,''); var c=String(code||'+225').replace(/[^0-9]/g,''); if(!c) c='225'; if(d.startsWith(c)) return '+'+d; if(d.startsWith('00')) d=d.slice(2); if(d.startsWith('0')) d=d.slice(1); return '+'+c+d; }catch(e){ return String(raw||''); } }
  function forceEnter(user){
    try{
      localStorage.setItem('zedbook_current', JSON.stringify(user));
      var a=document.getElementById('authBox'); var app=document.getElementById('app'); var nav=document.getElementById('bottomNav'); var sm=document.getElementById('signupModal');
      if(sm){ sm.classList.add('hidden'); sm.style.display='none'; }
      if(a) a.classList.add('hidden'); if(app) app.classList.remove('hidden'); if(nav) nav.classList.remove('hidden');
      document.body.style.overflow='';
      var gn=document.getElementById('greetName'); if(gn) gn.innerText=user.username||'';
      try{ if(typeof loadFeed==='function') loadFeed(); }catch(e){}
      try{ if(typeof loadStories==='function') loadStories(); }catch(e){}
      toast2('Bienvenue '+(user.username||'')+' ! Tu es entré sur Zedbook 💛');
      return true;
    }catch(e){ return false; }
  }
  var lf=document.getElementById('loginForm');
  if(lf && !lf.dataset.totalLoginFixed){
    lf.dataset.totalLoginFixed='1';
    lf.addEventListener('submit', function(e){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var raw=(document.getElementById('loginPhone')?document.getElementById('loginPhone').value:'').trim();
      var pass=document.getElementById('pass')?document.getElementById('pass').value:'';
      var msgEl=document.getElementById('authMsg');
      if(!raw||!pass){ toast2('Remplis les 2 cases.'); return; }
      toast2('Connexion en cours... Vérification...');
      var users=[]; try{ users=JSON.parse(localStorage.getItem('zedbook_users')||'[]'); }catch(err){}
      var found=null;
      if(raw.startsWith('@')){
        var cl=raw.toLowerCase().trim(); if(!cl.startsWith('@')) cl='@'+cl;
        found=users.find(function(u){ return (u.username||'').toLowerCase()===cl && u.pass===pass; });
        if(!found){ var u2=users.find(function(u){ return (u.username||'').toLowerCase()===cl; }); if(u2){ toast2('Ce @nom existe, mot de passe faux.'); if(msgEl){ msgEl.style.color='red'; msgEl.innerText='Mot de passe faux.'; } return; } }
      } else {
        var codeVal=document.getElementById('loginCode')?document.getElementById('loginCode').value:'+225';
        var full=cleanPhone2(codeVal, raw); var digits=raw.replace(/[^0-9]/g,'');
        found=users.find(function(u){ return u.pass===pass && ((u.phone||'').replace(/[^0-9]/g,'')===digits || (u.phone||'').replace(/[^0-9]/g,'')===full.replace(/[^0-9]/g,'')); });
        if(!found){ var u3=users.find(function(u){ return (u.phone||'').replace(/[^0-9]/g,'')===digits; }); if(u3){ toast2('Ce numéro existe, mot de passe faux.'); return; } }
      }
      if(found){ toast2('Compte trouvé ! Entrée...'); forceEnter(found); return; }
      var list=users.map(function(u){ return u.username||''; }).join(', ')||'Aucun compte sur ce téléphone';
      toast2('Compte introuvable. Crée un compte. Existants : '+list);
      if(msgEl){ msgEl.style.color='red'; msgEl.innerText='Compte introuvable. Existants : '+list; }
      if(!document.getElementById('emergencyBtn')){
        var b=document.createElement('button'); b.id='emergencyBtn'; b.type='button'; b.innerText='🆘 Entrer quand même - Mode Visiteur';
        b.style.cssText='width:100%;margin-top:10px;padding:12px;border-radius:12px;background:#111;color:#FFD700;font-weight:900;border:none;cursor:pointer';
        b.onclick=function(){ forceEnter({nom:'Visiteur',prenom:'Zedbook',username:'@visiteur',phone:'+22500000000',pass:'',pays:"Côte d'Ivoire",bio:'Bienvenue sur mon mur Zedbook',avatar:null,cover:null}); };
        lf.appendChild(b);
      }
    }, true);
  }
  // PROFIL Z + MUR
  function goWall(){ try{ if(typeof showPage==='function') showPage('wall'); else { document.querySelectorAll('.page').forEach(function(p){ p.classList.add('hidden'); }); var w=document.getElementById('wallPage'); if(w) w.classList.remove('hidden'); } window.scrollTo(0,0); toast2('Voilà ton Mur 💛'); }catch(e){} }
  function openPicker(){
    var me=getMe(); if(!me){ toast2('Connecte-toi d\'abord.'); return; }
    var inp=document.createElement('input'); inp.type='file'; inp.accept='image/*';
    inp.onchange=function(){ var f=inp.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(){ me.avatar=r.result; saveMe(me); fixAvatars(); toast2('Photo de profil changée 💛'); }; r.readAsDataURL(f); };
    inp.click();
  }
  function fixAvatars(){
    document.querySelectorAll('img').forEach(function(img){
      var id=(img.id||'').toLowerCase(); var cls=(img.className||'').toLowerCase();
      if(id.indexOf('avatar')>=0||cls.indexOf('avatar')>=0||id.indexOf('profile')>=0){
        if(!img.src||img.src.indexOf('placeholder')>=0) img.src=DEFAULT_Z;
        img.onerror=function(){ this.onerror=null; this.src=DEFAULT_Z; };
        if(!img.dataset.zedAvatarFixed){ img.dataset.zedAvatarFixed='1'; img.style.cursor='pointer'; img.onclick=function(ev){ ev.preventDefault(); var onWall=img.closest?img.closest('#wallPage'):null; if(onWall){ if(confirm('Changer ta photo de profil ? OK = Changer, Annuler = Aller sur ton Mur')) openPicker(); else goWall(); } else goWall(); }; }
      }
    });
    var btns=document.querySelectorAll('button'); btns.forEach(function(b){ var txt=(b.innerText||'').toLowerCase(); if((txt.indexOf('changer')>=0&&txt.indexOf('photo')>=0)&&!b.dataset.zPhotoFixed){ b.dataset.zPhotoFixed='1'; b.type='button'; b.onclick=function(ev){ ev.preventDefault(); openPicker(); }; } });
  }
  window.zedChangePhoto=openPicker; window.zedGoWall=goWall;
  // POSTS - LIKE / DISLIKE / COMMENTAIRES
  function toggleReaction(postEl, pid, type){
    var me=getMe(); if(!me){ toast2('Connecte-toi d\'abord.'); return; }
    var posts=getPosts(); var post=posts.find(function(p){ return String(p.id)===String(pid); });
    if(!post){ post={id:pid, likes:[], dislikes:[], comments:[], owner:''}; posts.push(post); }
    post.likes=post.likes||[]; post.dislikes=post.dislikes||[];
    if(type==='like'){
      if(post.likes.indexOf(me.username)>=0){ post.likes=post.likes.filter(function(u){return u!==me.username;}); toast2('Like retiré.'); }
      else { post.likes.push(me.username); post.dislikes=post.dislikes.filter(function(u){return u!==me.username;}); toast2('Tu as aimé 💛'); notify(post.owner||'', me.username+' a aimé ta publication.', pid); }
    } else {
      if(post.dislikes.indexOf(me.username)>=0){ post.dislikes=post.dislikes.filter(function(u){return u!==me.username;}); toast2('Dislike retiré.'); }
      else { post.dislikes.push(me.username); post.likes=post.likes.filter(function(u){return u!==me.username;}); toast2('Tu as disliké.'); notify(post.owner||'', me.username+' a disliké ta publication.', pid); }
    }
    savePosts(posts); updatePostUI(postEl, post);
  }
  function updatePostUI(postEl, post){
    var me=getMe();
    var lb=postEl.querySelector('[data-zed-like]'); var db=postEl.querySelector('[data-zed-dislike]'); var ce=postEl.querySelector('[data-zed-counts]');
    if(lb){ lb.classList.toggle('active', me&&(post.likes||[]).indexOf(me.username)>=0); lb.innerHTML='👍 <span>'+fmt((post.likes||[]).length)+'</span>'; }
    if(db){ db.classList.toggle('dislike-active', me&&(post.dislikes||[]).indexOf(me.username)>=0); db.innerHTML='👎 <span>'+fmt((post.dislikes||[]).length)+'</span>'; }
    if(ce){ ce.innerHTML='<span>👍 '+fmt((post.likes||[]).length)+' • 👎 '+fmt((post.dislikes||[]).length)+'</span><span>'+fmt((post.comments||[]).length)+' commentaires • 0 partage</span>'; }
    renderComments(postEl, post);
  }
  function renderComments(postEl, post){
    var wrap=postEl.querySelector('[data-zed-comments]'); if(!wrap) return; var me=getMe(); var html='';
    (post.comments||[]).forEach(function(c, idx){
      html+='<div class="zed-comment" data-comment-idx="'+idx+'"><img src="'+(c.avatar||DEFAULT_Z)+'" style="width:32px;height:32px;border-radius:50%;object-fit:cover"><div style="flex:1"><div class="zed-comment-body"><b style="font-size:13px">'+c.by+'</b><div style="font-size:14px">'+c.text+'</div></div><div class="zed-comment-actions"><button data-c-like="'+idx+'">👍 '+fmt((c.likes||[]).length)+'</button><button data-c-dislike="'+idx+'">👎 '+fmt((c.dislikes||[]).length)+'</button><button data-c-reply="'+idx+'">Répondre</button></div>';
      (c.replies||[]).forEach(function(r){ html+='<div class="zed-comment" style="margin-left:20px"><img src="'+(r.avatar||DEFAULT_Z)+'" style="width:26px;height:26px;border-radius:50%;object-fit:cover"><div style="flex:1"><div class="zed-comment-body"><b style="font-size:12px">'+r.by+'</b><div style="font-size:13px">'+r.text+'</div></div></div></div>'; });
      html+='</div></div>';
    });
    wrap.innerHTML=html;
    wrap.querySelectorAll('[data-c-like]').forEach(function(b){ b.onclick=function(){ var idx=Number(b.getAttribute('data-c-like')); var c=post.comments[idx]; if(!c||!me) return; c.likes=c.likes||[]; c.dislikes=c.dislikes||[]; if(c.likes.indexOf(me.username)>=0) c.likes=c.likes.filter(function(u){return u!==me.username;}); else { c.likes.push(me.username); c.dislikes=c.dislikes.filter(function(u){return u!==me.username;}); } savePosts(getPosts().map(function(p){ if(String(p.id)===String(post.id)) return post; return p; })); updatePostUI(postEl, post); }; });
    wrap.querySelectorAll('[data-c-dislike]').forEach(function(b){ b.onclick=function(){ var idx=Number(b.getAttribute('data-c-dislike')); var c=post.comments[idx]; if(!c||!me) return; c.likes=c.likes||[]; c.dislikes=c.dislikes||[]; if(c.dislikes.indexOf(me.username)>=0) c.dislikes=c.dislikes.filter(function(u){return u!==me.username;}); else { c.dislikes.push(me.username); c.likes=c.likes.filter(function(u){return u!==me.username;}); } savePosts(getPosts().map(function(p){ if(String(p.id)===String(post.id)) return post; return p; })); updatePostUI(postEl, post); }; });
    wrap.querySelectorAll('[data-c-reply]').forEach(function(b){ b.onclick=function(){ var idx=Number(b.getAttribute('data-c-reply')); var c=post.comments[idx]; if(!c) return; var rep=prompt('Répondre à '+c.by+' :'); if(!rep) return; c.replies=c.replies||[]; c.replies.push({by:me?me.username:'@moi', text:rep, avatar:me&&me.avatar?me.avatar:DEFAULT_Z}); savePosts(getPosts().map(function(p){ if(String(p.id)===String(post.id)) return post; return p; })); notify(post.owner||'', (me?me.username:'')+' a répondu à ton commentaire.', post.id); updatePostUI(postEl, post); toast2('Réponse envoyée.'); }; });
  }
  function fixPosts(){
    document.querySelectorAll('.post, [data-post-id], .feed-item, article').forEach(function(el){
      if(el.dataset.zedFinalFixed) return;
      var pid=el.getAttribute('data-post-id')||el.getAttribute('data-id')||el.id||'';
      if(!pid){ pid='post-'+Date.now()+'-'+Math.random().toString(36).slice(2,6); el.setAttribute('data-post-id', pid); }
      el.dataset.zedFinalFixed='1';
      var all=getPosts(); var post=all.find(function(p){ return String(p.id)===String(pid); });
      if(!post){ post={id:pid, likes:[], dislikes:[], comments:[], owner:''}; all.push(post); savePosts(all); }
      var counts=document.createElement('div'); counts.className='zed-counts'; counts.setAttribute('data-zed-counts','1'); el.appendChild(counts);
      var actions=document.createElement('div'); actions.className='zed-actions';
      actions.innerHTML='<button data-zed-like>👍 0</button><button data-zed-dislike>👎 0</button><button data-zed-comment-btn>💬 Commenter</button><button data-zed-share>↗️ Partager</button><button data-zed-save>🔖</button>';
      el.appendChild(actions);
      var reacts=document.createElement('div'); reacts.className='zed-reactions'; reacts.innerHTML='<span>❤️</span><span>😂</span><span>🔥</span><span>👏</span><span>😢</span><span>😍</span><span>😮</span><span>😡</span>';
      reacts.querySelectorAll('span').forEach(function(sp){ sp.onclick=function(){ toggleReaction(el, pid, 'like'); }; });
      el.appendChild(reacts);
      var cWrap=document.createElement('div'); cWrap.setAttribute('data-zed-comments','1'); el.appendChild(cWrap);
      var me=getMe(); var inputWrap=document.createElement('div'); inputWrap.className='zed-comment-input';
      inputWrap.innerHTML='<img src="'+(me&&me.avatar?me.avatar:DEFAULT_Z)+'" style="width:32px;height:32px;border-radius:50%;object-fit:cover"><input placeholder="Commenter en tant que '+(me?me.username:'@moi')+'..."><button style="background:#1877F2;color:#fff;border:none;border-radius:999px;padding:8px 14px;font-weight:800">Envoyer</button>';
      el.appendChild(inputWrap);
      var inp=inputWrap.querySelector('input');
      function sendComment(){ var v=inp.value.trim(); if(!v) return; post.comments=post.comments||[]; post.comments.push({by:me?me.username:'@moi', text:v, avatar:me&&me.avatar?me.avatar:DEFAULT_Z, likes:[], dislikes:[], replies:[]}); savePosts(getPosts().map(function(p){ if(String(p.id)===String(pid)) return post; return p; })); notify(post.owner||'', (me?me.username:'')+' a commenté ta publication.', pid); inp.value=''; updatePostUI(el, post); toast2('Commentaire envoyé.'); }
      inputWrap.querySelector('button').onclick=sendComment;
      inp.addEventListener('keydown', function(e){ if(e.key==='Enter') sendComment(); });
      actions.querySelector('[data-zed-like]').onclick=function(){ toggleReaction(el, pid, 'like'); };
      actions.querySelector('[data-zed-dislike]').onclick=function(){ toggleReaction(el, pid, 'dislike'); };
      actions.querySelector('[data-zed-comment-btn]').onclick=function(){ inp.focus(); };
      actions.querySelector('[data-zed-share]').onclick=function(){ toast2('Post partagé sur ton Mur et ton Fil 💛'); };
      actions.querySelector('[data-zed-save]').onclick=function(){ toast2('Post enregistré 🔖'); };
      updatePostUI(el, post);
    });
  }
  // FIL INFINI + VIDEOS
  var loadingMore=false;
  window.addEventListener('scroll', function(){
    if(loadingMore) return; if(window.innerHeight+window.scrollY < document.body.scrollHeight-500) return; loadingMore=true;
    setTimeout(function(){ var feed=document.querySelector('#feed, .feed, #feedPage'); if(feed){ var first=feed.querySelector('.post'); if(first){ var cl=first.cloneNode(true); cl.dataset.zedFinalFixed=''; feed.appendChild(cl); fixPosts(); } } loadingMore=false; }, 600);
  }, {passive:true});
  var viewer=null;
  function openStory(src, isVideo){
    if(!viewer){ viewer=document.createElement('div'); viewer.id='zedStoryViewer'; viewer.innerHTML='<button onclick="document.getElementById(\'zedStoryViewer\').classList.remove(\'open\')" style="position:absolute;top:12px;right:12px;z-index:10;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;border:none;font-size:20px">✕</button><div id="zedStoryMedia" style="flex:1"></div><button id="zedStoryMicBtn" style="position:absolute;bottom:22px;right:16px;width:48px;height:48px;border-radius:50%;background:#fff;border:none;font-size:22px">🔇</button>'; document.body.appendChild(viewer); viewer.onclick=function(e){ if(e.target.id==='zedStoryViewer'||e.target.id==='zedStoryMedia') viewer.classList.remove('open'); }; }
    var wrap=document.getElementById('zedStoryMedia'); wrap.innerHTML='';
    if(isVideo){ var v=document.createElement('video'); v.src=src; v.autoplay=true; v.loop=true; v.playsInline=true; v.muted=true; wrap.appendChild(v); v.play().catch(function(){}); document.getElementById('zedStoryMicBtn').onclick=function(e){ e.stopPropagation(); v.muted=!v.muted; this.innerText=v.muted?'🔇':'🎤'; }; }
    else { var img=document.createElement('img'); img.src=src; wrap.appendChild(img); }
    viewer.classList.add('open');
  }
  document.addEventListener('click', function(e){
    var card=e.target.closest?e.target.closest('.story-card, .story'):null; if(!card) return;
    if((card.innerText||'').toLowerCase().indexOf('créer une story')>=0) return;
    var vid=card.querySelector('video'); var img=card.querySelector('img');
    if(vid&&vid.src) openStory(vid.src, true); else if(img&&img.src) openStory(img.src, false);
  }, true);
  function fixVideos(){
    document.querySelectorAll('video').forEach(function(v){ if(v.dataset.zedFinalVideo) return; v.dataset.zedFinalVideo='1'; v.setAttribute('playsinline',''); v.muted=true; v.loop=true; try{ var io=new IntersectionObserver(function(en){ en.forEach(function(x){ if(x.isIntersecting) v.play().catch(function(){}); else v.pause(); }); }, {threshold:0.3}); io.observe(v); }catch(e){} });
  }
  // MENU + : Publier / Story / Reel / En direct / Note
  var plusMenu=null;
  function buildMenu(){ if(plusMenu) return; plusMenu=document.createElement('div'); plusMenu.id='zedPlusMenu'; plusMenu.innerHTML='<button data-plus="publish">✏️ Publier</button><button data-plus="story">⊕ Story</button><button data-plus="reel">🎬 Reel</button><button data-plus="live">📹 En direct</button><button data-plus="note">💬 Note</button>'; document.body.appendChild(plusMenu); plusMenu.querySelectorAll('button').forEach(function(b){ b.onclick=function(){ plusMenu.style.display='none'; openFlow(b.getAttribute('data-plus')); }; }); }
  function openMenu(){ buildMenu(); plusMenu.style.display='block'; }
  function findPlusBtn(){ var btns=document.querySelectorAll('button'); for(var i=0;i<btns.length;i++){ if((btns[i].innerText||'').trim()==='+'||(btns[i].innerText||'').trim()==='＋'){ btns[i].id='zedPlusBtn'; btns[i].onclick=function(e){ e.preventDefault(); e.stopPropagation(); openMenu(); }; return; } } if(!document.getElementById('zedPlusBtn')){ var b=document.createElement('button'); b.id='zedPlusBtn'; b.innerText='+'; b.style.cssText='position:fixed;top:10px;right:60px;z-index:99999;width:40px;height:40px;border-radius:50%;background:#111;color:#fff;font-size:24px;border:none;cursor:pointer'; b.onclick=function(e){ e.preventDefault(); openMenu(); }; document.body.appendChild(b); } }
  function makeModal(title){ var m=document.createElement('div'); m.className='zedModal'; m.innerHTML='<div style="display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff;z-index:2"><button data-close style="background:none;border:none;font-size:22px">✕</button><b style="font-size:18px;flex:1;text-align:center">'+title+'</b><span style="width:30px"></span></div><div data-body style="flex:1"></div>'; document.body.appendChild(m); m.querySelector('[data-close]').onclick=function(){ m.remove(); document.body.style.overflow=''; }; document.body.style.overflow='hidden'; m.classList.add('open'); return m; }
  function meHead(){ var me=getMe(); var name=me?((me.prenom||'')+' '+(me.nom||'')):'@zed'; var av=me&&me.avatar?me.avatar:DEFAULT_Z; return '<div style="display:flex;gap:10px;align-items:center;padding:12px"><img src="'+av+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover"><div><b>'+name+'</b><div style="display:flex;gap:6px;margin-top:4px"><span style="background:#E7F3FF;color:#1877F2;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700">🌍 Public ▼</span><span style="background:#E7F3FF;color:#1877F2;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700">📸 Oui ▼</span><span style="background:#E7F3FF;color:#1877F2;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700">◎ Non ▼</span></div></div></div>'; }
  function savePostReal(text, media, kind){ try{ var posts=getPosts(); var me=getMe(); posts.unshift({id:Date.now(), text:text, media:media||'', kind:kind||'post', owner:me?me.username:'@moi', by:me?me.username:'@moi', avatar:me&&me.avatar?me.avatar:DEFAULT_Z, time:Date.now(), likes:[], dislikes:[], comments:[], isPrivate:false}); savePosts(posts); }catch(e){} }
  function pickFile(cb){ var inp=document.createElement('input'); inp.type='file'; inp.accept='image/*,video/*'; inp.onchange=function(){ var f=inp.files[0]; if(!f) return; toast2('Envoi rapide...'); var r=new FileReader(); r.onload=function(){ cb(r.result); }; r.readAsDataURL(f); }; inp.click(); }
  function openPublish(){
    var m=makeModal('Créer une publication'); var body=m.querySelector('[data-body]');
    body.innerHTML=meHead()+'<textarea style="width:calc(100% - 32px);margin:16px;border:none;font-size:20px;outline:none;min-height:80px" id="zedPubText" placeholder="Quoi de neuf ?"></textarea><div style="text-align:center;color:#999">^</div><div id="zedPubPreview" style="padding:0 16px"></div>';
    var opts=[['🖼️','Photo / Vidéo','photo'],['👥','Identifier des personnes','tag'],['😊','Humeur / Activité','mood'],['📍','Je suis là','place'],['📹','Vidéo en direct','live'],['🎨','Couleur d\'arrière-plan','color'],['📷','Appareil photo','camera'],['GIF','GIF','gif'],['🚩','Événement marquant','event'],['🎵','Musique','music'],['📞','Recevoir des appels','call']];
    opts.forEach(function(o){ var b=document.createElement('button'); b.className='zedOpt'; b.innerHTML='<span style="font-size:20px">'+o[0]+'</span> '+o[1]; b.onclick=function(){ if(o[2]==='photo'||o[2]==='camera'){ pickFile(function(data){ document.getElementById('zedPubPreview').innerHTML='<img src="'+data+'" style="width:100%;border-radius:12px">'; body.dataset.media=data; }); } else if(o[2]==='live'){ m.remove(); openFlow('live'); } else if(o[2]==='color'){ var c=prompt('Couleur : jaune, bleu, rose, noir...','jaune'); if(c){ var el=document.getElementById('zedPubText'); el.style.background=c==='jaune'?'#FFD700':c==='bleu'?'#1877F2':c==='rose'?'#FF69B4':'#111'; el.style.color='#fff'; } } else if(o[2]==='mood'){ var h=prompt('Ton humeur ?','🙏 Béni'); if(h){ var t=document.getElementById('zedPubText'); t.value=t.value+' '+h; } } else if(o[2]==='place'){ var p=prompt('Tu es où ?','Abidjan'); if(p){ var t2=document.getElementById('zedPubText'); t2.value=t2.value+' 📍 '+p; } } else if(o[2]==='tag'){ var who=prompt('Identifier qui ? @nom','@'); if(who){ var t3=document.getElementById('zedPubText'); t3.value=t3.value+' avec '+who; } } else { toast2(o[1]+' : écris ton texte et publie, Boss.'); } }; body.appendChild(b); });
    var pub=document.createElement('button'); pub.className='zedBigBtn'; pub.innerText='Publier → Suivant';
    pub.onclick=function(){ var txt=document.getElementById('zedPubText').value.trim(); if(!txt&&!body.dataset.media){ toast2('Écris quelque chose d\'abord.'); return; } savePostReal(txt, body.dataset.media||'', 'post'); m.remove(); document.body.style.overflow=''; toast2('Publié sur ton Mur et ton Fil 💛 Public 🌍'); setTimeout(function(){ location.reload(); },800); };
    body.appendChild(pub);
  }
  function openStory(){
    var m=makeModal('Créer une story'); var body=m.querySelector('[data-body]');
    body.innerHTML='<div style="display:flex;justify-content:space-around;padding:12px;text-align:center"><div data-so="text" style="cursor:pointer"><div style="font-size:22px">Aa</div>Texte</div><div data-so="music" style="cursor:pointer"><div style="font-size:22px">🎵</div>Musique</div><div data-so="collage" style="cursor:pointer"><div style="font-size:22px">⊞</div>Collage</div></div><div style="display:flex;justify-content:space-between;padding:0 16px"><b>Galerie ▼</b><button style="border:1px solid #111;border-radius:999px;padding:6px 12px;background:#fff">🖼️ Sélection multiple</button></div><div style="text-align:center;margin-top:14px"><button data-gallery style="background:#FFD700;border:none;border-radius:999px;padding:12px 22px;font-weight:800">📷 Choisir une photo / vidéo</button></div><div data-preview style="padding:16px"></div>';
    body.querySelectorAll('[data-so]').forEach(function(el){ el.onclick=function(){ var k=el.getAttribute('data-so'); if(k==='text'){ var t=prompt('Écris ton texte de story :','Alhamdoulillah 💛'); if(t){ body.querySelector('[data-preview]').innerHTML='<div style="background:#111;color:#FFD700;padding:40px 20px;text-align:center;border-radius:16px;font-size:28px;font-weight:900">'+t+'</div><button data-share style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:12px;width:100%;margin-top:10px;font-weight:800">Partager la Story</button>'; body.querySelector('[data-share]').onclick=function(){ savePostReal(t,'','story'); m.remove(); toast2('Story publiée 💛 24h'); setTimeout(function(){ location.reload(); },700); }; } } else toast2('Choisis une photo, Boss.'); }; });
    body.querySelector('[data-gallery]').onclick=function(){ pickFile(function(data){ body.querySelector('[data-preview]').innerHTML='<img src="'+data+'" style="width:100%;border-radius:16px"><button data-share style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:12px;width:100%;margin-top:10px;font-weight:800">Partager la Story</button>'; body.querySelector('[data-share]').onclick=function(){ savePostReal('Ma story 💛', data, 'story'); m.remove(); toast2('Story publiée 💛 24h'); setTimeout(function(){ location.reload(); },700); }; }); };
  }
  function openReel(){
    var m=makeModal('Créer un Reel'); var body=m.querySelector('[data-body]');
    body.innerHTML='<div style="padding:16px;text-align:center">🎬 Reel - Vidéo courte</div><div style="text-align:center"><button data-pick style="background:#FFD700;border:none;border-radius:999px;padding:12px 22px;font-weight:800">🎥 Choisir une vidéo</button></div><div data-preview style="padding:16px"></div>';
    body.querySelector('[data-pick]').onclick=function(){ pickFile(function(data){ body.querySelector('[data-preview]').innerHTML='<video src="'+data+'" controls style="width:100%;border-radius:16px"></video><button data-share style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:12px;width:100%;margin-top:10px;font-weight:800">Partager le Reel</button>'; body.querySelector('[data-share]').onclick=function(){ savePostReal('Mon Reel 🎬', data, 'reel'); m.remove(); toast2('Reel publié 🎬'); setTimeout(function(){ location.reload(); },700); }; }); };
  }
  function openLive(){
    var m=makeModal('En direct'); var body=m.querySelector('[data-body]'); body.style.background='#111'; body.style.color='#fff';
    body.innerHTML='<div style="padding:16px"><div style="text-align:right;line-height:2.2">Flash désactivé ⚡<br>Pivoter 🔄<br>Stickers 😊<br>Désactiver le micro 🎤<br>Décoration désactivée ✨</div><input placeholder="Appuyez pour ajouter une description..." style="width:100%;margin-top:20px;padding:12px;border-radius:10px;border:none"><div style="margin-top:12px">↗️ Partager sur<br><b>Story : activé</b></div><button data-start style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:14px;width:100%;margin-top:16px;font-size:16px;font-weight:800">Lancer un direct</button></div>';
    body.querySelector('[data-start]').onclick=function(){ toast2('Direct lancé 📹 Tes amis te voient.'); m.remove(); document.body.style.overflow=''; };
  }
  function openNote(){
    var m=makeModal('Nouvelle note'); var body=m.querySelector('[data-body]'); var me=getMe();
    body.innerHTML='<div style="text-align:center;padding:10px"><div style="background:#E7F3FF;border-radius:999px;display:inline-block;padding:10px 20px">Partagez vos idées...</div><div style="margin:12px 0"><img src="'+(me&&me.avatar?me.avatar:DEFAULT_Z)+'" style="width:70px;height:70px;border-radius:50%;object-fit:cover"></div><div style="background:#F0F2F5;border-radius:14px;padding:16px;margin:0 16px;text-align:left"><b>Partager vos réflexions avec Notes</b><br><br>💬 Les notes sont un moyen simple de vous exprimer.<br><br>🕐 Les notes sont partagées pendant 24 heures.<br><br>🔒 Personne d\'autre que vous ne peut voir les réponses.</div><button data-ok style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:13px;width:calc(100% - 32px);margin:16px;font-weight:800">OK</button></div>';
    body.querySelector('[data-ok]').onclick=function(){
      body.innerHTML='<div style="text-align:center;padding:10px"><input id="zedNoteInput" maxlength="60" placeholder="Partagez vos idées..." style="border:none;background:#F0F2F5;border-radius:999px;padding:12px 18px;font-size:16px;text-align:center;width:80%"><div id="zedNoteCount" style="margin:8px;color:#888">0/60</div><div style="display:flex;gap:8px;justify-content:center"><button style="border:none;border-radius:50%;width:38px;height:38px">🎵</button><button style="border:none;border-radius:50%;width:38px;height:38px">GIF</button><button style="border:none;border-radius:50%;width:38px;height:38px">😊</button></div><div style="margin-top:16px">Partagée avec Ami(e)s pendant 24 heures.<br><b style="color:#1877F2">Modifier</b></div><button data-share-note style="background:#1877F2;color:#fff;border:none;border-radius:10px;padding:13px;width:calc(100% - 32px);margin:16px;font-weight:800">Partager</button></div>';
      var inp=body.querySelector('#zedNoteInput'); inp.oninput=function(){ body.querySelector('#zedNoteCount').innerText=inp.value.length+'/60'; }; inp.focus();
      body.querySelector('[data-share-note]').onclick=function(){ var v=inp.value.trim(); if(!v){ toast2('Écris ta note d\'abord.'); return; } savePostReal('📝 Note : '+v,'','note'); m.remove(); document.body.style.overflow=''; toast2('Note partagée pour 24h 💬'); };
    };
  }
  function openFlow(kind){ if(kind==='publish') openPublish(); else if(kind==='story') openStory(); else if(kind==='reel') openReel(); else if(kind==='live') openLive(); else if(kind==='note') openNote(); }
  window.zedOpenFlow=openFlow;
  // PUBLICATION VRAIE - Téléchargement + Brouillon
  function openRealPublish(){
    var old=document.getElementById('zedRealPub'); if(old) old.remove();
    var m=document.createElement('div'); m.id='zedRealPub';
    m.style.cssText='position:fixed;inset:0;z-index:999997;background:#fff;display:flex;flex-direction:column;overflow-y:auto';
    var me=getMe(); var name=me?((me.prenom||'')+' '+(me.nom||'')):'@zed'; var av=me&&me.avatar?me.avatar:DEFAULT_Z;
    m.innerHTML='<div style="display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff;z-index:2"><button data-back style="background:none;border:none;font-size:24px">‹</button><b style="font-size:18px;flex:1">Créer une publication</b><button data-next style="background:#1877F2;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-weight:800">Suivant</button></div>'
    + '<div style="display:flex;gap:10px;padding:12px"><img src="'+av+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover"><div><b>'+name+'</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><span style="background:#E7F3FF;color:#1877F2;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">🌍 Public ▼</span><span style="background:#E7F3FF;color:#1877F2;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">+ Album ▼</span></div><div style="display:flex;gap:6px;margin-top:6px"><span style="background:#E7F3FF;color:#1877F2;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">❗ Oui ▼</span><span style="background:#E7F3FF;color:#1877F2;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">◎ Non ▼</span></div></div></div>'
    + '<textarea id="zedRealText" placeholder="Dites quelque chose à propos de cette vidéo..." style="width:calc(100% - 32px);margin:8px 16px;border:none;font-size:17px;outline:none;min-height:60px"></textarea>'
    + '<div id="zedRealPreview" style="padding:0 16px;text-align:center;color:#888">Touche en bas 🖼️ pour ajouter une photo ou vidéo.<br>Ça va vraiment se télécharger.</div>'
    + '<div id="zedRealProgress" style="display:none;padding:0 16px"><div style="background:#eee;border-radius:999px;overflow:hidden"><div id="zedRealBar" style="height:10px;background:#1877F2;width:0%"></div></div><div id="zedRealPct" style="text-align:center;font-size:13px;margin-top:4px">0%</div></div>'
    + '<div style="display:flex;justify-content:space-around;border-top:1px solid #eee;padding:12px;position:sticky;bottom:0;background:#fff"><button data-pick-photo style="background:none;border:none;font-size:24px">🖼️</button><button data-pick-tag style="background:none;border:none;font-size:24px">👥</button><button data-pick-mood style="background:none;border:none;font-size:24px">😊</button><button data-pick-place style="background:none;border:none;font-size:24px">📍</button><button style="background:none;border:none;font-size:24px">⋯</button></div>';
    document.body.appendChild(m); document.body.style.overflow='hidden';
    var mediaData='';
    function closeWithDraft(){
      var txt=m.querySelector('#zedRealText').value.trim();
      if(txt||mediaData){
        var sheet=document.createElement('div');
        sheet.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:999999;background:#fff;border-radius:20px 20px 0 0;padding:20px;box-shadow:0 -10px 30px rgba(0,0,0,.3)';
        sheet.innerHTML='<div style="width:40px;height:5px;background:#ddd;border-radius:999px;margin:0 auto 16px"></div><b style="font-size:18px">Vous souhaitez terminer votre publication plus tard ?</b><br><br><button data-draft style="display:flex;width:100%;background:none;border:none;padding:14px 0;font-size:16px;text-align:left">📄 Enregistrer en tant que brouillon</button><button data-cancel style="display:flex;width:100%;background:none;border:none;padding:14px 0;font-size:16px;text-align:left">🗑️ Annuler la publication</button><button data-continue style="display:flex;width:100%;background:none;border:none;padding:14px 0;font-size:16px;text-align:left">✓ Continuer les modifications</button>';
        document.body.appendChild(sheet);
        sheet.querySelector('[data-draft]').onclick=function(){ try{ localStorage.setItem('zedbook_draft', JSON.stringify({text:txt, media:mediaData, time:Date.now()})); }catch(e){} sheet.remove(); m.remove(); document.body.style.overflow=''; toast2('Brouillon enregistré 📄'); };
        sheet.querySelector('[data-cancel]').onclick=function(){ sheet.remove(); m.remove(); document.body.style.overflow=''; toast2('Publication annulée.'); };
        sheet.querySelector('[data-continue]').onclick=function(){ sheet.remove(); };
      } else { m.remove(); document.body.style.overflow=''; }
    }
    m.querySelector('[data-back]').onclick=closeWithDraft;
    m.querySelector('[data-next]').onclick=function(){ var txt=m.querySelector('#zedRealText').value.trim(); if(!txt&&!mediaData){ toast2('Écris quelque chose ou ajoute une photo / vidéo.'); return; } savePostReal(txt, mediaData, 'post'); m.remove(); document.body.style.overflow=''; toast2('Publié pour de vrai 💛 Sur ton Mur + Fil, Public 🌍'); setTimeout(function(){ location.reload(); },900); };
    m.querySelector('[data-pick-photo]').onclick=function(){
      var inp=document.createElement('input'); inp.type='file'; inp.accept='image/*,video/*';
      inp.onchange=function(){ var f=inp.files[0]; if(!f) return; var isVideo=f.type.indexOf('video')>=0; toast2('Téléchargement en cours... '+f.name); var prog=m.querySelector('#zedRealProgress'); prog.style.display='block'; var bar=m.querySelector('#zedRealBar'); var pct=m.querySelector('#zedRealPct'); var r=new FileReader(); r.onprogress=function(e){ if(e.lengthComputable){ var pc=Math.round(e.loaded/e.total*100); bar.style.width=pc+'%'; pct.innerText=pc+'% - '+f.name; } }; r.onload=function(){ bar.style.width='100%'; pct.innerText='100% - Téléchargé ✓'; mediaData=r.result; var prev=m.querySelector('#zedRealPreview'); if(isVideo) prev.innerHTML='<video src="'+mediaData+'" controls style="width:100%;border-radius:12px"></video>'; else prev.innerHTML='<img src="'+mediaData+'" style="width:100%;border-radius:12px">'; toast2('Téléchargé pour de vrai ✓ Prêt à partager.'); }; r.readAsDataURL(f); };
      inp.click();
    };
    m.querySelector('[data-pick-tag]').onclick=function(){ var who=prompt('Identifier qui ? @nom','@'); if(who){ var t=m.querySelector('#zedRealText'); t.value=t.value+' avec '+who; } };
    m.querySelector('[data-pick-mood]').onclick=function(){ var h=prompt('Humeur ?','🙏 Béni'); if(h){ var t2=m.querySelector('#zedRealText'); t2.value=t2.value+' '+h; } };
    m.querySelector('[data-pick-place]').onclick=function(){ var p=prompt('Tu es où ?','Abidjan'); if(p){ var t3=m.querySelector('#zedRealText'); t3.value=t3.value+' 📍 '+p; } };
  }
    document.addEventListener('click', function(e){
    var t=e.target; if(!t||!t.closest) return;
    if(t.closest('#zedRealPub')) return;
    if(t.tagName==='TEXTAREA' || (t.tagName==='INPUT' && (t.placeholder||'').toLowerCase().indexOf('quoi de neuf')>=0)){ e.preventDefault(); e.stopPropagation(); openRealPublish(); }
  }, true);
  // PARAMETRES + IA DANS PARAMETRES
  function openAIBox(){ var box=document.getElementById('zedAIbox'); if(box){ box.style.display='block'; } }
  function fixSettingsIA(){
    var btn=document.getElementById('zedAIbtn'); if(btn) btn.style.display='none';
    document.querySelectorAll('button,div,a').forEach(function(el){
      var t=(el.innerText||'').trim().toLowerCase();
      if((t.indexOf('param')>=0||t.indexOf('settings')>=0||t.indexOf('réglages')>=0||t.indexOf('reglages')>=0) && !el.dataset.iaFixed){
        el.dataset.iaFixed='1';
        el.addEventListener('click', function(){
          setTimeout(function(){
            if(!document.getElementById('zedAIinSettings')){
              var b=document.createElement('button'); b.id='zedAIinSettings'; b.innerText='💛 IA Zedbook - Poser une question';
              b.style.cssText='display:block;width:calc(100% - 32px);margin:16px;background:linear-gradient(135deg,#FFD700,#FF9D00);color:#111;font-weight:900;border:none;border-radius:10px;padding:13px;font-size:16px;cursor:pointer';
              b.onclick=function(){ openAIBox(); };
              var box=document.getElementById('zedAIbox'); if(box) document.body.appendChild(box);
              var parent=document.querySelector('.zedModal.open')||document.body; parent.appendChild(b);
            }
          },500);
        });
      }
      if((t==='ia zedbook'||t.indexOf('ia zedbook')>=0) && el.id!=='zedAIbtn' && !el.dataset.iaFixed2){
        el.dataset.iaFixed2='1'; el.onclick=function(){ openAIBox(); };
      }
    });
    var inp=document.getElementById('zedAIinput'); if(inp) inp.placeholder='Écris-moi dans ta langue...';
  }
  // LANCEMENT
  fixEyes(); fixCreate(); fillCountries(); fixPhoneCodes(); fixAvatars(); fixPosts(); fixVideos(); findPlusBtn(); fixSettingsIA();
  setInterval(function(){ fixEyes(); fixCreate(); fillCountries(); fixPhoneCodes(); fixAvatars(); fixPosts(); fixVideos(); findPlusBtn(); fixSettingsIA(); }, 1500);
  toast2('Zedbook Total prêt 💛 Yeux + Connexion + Profil + Stories + Posts + + + Upload.');
})();
setTimeout(function(){
  try{
    var s = localStorage.getItem('zedbook_current');
    if(s){
      window.currentUser = JSON.parse(s);
      if(!window.currentUser.username){
        window.currentUser.username = window.currentUser.name || window.currentUser.handle || 'zed';
      }
    }
  }catch(e){}
}, 1000);
setTimeout(function(){
  // 1. BOUTON MENU = ouvre le tiroir direct
  var menu = document.querySelector('button[onclick*="openSettings"]');
  if(menu){
    menu.onclick = null;
    menu.addEventListener('click', function(){
      var d = document.getElementById('settingsDrawer');
      var o = document.getElementById('overlay');
      if(d) d.classList.add('open');
      if(o) o.classList.add('show');
      alert('MENU OUVERT PAR PATCH');
    });
  }
  // 2. BOUTON + = il clique sur Quoi de neuf qui marche
  var plus = document.querySelector('button[onclick*="openComposer"]');
  if(plus){
    plus.onclick = null;
    plus.addEventListener('click', function(){
      var q = document.querySelector('[onclick*="openComposer"]');
      if(q && q !== plus) q.click();
      else alert('PLUS CLIQUE PAR PATCH');
    });
  }
}, 1000);
