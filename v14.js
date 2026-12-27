// ===== ZEDBOOK V14 - STORIES + AMIS + CHAT =====
var allStories = JSON.parse(localStorage.getItem('zedbook_stories')||'[]');
var currentChatUser = null;

function getUsersAll(){ return JSON.parse(localStorage.getItem('zedbook_users')||'[]'); }
function getChatsAll(){ return JSON.parse(localStorage.getItem('zedbook_chats')||'{}'); }
function saveChatsAll(c){ localStorage.setItem('zedbook_chats', JSON.stringify(c)); }

// ===== STORIES =====
function renderStories(){
  var row = document.getElementById('storiesRow');
  if(!row) return;
  var html = '<div class="story" onclick="document.getElementById(\'storyInput\').click()"><div class="inner"><div style="font-size:28px">+</div><div>Créer une story</div></div></div>';
  html += allStories.slice(0,20).map(function(s,i){
    var med = s.media_type==='video' ? '<video src="'+s.media_url+'" muted></video>' : '<img src="'+s.media_url+'">';
    return '<div class="story" onclick="openStory('+i+')">'+med+'<div class="inner"><div>'+(s.author||'@user')+'</div></div></div>';
  }).join('');
  row.innerHTML = html;
}
function createStoryFile(inp){
  var f = inp.files[0]; if(!f || !currentUser) return;
  var r = new FileReader();
  r.onload = function(){
    var s = {id:Date.now(), author:currentUser.username, media_url:r.result, media_type:f.type.startsWith('video')?'video':'image', created_at:new Date().toISOString()};
    allStories.unshift(s);
    localStorage.setItem('zedbook_stories', JSON.stringify(allStories));
    renderStories(); toast('Story publiée.');
  };
  r.readAsDataURL(f);
}
function openStory(i){
  var s = allStories[i]; if(!s) return;
  var med = s.media_type==='video' ? '<video src="'+s.media_url+'" autoplay controls style="width:100%;max-height:70vh"></video>' : '<img src="'+s.media_url+'" style="width:100%;border-radius:12px">';
  var box = document.createElement('div');
  box.id = 'storyViewerBox';
  box.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2000;padding:16px;color:#fff';
  box.innerHTML = '<div style="display:flex;justify-content:space-between"><b>'+s.author+'</b><button onclick="document.getElementById(\'storyViewerBox\').remove()" style="background:#fff">✕</button></div><div style="margin-top:16px">'+med+'</div>';
  document.body.appendChild(box);
  setTimeout(function(){ var b=document.getElementById('storyViewerBox'); if(b) b.remove(); }, 8000);
}

// ===== AMIS =====
function loadFriendsPage(){
  var el = document.getElementById('pageFriends');
  if(!el) return;
  var users = getUsersAll().filter(function(u){ return !currentUser || u.phone!==currentUser.phone; });
  el.innerHTML = '<div style="padding:10px"><h3>Amis & Suggestions</h3>'+ (users.length? users.map(function(u){
    return '<div class="card" style="display:flex;gap:10px;align-items:center"><div class="avatar">'+avatarHtml(u)+'</div><div style="flex:1"><b>'+u.username+'</b><div style="color:#777;font-size:12px">'+(u.nom||'')+' '+(u.prenom||'')+'</div></div><button onclick="openChatByPhone(\''+u.phone+'\')">Message</button></div>';
  }).join('') : '<div class="card"><p>Aucun ami pour le moment. Invite tes amis à créer un compte.</p></div>') + '</div>';
  el.classList.remove('hidden');
}

// ===== CHAT =====
function loadChatPage(){
  var el = document.getElementById('pageChat');
  if(!el) return;
  var users = getUsersAll().filter(function(u){ return !currentUser || u.phone!==currentUser.phone; });
  el.innerHTML = '<div style="padding:10px"><h3>Messages</h3>'+ (users.length? users.map(function(u){
    return '<div class="card" style="display:flex;gap:10px;align-items:center;cursor:pointer" onclick="openChatByPhone(\''+u.phone+'\')"><div class="avatar">'+avatarHtml(u)+'</div><div style="flex:1"><b>'+u.username+'</b><div style="color:#777;font-size:13px">Touchez pour discuter</div></div><span>›</span></div>';
  }).join('') : '<div class="card"><p>Aucune discussion. Crée un 2ème compte pour tester.</p></div>') + '</div>';
}
function openChatByPhone(phone){
  var user = getUsersAll().find(function(u){ return u.phone===phone; });
  if(!user){ toast('Utilisateur introuvable.'); return; }
  currentChatUser = user;
  var box = document.createElement('div');
  box.id = 'chatBox';
  box.style.cssText = 'position:fixed;inset:0;background:#f0f2f5;z-index:2000;display:flex;flex-direction:column';
  box.innerHTML = '<div style="background:#fff;padding:12px;display:flex;gap:10px;align-items:center"><button onclick="document.getElementById(\'chatBox\').remove()">←</button><div class="avatar">'+avatarHtml(user)+'</div><b>'+user.username+'</b></div><div id="chatMsgs" style="flex:1;overflow:auto;padding:12px"></div><div style="display:flex;gap:8px;padding:10px;background:#fff"><input id="chatInp" placeholder="Écris un message..." style="margin:0"><button onclick="sendChatMsg()" style="background:#FF9D00;color:#fff">Envoyer</button></div>';
  document.body.appendChild(box);
  renderChatMsgs();
}
function renderChatMsgs(){
  var box = document.getElementById('chatMsgs'); if(!box || !currentChatUser) return;
  var key = [currentUser.phone, currentChatUser.phone].sort().join('_');
  var chats = getChatsAll();
  var msgs = chats[key]||[];
  box.innerHTML = msgs.length? msgs.map(function(m){
    var me = m.from===currentUser.phone;
    return '<div style="background:'+(me?'#FFD700':'#fff')+';padding:10px 14px;border-radius:16px;margin-bottom:8px;max-width:80%;margin-left:'+(me?'auto':'0')+'">'+String(m.text).replace(/</g,'&lt;')+'</div>';
  }).join('') : '<p style="text-align:center;color:#777">Dites bonjour à '+currentChatUser.username+'</p>';
  box.scrollTop = box.scrollHeight;
}
function sendChatMsg(){
  var inp = document.getElementById('chatInp'); if(!inp) return;
  var t = inp.value.trim(); if(!t || !currentChatUser) return;
  var key = [currentUser.phone, currentChatUser.phone].sort().join('_');
  var chats = getChatsAll(); chats[key] = chats[key]||[];
  chats[key].push({from:currentUser.phone, text:t, time:new Date().toISOString()});
  saveChatsAll(chats); inp.value=''; renderChatMsgs();
}

// ===== BRANCHE LES BOUTONS EXISTANTS =====
var _oldShowPage = window.showPage;
window.showPage = function(p){
  if(p==='friends'){ loadFriendsPage(); return; }
  if(p==='chat'){ loadChatPage(); return; }
  if(_oldShowPage) _oldShowPage(p);
};

// Input story caché + rendu au démarrage
if(!document.getElementById('storyInput')){
  var si = document.createElement('input');
  si.type='file'; si.id='storyInput'; si.accept='image/*,video/*'; si.style.display='none';
  si.onchange = function(){ createStoryFile(this); };
  document.body.appendChild(si);
}
setTimeout(renderStories, 500);
console.log('Zedbook V14 - Stories + Amis + Chat prêts');
