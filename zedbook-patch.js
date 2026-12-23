// ZEDBOOK PATCH V4 - VUES MONETISABLES COMME TIKTOK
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

  // 1. ENVOI VUE VRAIE : 3 sec, pas mon post, 1 fois par jour
  function dejaVu(txt){
    var v=JSON.parse(localStorage.getItem('zb_vues_jour')||'{}');
    var today=new Date().toDateString();
    return v[txt+"|"+today]===true;
  }
  function marquerVu(txt){
    var v=JSON.parse(localStorage.getItem('zb_vues_jour')||'{}');
    var today=new Date().toDateString();
    v[txt+"|"+today]=true;
    localStorage.setItem('zb_vues_jour',JSON.stringify(v));
  }

  async function envoyerVue(txt, duree){
    if(!txt) return;
    if(dejaVu(txt)) return;
    // Anti-triche : pas mes propres posts
    var all=await lireDB();
    var moi=monNom();
    for(var i=0;i<all.length;i++){
      if(all[i].text===txt && all[i].name===moi) return;
    }
    try{
      var r=await fetch(U+"/rest/v1/post_views",{method:"POST",headers:HEAD,body:JSON.stringify({post_content:txt,viewer_name:moi,viewer_id:String(monId()),duration_seconds:duree||3})});
      if(r.ok) marquerVu(txt);
    }catch(e){}
  }

  // 2. OBSERVE : si un post reste 3 sec a l'ecran = 1 vue
  var timers={};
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

  // 3. COMPTE VRAI : compte les vues uniques depuis post_views, met a jour posts.views
  async function recompter(){
    try{
      var r=await fetch(U+"/rest/v1/post_views?select=post_content,viewer_id",{headers:GET});
      var rows=await r.json(); if(!Array.isArray(rows)) return;
      var counts={};
      var seenSet={};
      rows.forEach(function(x){
        var k=x.post_content+"|"+x.viewer_id;
        if(seenSet[k]) return;
        seenSet[k]=true;
        counts[x.post_content]=(counts[x.post_content]||0)+1;
      });
      for(var txt in counts){
        await fetch(U+"/rest/v1/posts?content=eq."+encodeURIComponent(txt),{method:"PATCH",headers:HEAD,body:JSON.stringify({views:counts[txt]})});
      }
    }catch(e){}
  }
  setInterval(recompter,10000);

  // 4. SYNC POSTS (comme avant, creation seulement)
  async function syncUp(){
    var all=await lireDB();
    var envoyes=JSON.parse(localStorage.getItem('zb_posts_envoye')||'[]');
    for(var i=0;i<all.length;i++){
      var p=all[i]; if(!p) continue;
      var txt=p.text||""; var media=p.img||"";
      if(!txt && !media) continue;
      if(envoyes.indexOf(String(p.id))!==-1) continue;
      if(media && media.length>800000) media="";
      var body={author_name:p.name||monNom(),content:txt,image_url:media,visibility:"public",views:p.views||0};
      try{
        var rr=await fetch(U+"/rest/v1/posts",{method:"POST",headers:HEAD,body:JSON.stringify(body)});
        if(rr.ok){ envoyes.push(String(p.id)); localStorage.setItem('zb_posts_envoye',JSON.stringify(envoyes)); }
      }catch(e){}
    }
  }
  setInterval(syncUp,5000); setTimeout(syncUp,3000);
})();
