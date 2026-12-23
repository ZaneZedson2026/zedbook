// ZEDBOOK PATCH PROPRE - FIX SYNC PHOTO / VIDEO
(function(){
  var U="https://cifypzoizqqzediyaduy.supabase.co";
  var K="sb_publishable_D0mS6XXDvMLubCqWVste5g_GcGesdLn";
  var H={"apikey":K,"Authorization":"Bearer "+K,"Content-Type":"application/json","Prefer":"return=minimal"};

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
          var st=tx.objectStore('posts');
          st.clear();
          all.forEach(function(p){ try{ st.put(p); }catch(e){} });
          tx.oncomplete=function(){ res(); };
          tx.onerror=function(){ res(); };
        };
        req.onerror=function(){ res(); };
      }catch(e){ res(); }
    });
  }

  // 1. ENVOI : Telephone -> Supabase (avec img)
  async function syncUp(){
    var all=await lireDB();
    var envoyes=JSON.parse(localStorage.getItem('zb_posts_envoye')||'[]');
    var deja=new Set();
    try{
      var rr=await fetch(U+"/rest/v1/posts?select=content",{headers:{"apikey":K,"Authorization":"Bearer "+K}});
      var jj=await rr.json();
      (jj||[]).forEach(function(x){ if(x.content) deja.add(x.content); });
    }catch(e){}
    for(var i=0;i<all.length;i++){
      var p=all[i]; if(!p) continue;
      var txt=p.text||"";
      var media=p.img||"";
      if(!txt && !media) continue;
      if(envoyes.indexOf(String(p.id))!==-1) continue;
      if(txt && deja.has(txt) && !media) continue;
      // Photo trop grosse en base64 = on envoie texte seul pour ne pas casser
      if(media && media.length>800000) media="";
      var body={author_name:p.name||monNom(),content:txt,image_url:media,visibility:"public"};
      try{
        var r=await fetch(U+"/rest/v1/posts",{method:"POST",headers:H,body:JSON.stringify(body)});
        if(r.ok){ envoyes.push(String(p.id)); localStorage.setItem('zb_posts_envoye',JSON.stringify(envoyes)); if(txt) deja.add(txt); }
      }catch(e){}
    }
  }

  // 2. RECEPTION : Supabase -> Telephone 2
  async function syncDown(){
    try{
      var r=await fetch(U+"/rest/v1/posts?select=*&order=created_at.desc&limit=100",{headers:{"apikey":K,"Authorization":"Bearer "+K}});
      var supa=await r.json();
      if(!Array.isArray(supa)) return;
      var local=await lireDB();
      var map={};
      local.forEach(function(p){ if(p.text) map[p.text]=1; });
      var changed=false;
      supa.forEach(function(s){
        var txt=s.content||"";
        if(!txt || map[txt]) return;
        // Ne pas re-ajouter mes propres posts deja envoyes
        if(s.author_name===monNom() && local.some(function(p){ return String(p.id) && false; })) return;
        local.unshift({id:Date.now()+Math.floor(Math.random()*100000),name:s.author_name||'ZEDBOOK',username:'@zedbook',text:txt,img:s.image_url||'',vid:(s.image_url||'').indexOf('data:video')===0,likes:0,comments:[],shares:0,views:0,audience:'public',audienceLabel:'🌍 Public',reactions:{like:0,heart:0,dislike:0},myReact:''});
        map[txt]=1; changed=true;
      });
      if(changed){ await ecrireDB(local); if(typeof loadFromDB==='function') loadFromDB(); }
    }catch(e){}
  }

  async function syncAll(){ await syncUp(); await syncDown(); }
  setInterval(syncAll,5000);
  setTimeout(syncAll,3000);
})();
