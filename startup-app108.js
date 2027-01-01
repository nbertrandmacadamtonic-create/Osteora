/* APP108 — orchestration unique du démarrage. Aucun stockage utilisateur modifié. */
(function(){
  'use strict';
  if(window.OSTEO_BOOT108)return;
  const root=document.documentElement;
  root.classList.add('op-boot-pending108');
  let dom=false, auth=null, finishing=false, released=false, configPromise=null, dataTimer=null;
  const marks={catalogue:false,quiz:false};
  let resolveReady;
  const ready=new Promise(r=>{resolveReady=r;});
  function readyOverlay(){
    const n=document.getElementById('opStartup108');
    if(n){n.querySelector('button').onclick=()=>location.reload();}
  }
  function slow(){
    if(released)return;
    const n=document.getElementById('opStartup108');
    if(n){n.querySelector('[data-boot-status]').textContent='Connexion en cours…';n.querySelector('button').hidden=false;}
  }
  function config(){
    if(window.OSTEO_SUPABASE)return Promise.resolve(window.OSTEO_SUPABASE);
    if(configPromise)return configPromise;
    configPromise=new Promise(resolve=>{
      // La configuration est normalement déjà exécutée par le script defer.
      const s=document.createElement('script');
      s.src='supabase-config.js?v=108';
      s.dataset.opConfigRetry108='1';
      let done=false;
      const finish=()=>{if(done)return;done=true;clearTimeout(timer);resolve(window.OSTEO_SUPABASE||null);};
      const timer=setTimeout(()=>{s.remove();finish();},6000);
      s.onload=finish;s.onerror=finish;
      document.head.appendChild(s);
    }).finally(()=>{configPromise=null;});
    return configPromise;
  }
  function afterPaint(){
    return new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve();}};requestAnimationFrame(()=>requestAnimationFrame(finish));setTimeout(finish,200);});
  }
  async function finish(){
    if(finishing||released||!dom||!auth)return;
    finishing=true;
    // Le contrôle des CGU reste obligatoire. Aucune entrée privée automatique
    // tant que l'acceptation n'est pas confirmée.
    try{
      if(auth.signed && !auth.recovery && document.querySelector('.screen.active')?.id==='welcome'){
        const accepted=await Promise.race([
          Promise.resolve(window.OSTEO_CGU_APP69?.verify?.()).catch(()=>false),
          new Promise(r=>setTimeout(()=>r(false),4000))
        ]);
        if(accepted===true && window.OSTEO_AUTH?.isAuthenticated?.() && document.querySelector('.screen.active')?.id==='welcome'){
          window.go('home');
        }
      }
      window.OSTEO_NAV56?.refresh?.();
    }catch(e){console.warn('[APP108] Navigation initiale',e);}
    await afterPaint();
    root.classList.remove('op-boot-pending108');
    document.getElementById('opStartup108')?.remove();
    released=true;resolveReady();
    window.dispatchEvent(new CustomEvent('osteo-startup-ready108',{detail:{...marks}}));
  }
  function evaluate(){
    if(!dom||!auth||released||finishing)return;
    if(marks.catalogue&&marks.quiz){clearTimeout(dataTimer);finish();return;}
    if(!dataTimer)dataTimer=setTimeout(finish,2500);
  }
  function authReady(value){auth=value||{signed:false,recovery:false};evaluate();}
  function mark(name){if(name in marks){marks[name]=true;evaluate();}}
  window.OSTEO_BOOT108={version:108,config,ready,authReady,mark,get state(){return {dom,authReady:!!auth,released,...marks};}};
  document.addEventListener('DOMContentLoaded',()=>{dom=true;readyOverlay();evaluate();},{once:true});
  setTimeout(slow,12000);
})();