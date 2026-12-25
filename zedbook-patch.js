// ZEDBOOK PATCH - Correction des 3 boutons - Par le Grand Patron
(function(){
  function findBtn(txt){
    var btns = document.querySelectorAll('button');
    for(var i=0;i<btns.length;i++){
      if((btns[i].innerText||'').trim().indexOf(txt)===0) return btns[i];
    }
    return null;
  }
  // 1. OEIL
  var eyeBtns = document.querySelectorAll('button');
  eyeBtns.forEach(function(b){
    if(b.innerText.indexOf('👁')>=0 || b.innerText.indexOf('👀')>=0){
      b.type = 'button';
      b.onclick = function(e){
        e.preventDefault(); e.stopPropagation();
        var p = document.getElementById('pass');
        if(!p) return;
        if(p.type === 'password'){ p.type='text'; b.innerText='🙈'; }
        else { p.type='password'; b.innerText='👁️'; }
      };
    }
  });
  // 2. CREER UN COMPTE
  var createBtn = findBtn('Créer un compte');
  if(createBtn){
    createBtn.type = 'button';
    createBtn.onclick = function(e){
      e.preventDefault(); e.stopPropagation();
      var m = document.getElementById('signupModal');
      if(m){ m.classList.remove('hidden'); m.style.display='flex'; m.style.zIndex='9999'; }
      var a = document.getElementById('authBox');
      if(a) a.classList.add('hidden');
      document.body.style.overflow='hidden';
      try{ toast('Inscription ouverte.'); }catch(err){}
    };
  }
  console.log('PATCH BOUTONS ZEDBOOK OK');
})();
