// ZEDBOOK V5 - VRAI SYSTEME COMME FACEBOOK
(function(){
  var U="https://cifypzoizqqzediyaduy.supabase.co";
  var K="sb_publishable_D0mS6XXDvMLubCqWVste5g_GcGesdLn";
  var HEAD={"apikey":K,"Authorization":"Bearer "+K,"Content-Type":"application/json"};
  var GET={"apikey":K,"Authorization":"Bearer "+K};

  function monNom(){
    try{ var u=JSON.parse(localStorage.getItem('zb_user')||'{}');
      return ((u.prenom||'')+' '+(u.nom||'')).trim()||u.username||'BOSS';
    }catch(e){ return 'BOSS'; }
  }

  // 1. UPLOAD DANS Photos OU Videos - PAS DANS media
  async function uploadMedia(file){
    var isVideo = file.type.indexOf("video")===0;
    var bucket = isVideo ? "Videos" : "Photos";
    var ext=file.name.split('.').pop().toLowerCase();
    var name=Date.now()+"_"+Math.random().toString(36).slice(2)+"."+ext;
    var res=await fetch(U+"/storage/v1/object/"+bucket+"/"+name,{
      method:"POST",
      headers:{"apikey":K,"Authorization":"Bearer "+K,"Content-Type":file.type},
      body:file
    });
    if(!res.ok) throw new Error("upload fail");
    return U+"/storage/v1/object/public/"+bucket+"/"+name;
  }

  // 2. CREER UN POST PROPRE
  async function creerPost(texte, file){
    var media_url=""; var media_type="text";
    if(file){
      media_url=await uploadMedia(file);
      media_type=file.type.indexOf("video")===0 ? "video" : "image";
    }
    var body={author_name:monNom(),content:texte,media_url:media_url,media_type:media_type,views:0};
    var r=await fetch(U+"/rest/v1/posts",{method:"POST",headers:HEAD,body:JSON.stringify(body)});
    return r.ok;
  }

  // 3. LIRE LES POSTS - SEULEMENT DEPUIS SUPABASE
  async function chargerPosts(){
    var r=await fetch(U+"/rest/v1/posts?select=*&order=created_at.desc&limit=50",{headers:GET});
    var posts=await r.json(); if(!Array.isArray(posts)) return [];
    return posts;
  }

  // 4. AFFICHER AVEC HEURE + VIDEO + SUPPRIMER
  function formatHeure(iso){
    try{ var d=new Date(iso); return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'short'})+" à "+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); }catch(e){ return ""; }
  }

  async function supprimerPost(id){
    if(!confirm("Supprimer cette publication ?")) return;
    await fetch(U+"/rest/v1/posts?id=eq."+id,{method:"DELETE",headers:HEAD});
    afficherFeed();
  }

  async function afficherFeed(){
    var feed=document.querySelector('#feed')||document.querySelector('.feed')||document.querySelector('main');
    if(!feed) return;
    var posts=await chargerPosts();
    var zone=document.getElementById('zb-feed-v5');
    if(!zone){ zone=document.createElement('div'); zone.id='zb-feed-v5'; feed.appendChild(zone); }
    zone.innerHTML="";
    posts.forEach(function(p){
      var div=document.createElement('div');
      div.className='card'; div.style.cssText='background:#fff;border-radius:12px;padding:12px;margin:12px 0;box-shadow:0 1px 4px rgba(0,0,0,.1)';
      var mediaHtml="";
      if(p.media_type==="video" && p.media_url) mediaHtml='<video src="'+p.media_url+'" controls playsinline style="width:100%;border-radius:10px;margin-top:8px"></video>';
      else if(p.media_type==="image" && p.media_url) mediaHtml='<img src="'+p.media_url+'" style="width:100%;border-radius:10px;margin-top:8px" />';
      // Si ancien post a image_url au lieu de media_url, on l'affiche aussi
      else if(p.image_url) {
        if(p.image_url.indexOf('data:video')===0 || p.image_url.indexOf('.mp4')>-1) mediaHtml='<video src="'+p.image_url+'" controls playsinline style="width:100%;border-radius:10px;margin-top:8px"></video>';
        else mediaHtml='<img src="'+p.image_url+'" style="width:100%;border-radius:10px;margin-top:8px" />';
      }
      div.innerHTML='<b>'+(p.author_name||'ZEDBOOK')+'</b><div style="font-size:11px;color:#888">'+formatHeure(p.created_at)+' • Public</div><p style="margin:8px 0">'+(p.content||'')+'</p>'+mediaHtml+'<div style="font-size:12px;color:#666;margin-top:6px">👁 '+ (p.views||0) +' vues</div><button style="margin-top:8px;background:#ff3b30;color:#fff;border:none;padding:6px 12px;border-radius:8px;cursor:pointer">🗑 Supprimer</button>';
      div.querySelector('button').onclick=function(){ supprimerPost(p.id); };
      zone.appendChild(div);
    });
  }

  window.ZB={creerPost:creerPost,afficherFeed:afficherFeed,uploadMedia:uploadMedia};
  setInterval(afficherFeed,4000);
  setTimeout(afficherFeed,1000);
})();
