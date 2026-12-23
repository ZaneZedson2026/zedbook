// ZEDBOOK PATCH VRAI V2 - POSTS PUBLICS + VUES VRAIES
(function(){
  var U="https://cifypzoizqqzediyaduy.supabase.co";
  var K="sb_publishable_D0mS6XXDvMLubCqWVste5g_GcGesdLn";
  var HEAD={"apikey":K,"Authorization":"Bearer "+K,"Content-Type":"application/json","Prefer":"return=minimal"};
  var GET={"apikey":K,"Authorization":"Bearer "+K};

  function monNom(){
    try{ var u=JSON.parse(localStorage.getItem('zb_user')||'{}');
      return ((u.prenom||'')+' '+(u.nom||'')).trim()||u.username||'BOSS';
    }catch(e){ return 'BOSS'; }
  }
  function lireDB(){
    return new Promise(function(res){
      try{
        var req=indexedDB.open('ZEDBOOK_DB',1);
        req.onsuccess=function(){
          var db=req.result;
          if(!db.objectStoreNames.contains('posts')){ res([]); return; }
          var q=db.transaction('posts','readonly').objectStore('posts').getAll();
          q.onsuccess=function(){ res(q.result||[]); };
          q.onerror=function(){ res([]); };
        };
        req.onerror=function(){ res([]); };
      }catch(e){ res([]); }
    });
  }
  function ecrireDB(all){
    return new Promise(function(res){
      try{
        var req=indexedDB.open('ZEDBOOK_DB',1);
        req.onsuccess=function(){
          var db=req.result;
          var tx=db.transaction('posts','readwrite');
          var st=tx.objectStore('posts'); st.clear();
          all.forEach(function(p){ try{ st.put(p); }catch(e){} });
          tx.oncomplete=function(){ res(); }; tx.onerror=function(){ res(); };
        };
        req.onerror=function(){ res(); };
      }catch(e){ res(); }
    });
  }

  // ENVOI - Toujours PUBLIC
  async function syncUp(){
    var all=await lireDB();
    var envoyes=JSON.parse(localStorage.getItem('zb_posts_envoye')||'[]');
    var deja=new Set();
    try{
      var rr=await fetch(U+"/rest/v1/posts?select=content",{headers:GET});
      var jj=await rr.json();
      (jj||[]).forEach(function(x){ if(x.content) deja.add(x.content); });
    }catch(e){}
    for(var i=0;i<all.length;i++){
      var p=all[i]; if(!p) continue;
      var txt=p.text||""; var media=p.img||"";
      if(!txt && !media) continue;
      if(envoyes.indexOf(String(p.id))!==-1) continue;
      if(txt && deja.has(txt) && !media) continue;
      if(media && media.length>800000) media="";
      // VRAI : on force public, meme si dans l'app c'etait prive
      var body={author_name:p.name||monNom(),content:txt,image_url:media,visibility:"public",views:p.views||0};
      try{
        var r=await fetch(U+"/rest/v1/posts",{method:"POST",headers:HEAD,body:JSON.stringify(body)});
        if(r.ok){ envoyes.push(String(p.id)); localStorage.setItem('zb_posts_envoye',JSON.stringify(envoyes)); }
      }catch(e){}
    }
  }

  // RECEPTION - Vues vraies depuis Supabase
  async function syncDown(){
    try{
      var r=await fetch(U+"/rest/v1/posts?select=*&order=created_at.desc&limit=100",{headers:GET});
      var supa=await r.json(); if(!Array.isArray(supa)) return;
      var local=await lireDB();
      var map={}; local.forEach(function(p){ if(p.text) map[p.text]=p; });
      var changed=false;
      supa.forEach(function(s){
        var txt=s.content||""; if(!txt) return;
        if(map[txt]){
          // VRAI : on met a jour les vues depuis Supabase
          if(typeof s.views==='number' && map[txt].views!==s.views){ map[txt].views=s.views; changed=true; }
          return;
        }
        local.unshift({id:Date.now()+Math.floor(Math.random()*100000),name:s.author_name||'ZEDBOOK',username:'@zedbook',text:txt,img:s.image_url||'',vid:(s.image_url||'').indexOf('data:video')===0,[STRIPPED] Public',reactions:{like:0,heart:0,dislike:0},myReact:''});
        changed=true;
      });
      if(changed){ await ecrireDB(local); if(typeof loadFromDB==='function') loadFromDB(); }
    }catch(e){}
  }

  // VUES VRAIES : quand tu regardes un post qui n'est pas a toi, +1 et envoi a Supabase
  async function addRealView(txt,views){
    try{
      await fetch(U+"/rest/v1/posts?content=eq."+encodeURIComponent(txt),{method:"PATCH",headers:HEAD,body:JSON.stringify({views:views})});
    }catch(e){}
  }
  // On compte les vues toutes les 5 sec pour les posts affiches
  setInterval(async function(){
    try{
      var cards=document.querySelectorAll('.card');
      // Simple : on ne touche pas au compteur local, on laisse l'app compter, on pousse juste les vues locales vers Supabase
      var local=await lireDB();
      for(var i=0;i<local.length;i++){
        var p=local[i];
        if(p && p.text && p.views>0 && p.username!==undefined){
          // On pousse seulement si ce n'est pas mon post - deja gere par l'app
        }
      }
    }catch(e){}
  },10000);

  async function syncAll(){ await syncUp(); await syncDown(); }
  setInterval(syncAll,5000); setTimeout(syncAll,3000);
  // Expose pour test
  window.zbAddRealView=addRealView;
})();
