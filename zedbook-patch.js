// ZEDBOOK PATCH V4.3 - RESET AUTO UNE FOIS
(function(){
  // RESET AUTO : efface les vieux doublons locaux une seule fois
  if(!localStorage.getItem('zb_reset_v43')){
    try{
      localStorage.setItem('zb_reset_v43','1');
      localStorage.removeItem('zb_posts_envoye');
      localStorage.removeItem('zb_vues_jour');
      localStorage.removeItem('zb_views_pushed');
      indexedDB.deleteDatabase('ZEDBOOK_DB');
      setTimeout(function(){ location.reload(); }, 500);
      return;
    }catch(e){}
  }
  var U="https://cifypzoizqqzediyaduy.supabase.co";
  var K="sb_publishable_D0mS6XXDvMLubCqWVste5g_GcGesdLn";
  var HEAD={"apikey":K,"Authorization":"Bearer "+K,"Content-Type":"application/json","Prefer":"return=minimal"};
  var GET={"apikey":K,"Authorization":"Bearer "+K};
  function monNom(){
    try{ var u=JSON.parse(localStorage.getItem('zb_user')||'{}');
      return ((u.prenom||'')+' '+(u.nom||'')).trim()||u.username||'BOSS';
    }catch(e){ return 'BOSS'; }
  }
  function monId(){
    try{ var u=JSON.parse(localStorage.getItem('zb_user')||'{}');
      return u.username||u.id||monNom();
    }catch(e){ return monNom(); }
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
  function dedupe(list){
    var seen={}; var out=[];
    list.forEach(function(p){
      var key=(p.text||"")+"|"+(p.img||"");
      if(!key || seen[key]) return;
      seen[key]=true; out.push(p);
    });
    out.sort(function(a,b){ return (b.id||0)-(a.id||0); });
    return out;
  }
  function dejaVu(txt){
    var v=JSON.parse(localStorage.getItem('zb_vues_jour')||'{}');
    return v[txt+"|"+new Date().toDateString()]===true;
  }
  function marquerVu(txt){
    var v=JSON.parse(localStorage.getItem('zb_vues_jour')||'{}');
    v[txt+"|"+new Date().toDateString()]=true;
    localStorage.setItem('zb_vues_jour',JSON.stringify(v));
  }
  async function envoyerVue(txt,duree){
    if(!txt || dejaVu(txt)) return;
    var all=await lireDB(); var moi=monNom();
    for(var i=0;i<all.length;i++){ if(all[i].text===txt && all[i].name===moi) return; }
    try{
      var r=await fetch(U+"/rest/v1/post_views",{method:"POST",headers:HEAD,body:JSON.stringify({post_content:txt,viewer_name:moi,viewer_id:String(monId()),duration_seconds:duree||3})});
      if(r.ok) marquerVu(txt);
    }catch(e){}
  }
  function observer(){
    var cards=document.querySelectorAll('.card');
    cards.forEach(function(card){
      if(card.dataset.zbObs) return;
      card.dataset.zbObs="1";
      var txtEl=card.querySelector('p');
      var txt=txtEl?txtEl.innerText:"";
      if(!txt) return;
      var seen=0;
      var iv=setInterval(function(){
        var rect=card.getBoundingClientRect();
        var visible=rect.top<window.innerHeight && rect.bottom>0;
        if(visible){ seen++; } else { seen=0; }
        if(seen>=3){ clearInterval(iv); envoyerVue(txt,3); }
      },1000);
    });
  }
  setInterval(observer,2000);
  async function recompter(){
    try{
      var r=await fetch(U+"/rest/v1/post_views?select=post_content,viewer_id",{headers:GET});
      var rows=await r.json(); if(!Array.isArray(rows)) return;
      var counts={}; var seenSet={};
      rows.forEach(function(x){
        var k=x.post_content+"|"+x.viewer_id;
        if(seenSet[k]) return; seenSet[k]=true;
        counts[x.post_content]=(counts[x.post_content]||0)+1;
      });
      for(var txt in counts){
        await fetch(U+"/rest/v1/posts?content=eq."+encodeURIComponent(txt),{method:"PATCH",headers:HEAD,body:JSON.stringify({views:counts[txt]})});
      }
    }catch(e){}
  }
  async function syncUp(){
    var all=dedupe(await lireDB());
    await ecrireDB(all);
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
      if(txt && deja.has(txt)) continue;
      if(media && media.length>800000) media="";
      var body={author_name:p.name||monNom(),content:txt,image_url:media,visibility:"public",views:p.views||0};
      try{ await fetch(U+"/rest/v1/posts",{method:"POST",headers:HEAD,body:JSON.stringify(body)}); }catch(e){}
    }
  }
  async function syncDown(){
    try{
      var r=await fetch(U+"/rest/v1/posts?select=*&order=created_at.desc&limit=100",{headers:GET});
      var supa=await r.json(); if(!Array.isArray(supa)) return;
      var local=dedupe(await lireDB());
      var map={}; local.forEach(function(p){ if(p.text) map[p.text]=p; });
      var changed=false;
      supa.forEach(function(s){
        var txt=s.content||""; if(!txt) return;
        if(map[txt]){
          if(typeof s.views==='number' && s.views>(map[txt].views||0)){ map[txt].views=s.views; changed=true; }
          return;
        }
        local.unshift({id:Date.now()+Math.floor(Math.random()*100000),name:s.author_name||'ZEDBOOK',username:'@zedbook',text:txt,img:s.image_url||'',vid:(s.image_url||'').indexOf('data:video')===0,[STRIPPED]
        changed=true;
      });
      local=dedupe(local);
      if(changed){ await ecrireDB(local); if(typeof loadFromDB==='function') loadFromDB(); }
    }catch(e){}
  }
  async function syncAll(){ await syncUp(); await syncDown(); await recompter(); }
  setInterval(syncAll,5000); setTimeout(syncAll,3000);
})();
