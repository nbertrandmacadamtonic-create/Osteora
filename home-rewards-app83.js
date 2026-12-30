/* Ostéo Pratik — module trophées v100 : intégration directe dans le bouton central.
   Compatible avec l'ancien index ; aucun calcul de coordonnées ni calque flottant. */
(function(){
  'use strict';
  if(window.OSTEO_HOME_REWARDS83?.version==='100.0-centered')return;
  const $=id=>document.getElementById(id);
  const icon="<svg class=\"op-home-trophy-icon82\" viewBox=\"0 0 64 64\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M19 8h26v8h8v8c0 10-6 17-15 19v5h9v8H17v-8h9v-5C17 41 11 34 11 24v-8h8V8Zm0 16h-2c0 5 2 9 6 11-2-3-4-7-4-11Zm28 0c0 4-2 8-4 11 4-2 6-6 6-11h-2ZM25 14v10c0 8 3 13 7 13s7-5 7-13V14H25Z\"/></svg>";
  const css="/* APP82 — un unique bouton trophée, au centre de la grille de l'accueil.\n   Le pictogramme d'origine est dans le bouton lui-même : aucun calque flottant. */\nhtml body main.app > #home.screen > .home-orbit > .center-button.op-home-trophy-centered {\n  position:absolute !important;\n  top:50% !important;left:50% !important;right:auto !important;bottom:auto !important;\n  transform:translate(-50%,-50%) !important;\n  display:grid !important;grid-template-columns:minmax(0,1fr) !important;grid-template-rows:minmax(0,1fr) !important;\n  place-items:center !important;place-content:stretch !important;\n  aspect-ratio:1;box-sizing:border-box !important;z-index:10 !important;\n  border-radius:50% !important;border:2px solid rgba(255,211,109,.88) !important;\n  background:radial-gradient(circle at 35% 27%,#5c452b 0,#36251e 31%,#151124 74%) !important;\n  color:#ffd36d !important;box-shadow:0 0 0 3px #07101f,0 0 18px rgba(255,199,78,.32) !important;\n  margin:0 !important;padding:0 !important;overflow:hidden !important;\n  opacity:1 !important;cursor:pointer;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;\n}\nhtml body main.app > #home.screen > .home-orbit > .center-button.op-home-trophy-centered svg {\n  display:block !important;position:static !important;width:64% !important;height:64% !important;\n  max-width:100% !important;max-height:100% !important;min-width:0;min-height:0;\n  margin:0 !important;padding:0 !important;transform:none !important;pointer-events:none;\n  fill:currentColor !important;filter:drop-shadow(0 0 4px rgba(255,199,78,.32));\n}\nhtml body main.app > #home.screen > .home-orbit > .center-button.op-home-trophy-centered:focus-visible {\n  outline:2px solid #5feaff;outline-offset:4px;\n}\n/* Empêche un ancien module mis en cache de repeindre une deuxième coupe. */\nhtml body > #opHomeRewards83.op-home-rewards83{display:none !important;pointer-events:none !important}\nhtml body main.app > #home.screen:not(.active) > .home-orbit > .center-button.op-home-trophy-centered {\n  visibility:hidden !important;pointer-events:none !important;\n}\n";

  function addStyle(){
    if($('opHomeRewardsStyle82'))return;
    const style=document.createElement('style');style.id='opHomeRewardsStyle82';
    style.textContent=css;document.head.appendChild(style);
  }

  function openRewards(){
    const existing=$('opRewardsEntryApp43');
    if(existing){existing.click();return;}
    if(typeof window.OSTEO_REWARDS_APP43?.open==='function'){window.OSTEO_REWARDS_APP43.open();return;}
    if($('rewards')){
      try{if(typeof window.go==='function'){window.go('rewards');return;}else if(typeof go==='function'){go('rewards');return;}}catch(_){}
    }
    try{if(typeof window.toast==='function')window.toast('Les trophées se chargent…');else if(typeof toast==='function')toast('Les trophées se chargent…');}catch(_){}
  }

  function install(){
    addStyle();
    const legacy=$('opHomeRewards83');
    if(legacy?.parentElement===document.body)legacy.remove();
    const button=document.querySelector('#home > .home-orbit > .center-button');
    if(!button)return false;
    button.classList.add('op-home-trophy-centered');
    button.type='button';
    button.setAttribute('aria-label','Ouvrir mes trophées');
    button.title='Mes trophées';
    if(!button.querySelector('.op-home-trophy-icon82'))button.innerHTML=icon;
    button.onclick=openRewards;
    return true;
  }
  window.OSTEO_HOME_REWARDS83={version:'100.0-centered',open:openRewards,refresh:install};
  if(!install()&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
})();
