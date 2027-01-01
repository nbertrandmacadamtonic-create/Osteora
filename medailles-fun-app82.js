/* Ostéo Pratik APP97 — coupe de la connaissance, 12 médailles existantes inchangées. Base module 102. */
(function(){
  'use strict';
  if(window.OSTEO_MEDALS82)return;
  window.OSTEO_MEDALS82={version:'102.1-puzzle'};
  const $=id=>document.getElementById(id);
  const number=value=>Number(String(value||'0').replace(/[^0-9.-]/g,''))||0;
  const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7M7 12h13"/></svg>';
  const MEDALS=[
    {id:'first-view',icon:'▶',title:'Premier contact',text:'Terminer une première vidéo',key:'viewed',target:1,tone:'gold'},
    {id:'explorer-10',icon:'✦',title:'Explorateur',text:'Découvrir 10 techniques',key:'viewed',target:10,tone:'cyan'},
    {id:'explorer-25',icon:'✧',title:'Grand explorateur',text:'Découvrir 25 techniques',key:'viewed',target:25,tone:'violet'},
    {id:'first-card',icon:'▤',title:'Retourneur de cartes',text:'Consulter une première carte',key:'cards',target:1,tone:'cyan'},
    {id:'cards-10',icon:'▥',title:'Cartographe',text:'Consulter 10 cartes',key:'cards',target:10,tone:'violet'},
    {id:'mastered-1',icon:'◆',title:'Technique ancrée',text:'Maîtriser une technique',key:'mastered',target:1,tone:'gold'},
    {id:'mastered-10',icon:'◇',title:'Maître des techniques',text:'Maîtriser 10 techniques',key:'mastered',target:10,tone:'violet'},
    {id:'quiz-1',icon:'✓',title:'Mise à l’épreuve',text:'Terminer un premier test',key:'quizzes',target:1,tone:'cyan'},
    {id:'quiz-80',icon:'◎',title:'Précision',text:'Atteindre 80 % de moyenne',key:'quizAverage',target:80,tone:'cyan',suffix:' %'},
    {id:'perfect',icon:'★',title:'Sans trembler',text:'Obtenir 100 % à un test',key:'perfect',target:1,tone:'gold'},
    {id:'streak-3',icon:'♨',title:'Main régulière',text:'Réviser 3 jours de suite',key:'streak',target:3,tone:'orange'},
    {id:'zone-complete',icon:'⌖',title:'Gardien d’une région',text:'Terminer une zone anatomique',key:'completedZones',target:1,tone:'violet'}
  ];
  let signature='',scheduled=false,activeTab='collection',selectedMedal='first-view',selectedZone=0;
  let dbSyncKey='',dbSyncBusy=false,pendingDbMedals=[];
  function stats(){
    let viewed=number($('statsVideos')?.textContent);
    try{const ids=window.OSTEO_REVISION_CARDS_V22_2?.viewed?.();if(Array.isArray(ids))viewed=ids.length;}catch(_){}
    const learning=[...document.querySelectorAll('#osteoLearningStatsV1912 .op-learning-kpi b')];
    const quiz=[...document.querySelectorAll('#opQuizStatsSummaryV1919 .op-learning-kpi b')];
    const perfect=[...document.querySelectorAll('#opQuizHistoryV1919 .op-history-row b')].some(n=>number(n.textContent)>=100);
    const zones=zoneStats();
    return {
      viewed,
      cards:number($('statsSheets')?.textContent),
      streak:number(document.querySelector('#progress .stats-streak > b')?.textContent),
      mastered:number(learning[0]?.textContent),
      review:number(learning[1]?.textContent),
      quizzes:number(quiz[0]?.textContent),
      quizAverage:number(quiz[1]?.textContent),
      perfect:perfect?1:0,
      completedZones:zones.filter(z=>z.done).length,
      zones
    };
  }
  function zoneStats(){
    const found=[...document.querySelectorAll('#osteoLearningStatsV1912 .op-zone-row')].map((row,index)=>{
      const label=row.querySelector('strong,span')?.textContent?.trim()||'Région '+(index+1);
      const match=String(row.querySelector('em')?.textContent||'').match(/(\d+)\s*\/\s*(\d+)/);
      const value=match?Number(match[1]):0,total=match?Number(match[2]):0;
      return {label,value,total,ratio:total?Math.min(1,value/total):0,done:total>0&&value>=total};
    }).filter(z=>z.total>0);
    if(found.length)return found.slice(0,6);
    return ['Rachis','Membre supérieur','Bassin','Membre inférieur','Thorax'].map((label,index)=>({label,value:0,total:1,ratio:0,done:false,index}));
  }
  function states(s){return MEDALS.map(m=>{const value=Math.max(0,Number(s[m.key])||0);return {...m,value,ratio:Math.min(1,value/m.target),done:value>=m.target};});}
  function levelFor(xp){
    const levels=[{name:'Observateur',min:0,max:100},{name:'Explorateur',min:100,max:300},{name:'Praticien en progression',min:300,max:600},{name:'Réviseur confirmé',min:600,max:1000},{name:'Maître des techniques',min:1000,max:1500}];
    let index=levels.findIndex(l=>xp<l.max);if(index<0)index=levels.length-1;
    const current=levels[index],ratio=Math.min(1,(xp-current.min)/(current.max-current.min));
    return {...current,index:index+1,ratio};
  }
  function xpFor(s){return s.viewed*10+s.cards*3+s.quizzes*5+s.mastered*20+s.perfect*10+Math.min(s.streak,30)*2;}
  function ensureStyles(){
    if($('opMedalsStyle75'))return;
    const style=document.createElement('style');style.id='opMedalsStyle75';style.textContent=`
      #rewards header.top,
      #rewards .op-rewards-title,
      #rewards #opRewardsContent,
      #rewards>.op-page-title60,
      #rewards>[data-op-generated60="1"]{display:none!important}
      #rewards{background:#020914!important}
      #opRewardsFun75{width:100%;min-height:100%;margin:0 auto;padding:14px 14px 130px;color:#f3f8ff;background:radial-gradient(circle at 50% 0,rgba(61,211,245,.12),transparent 25%),#020914;box-sizing:border-box}
      #opRewardsFun75 *{box-sizing:border-box}
      #opRewardsFun75 .op75-head{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px;margin-bottom:14px}
      #opRewardsFun75 .op75-head>div{text-align:center}#opRewardsFun75 .op75-head small{display:block;color:#5feaff;font-size:9px;font-weight:900;letter-spacing:.13em}#opRewardsFun75 .op75-head h1{margin:3px 0 0;font-size:23px}
      #opRewardsFun75 .op75-back,#opRewardsFun75 .op75-info{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:#eef8ff}#opRewardsFun75 .op75-back svg{width:25px;height:25px}
      #opRewardsFun75 .op75-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:13px;padding:4px;border-radius:15px;background:#08182a}
      #opRewardsFun75 .op75-tab{min-height:42px;border:0;border-radius:11px;background:transparent;color:#91a8bf;font:inherit;font-weight:800}#opRewardsFun75 .op75-tab.is-active{color:#001b27;background:#5feaff}
      #opRewardsFun75 .op75-level{display:grid;grid-template-columns:76px 1fr;align-items:center;gap:14px;padding:15px;border-radius:21px;background:linear-gradient(145deg,#0b2942,#171a3d)}
      #opRewardsFun75 .op75-level-ring{width:68px;height:68px;display:grid;place-content:center;text-align:center;border-radius:50%;background:radial-gradient(circle,#14274a 54%,transparent 56%),conic-gradient(#5feaff var(--level),#263750 0);box-shadow:0 0 20px rgba(95,234,255,.2)}
      #opRewardsFun75 .op75-level-ring strong{font-size:24px}#opRewardsFun75 .op75-level-ring small{font-size:7px;color:#91a8bf}#opRewardsFun75 .op75-level-copy>small{color:#ffc85a}#opRewardsFun75 .op75-level-copy strong{display:block;margin:3px 0 8px;font-size:16px}
      #opRewardsFun75 .op75-track{height:6px;overflow:hidden;border-radius:99px;background:rgba(255,255,255,.09)}#opRewardsFun75 .op75-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#5feaff,#a47cff)}
      #opRewardsFun75 .op75-level-copy span{display:block;margin-top:7px;color:#91a8bf;font-size:10px}
      #opRewardsFun75 .op75-next{display:grid;grid-template-columns:58px 1fr;align-items:center;gap:13px;margin:12px 0;padding:13px;border-radius:18px;background:#091a2d}#opRewardsFun75 .op75-next small{color:#5feaff;font-size:9px;font-weight:900;letter-spacing:.1em}#opRewardsFun75 .op75-next strong{display:block;margin:3px 0;font-size:14px}#opRewardsFun75 .op75-next span{display:block;margin-bottom:7px;color:#91a8bf;font-size:10px}
      #opRewardsFun75 .op75-medal{display:grid;place-items:center;width:50px;height:50px;margin:auto;border-radius:50%;font-size:22px;font-weight:950;color:#5feaff;background:linear-gradient(145deg,rgba(95,234,255,.25),#071424);box-shadow:0 0 0 4px rgba(95,234,255,.06),0 0 17px rgba(95,234,255,.18)}
      #opRewardsFun75 .op75-medal.gold{color:#ffc85a;background:linear-gradient(145deg,rgba(255,200,90,.28),#171221)}#opRewardsFun75 .op75-medal.violet{color:#a47cff;background:linear-gradient(145deg,rgba(164,124,255,.3),#12122a)}#opRewardsFun75 .op75-medal.orange{color:#ff9664;background:linear-gradient(145deg,rgba(255,150,100,.3),#1d1420)}
      #opRewardsFun75 .op75-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#opRewardsFun75 .op75-card{min-width:0;padding:11px 5px 9px;border:1px solid rgba(255,255,255,.07);border-radius:17px;background:#091a2d;color:#f3f8ff;text-align:center}#opRewardsFun75 .op75-card.is-selected{border-color:rgba(95,234,255,.65);background:#102842}#opRewardsFun75 .op75-card:not(.is-done){opacity:.58;filter:saturate(.35)}#opRewardsFun75 .op75-card:not(.is-done) .op75-medal{box-shadow:none;color:#718397;background:#111c2b}
      #opRewardsFun75 .op75-card strong{display:block;min-height:30px;margin-top:8px;font-size:10px;line-height:1.25}#opRewardsFun75 .op75-card small{color:#91a8bf;font-size:9px}
      #opRewardsFun75 .op75-detail{margin-top:11px;padding:12px 14px;border-radius:15px;background:linear-gradient(120deg,rgba(95,234,255,.1),rgba(164,124,255,.1))}#opRewardsFun75 .op75-detail small{color:#5feaff;font-size:8px;font-weight:900;letter-spacing:.1em}#opRewardsFun75 .op75-detail strong{display:block;margin:3px 0;font-size:13px}#opRewardsFun75 .op75-detail span{color:#91a8bf;font-size:10px}
      #opRewardsFun75 .op75-anatomy-intro{padding:14px;border-radius:17px;background:#091a2d}#opRewardsFun75 .op75-anatomy-intro strong{display:block;font-size:14px}#opRewardsFun75 .op75-anatomy-intro small{display:block;margin:5px 0 9px;color:#91a8bf;font-size:10px}
      #opRewardsFun75 .op75-zone-list{display:grid;gap:8px;margin-top:12px}#opRewardsFun75 .op75-zone{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:11px;padding:11px;border:1px solid rgba(255,255,255,.07);border-radius:16px;background:#091a2d;color:#f3f8ff;text-align:left}#opRewardsFun75 .op75-zone.is-done{border-color:rgba(95,234,255,.35);background:#0a2639}#opRewardsFun75 .op75-zone-icon{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;color:#718397;background:#111f30}#opRewardsFun75 .op75-zone.is-done .op75-zone-icon{color:#001b27;background:#5feaff}#opRewardsFun75 .op75-zone strong{display:block;font-size:13px}#opRewardsFun75 .op75-zone small{display:block;margin:4px 0 6px;color:#91a8bf;font-size:9px}#opRewardsFun75 .op75-zone>b{color:#91a8bf;font-size:10px}
      #opRewardsFun75 .op75-challenge{margin-top:12px;padding:14px;border-radius:17px;background:linear-gradient(120deg,rgba(255,200,90,.13),rgba(164,124,255,.13))}#opRewardsFun75 .op75-challenge small{color:#ffc85a;font-size:9px;font-weight:900;letter-spacing:.1em}#opRewardsFun75 .op75-challenge strong{display:block;margin:4px 0;font-size:13px}#opRewardsFun75 .op75-challenge span{color:#91a8bf;font-size:10px}
      #opMedalToast75{position:fixed;left:50%;bottom:90px;z-index:10020;width:min(340px,calc(100% - 30px));padding:16px;transform:translateX(-50%);border:1px solid rgba(255,200,90,.5);border-radius:20px;color:#fff;text-align:center;background:linear-gradient(145deg,#12243d,#26163d);box-shadow:0 18px 50px #000a}#opMedalToast75 strong{display:block;margin:5px 0;color:#ffc85a;font-size:17px}#opMedalToast75 button{min-height:42px;margin-top:10px;padding:8px 14px;border:0;border-radius:11px;background:#5feaff;color:#001b27;font-weight:900}
      #opXpRules81{width:min(620px,calc(100% - 24px));max-height:calc(100dvh - 28px);padding:0;border:1px solid rgba(95,234,255,.38);border-radius:22px;color:#f3f8ff;background:#061426;box-shadow:0 24px 80px #000c}#opXpRules81::backdrop{background:#020815df}
      #opXpRules81 .op81-rules{padding:20px}#opXpRules81 .op81-rules-head{display:grid;grid-template-columns:1fr 44px;align-items:start;gap:12px;border-bottom:1px solid rgba(255,255,255,.09);padding-bottom:14px}#opXpRules81 h2{margin:0;font-size:23px}#opXpRules81 .op81-rules-head p{grid-column:1/-1;margin:5px 0 0;color:#91a8bf;font-size:12px;line-height:1.5}
      #opXpRules81 .op81-close{grid-column:2;grid-row:1;width:44px;height:44px;border:0;border-radius:12px;background:#102842;color:#f3f8ff;font-size:24px}#opXpRules81 .op81-rule-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:15px 0}#opXpRules81 .op81-rule{display:grid;grid-template-columns:42px 1fr auto;align-items:center;gap:10px;padding:11px;border-radius:15px;background:#0a1c30}#opXpRules81 .op81-rule b{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;color:#5feaff;background:#102f45;font-size:19px}#opXpRules81 .op81-rule strong{display:block;font-size:12px}#opXpRules81 .op81-rule small{display:block;margin-top:3px;color:#91a8bf;font-size:9px}#opXpRules81 .op81-rule em{color:#ffc85a;font-size:13px;font-style:normal;font-weight:900}
      #opXpRules81 .op81-levels{display:grid;gap:6px;margin-top:9px}#opXpRules81 .op81-level{display:grid;grid-template-columns:27px 1fr auto;gap:9px;align-items:center;padding:8px 10px;border-radius:12px;background:#091a2d}#opXpRules81 .op81-level b{color:#5feaff;text-align:center}#opXpRules81 .op81-level strong{font-size:11px}#opXpRules81 .op81-level span{color:#91a8bf;font-size:10px}#opXpRules81 .op81-note{margin:14px 0 0;padding:12px;border-radius:14px;color:#b9cce0;background:rgba(164,124,255,.1);font-size:11px;line-height:1.5}
      @media(max-width:520px){#opXpRules81 .op81-rule-grid{grid-template-columns:1fr}#opXpRules81 .op81-rules{padding:16px}}
      @media(min-width:800px){
        #opRewardsFun75{width:min(1080px,calc(100% - 48px));padding:22px 28px 150px;border-radius:28px 28px 0 0}
        #opRewardsFun75 .op75-head{margin-bottom:20px}
        #opRewardsFun75 .op75-head h1{font-size:28px}
        #opRewardsFun75 .op75-level{grid-template-columns:90px 1fr;padding:20px}
        #opRewardsFun75 .op75-level-ring{width:78px;height:78px}
        #opRewardsFun75 .op75-next{grid-template-columns:68px 1fr;padding:17px 18px}
        #opRewardsFun75 .op75-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:11px}
        #opRewardsFun75 .op75-card{min-height:150px;padding:16px 9px 13px}
        #opRewardsFun75 .op75-card strong{min-height:34px;margin-top:11px;font-size:12px}
        #opRewardsFun75 .op75-card small{font-size:11px}
        #opRewardsFun75 .op75-medal{width:58px;height:58px;font-size:25px}
        #opRewardsFun75 .op75-detail{padding:16px 18px}
        #opRewardsFun75 .op75-detail strong{font-size:15px}
        #opRewardsFun75 .op75-detail span{font-size:12px}
        #opRewardsFun75 .op75-zone-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
        #opRewardsFun75 .op75-zone{min-height:92px;padding:14px}
      }
      @media(min-width:1180px){
        #opRewardsFun75{width:min(1160px,calc(100% - 72px))}
      }
      /* APP101 : hauteur normale, seule la largeur ordinateur est réduite. */
      @media(min-width:800px){
        #opRewardsFun75{width:min(430px,calc(100% - 36px));padding:20px 16px 150px}
        #opXpRules81{width:min(430px,calc(100% - 36px))}
        #opRewardsFun75 .op75-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
        #opRewardsFun75 .op75-card{min-height:142px}
        #opRewardsFun75 .op75-zone-list{grid-template-columns:1fr}
      }
      @media(min-width:1180px){
        #opRewardsFun75{width:430px}
      }
      @media(max-width:370px){#opRewardsFun75{padding-left:10px;padding-right:10px}#opRewardsFun75 .op75-grid{gap:5px}#opRewardsFun75 .op75-card{padding-left:3px;padding-right:3px}}

      /* APP97 — présentation uniquement ; cartouche aligné sur la grille APP96. */
      #rewards #opRewardsFun75{box-sizing:border-box;width:min(430px,100%);padding:calc(10px + var(--safe-top,0px)) 12px 130px;border-radius:0;background:linear-gradient(145deg,#10292f44,#07151c44);}
      #rewards{padding:0!important;background:transparent!important;}
      #opRewardsFun75 .op75-head{height:44px;min-height:44px;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px;margin:0 0 8px;align-items:center;}
      #opRewardsFun75 .op75-head>div{height:44px;display:grid;place-items:center;}
      #opRewardsFun75 .op75-head>div small{font-size:11px;color:#b9e6e9;letter-spacing:.1em;line-height:1.2;}
      #opRewardsFun75 .op75-back,#opRewardsFun75 .op75-info{background:#10242e;border:1px solid #527b80;border-radius:12px;}
      #opRewardsFun75 .op97-title{display:grid;place-items:center;box-sizing:border-box;min-height:58px;width:100%;margin:0 0 12px;padding:10px;border:1.5px solid #86bfb6;border-radius:14px;background:linear-gradient(145deg,#172e36,#10242e);box-shadow:inset 0 1px 0 #e7ffff12,0 3px 14px #0003;color:#f5fbfb;font-size:clamp(16px,4.35vw,19px);font-weight:700;line-height:1.25;text-align:center;}
      #opRewardsFun75 .op97-puzzle{margin:0 0 12px;padding:12px;border:1px solid #597f82;border-radius:17px;background:linear-gradient(155deg,#173239,#0a1c24);color:#effbff;}
      #opRewardsFun75 .op97-puzzle-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;}
      #opRewardsFun75 .op97-puzzle-heading small{display:block;color:#a6c2c7;font-size:10px;letter-spacing:.09em;font-weight:800;}
      #opRewardsFun75 .op97-puzzle-heading strong{display:block;margin-top:3px;font-size:20px;}
      #opRewardsFun75 .op97-puzzle-heading>b{color:#efc97c;font-size:19px;}
      #opRewardsFun75 .op97-puzzle-track{height:5px;border-radius:8px;overflow:hidden;margin:9px 0 12px;background:#294349;}
      #opRewardsFun75 .op97-puzzle-track>i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#977042,#ffdc91);}
      #opRewardsFun75 .op97-puzzle-art{position:relative;overflow:hidden;border:1px solid #41666b;border-radius:12px;background:#07151c;}
      #opRewardsFun75 .op97-puzzle-canvas{display:block;width:100%;height:auto;aspect-ratio:9/8;}
      #opRewardsFun75 .op97-piece-targets{position:absolute;inset:4.1667% 2.963%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));}
      #opRewardsFun75 .op97-piece-target{display:block;min-width:0;min-height:0;border:1px solid transparent;padding:0;background:transparent;border-radius:4px;box-shadow:none;cursor:pointer;}
      #opRewardsFun75 .op97-piece-target:focus-visible{outline:2px solid #f4d18c;outline-offset:-3px;}
      #opRewardsFun75 .op97-puzzle-status{display:grid;grid-template-columns:42px minmax(0,1fr);align-items:center;gap:10px;padding:10px 0 0;min-height:55px;}
      #opRewardsFun75 .op97-puzzle-status-icon{display:grid;place-items:center;width:42px;height:42px;border:1px solid #ac925a;border-radius:11px;background:linear-gradient(145deg,#574a32,#203137);color:#ffdc91;font-weight:800;font-size:20px;}
      #opRewardsFun75 .op97-puzzle-status small{display:block;color:#84c7cf;font-size:9px;letter-spacing:.09em;font-weight:800;}
      #opRewardsFun75 .op97-puzzle-status strong{display:block;font-size:14px;margin:3px 0;}
      #opRewardsFun75 .op97-puzzle-status div>span{display:block;color:#b9d1d5;font-size:11px;line-height:1.35;}
      #opRewardsFun75 .op75-level,#opRewardsFun75 .op75-next,#opRewardsFun75 .op75-card,#opRewardsFun75 .op75-detail,#opRewardsFun75 .op75-anatomy-intro,#opRewardsFun75 .op75-zone,#opRewardsFun75 .op75-challenge{border:1px solid #466a70;background:linear-gradient(145deg,#18333c,#10252e);}
      #opRewardsFun75 .op75-card.is-selected{border-color:#86bfb6;background:#25434c;}
      #opRewardsFun75 .op75-tabs{background:#10242e;}
      #opRewardsFun75 .op75-tab.is-active{background:#396770;color:#f2ffff;}
    `;document.head.appendChild(style);
  }

  // APP97 : chaque pièce reste attachée au véritable identifiant de médaille.
  // Aucun nouveau calcul de progression et aucune persistance supplémentaire.
  const PUZZLE_ORDER97=['first-view','first-card','explorer-10','quiz-1','explorer-25','cards-10','mastered-1','quiz-80','perfect','streak-3','mastered-10','zone-complete'];
  const PUZZLE_POSITION97=[1,0,4,6,2,5,3,7,8,10,9,11];
  let puzzleArt97=null,previousDone97=null,pendingPuzzle97=new Set();
  function buildPuzzleArt97(){
    const W=540,H=480,scale=2;
 const art=document.createElement('canvas');art.width=W*scale;art.height=H*scale;const a=art.getContext('2d');a.scale(scale,scale);
 const grad=(c,x1,y1,x2,y2,stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
 const shape=(d,paint,stroke,width=1)=>{const p=new Path2D(d);if(paint){a.fillStyle=paint;a.fill(p);}if(stroke){a.strokeStyle=stroke;a.lineWidth=width;a.stroke(p);}return p;};
 const gold=grad(a,140,0,400,0,[[0,'#80501d'],[.11,'#fac575'],[.25,'#b27b32'],[.39,'#ffe7a7'],[.55,'#c38b3b'],[.72,'#f9d38c'],[.88,'#9b6828'],[1,'#563716']]);
 const shade=grad(a,0,75,0,325,[[0,'#ffc978'],[.25,'#f6d799'],[.6,'#a56b26'],[.9,'#77461b'],[1,'#e2af62']]);
 const bg=a.createRadialGradient(270,218,30,270,218,292);bg.addColorStop(0,'#213d3b');bg.addColorStop(.42,'#11282d');bg.addColorStop(1,'#071219');a.fillStyle=bg;a.fillRect(0,0,W,H);
 a.save();a.strokeStyle='#a5d9c71b';a.lineWidth=.8;for(let i=0;i<34;i++){a.beginPath();a.ellipse(270,220,95+i*5.7,66+i*4.3,-.48,0,Math.PI*2);a.stroke()}a.restore();
 const glow=a.createRadialGradient(270,238,8,270,238,230);glow.addColorStop(0,'#fac26b19');glow.addColorStop(1,'#fac26b00');a.fillStyle=glow;a.fillRect(0,0,W,H);
 a.save();a.shadowColor='#000b0d';a.shadowBlur=23;a.shadowOffsetY=12;a.fillStyle='#061316';a.beginPath();a.ellipse(270,427,140,18,0,0,7);a.fill();a.restore();
 // Poignées en relief, leurs reflets suivent la courbe du métal.
 for(const d of ['M160 111 C86 81 66 137 95 190 C112 220 141 222 177 210','M380 111 C454 81 474 137 445 190 C428 220 399 222 363 210']){const p=new Path2D(d);a.lineCap='round';a.lineWidth=25;a.strokeStyle='#805022';a.stroke(p);a.lineWidth=18;a.strokeStyle=gold;a.stroke(p);a.lineWidth=5;a.strokeStyle='#ffe2a1';a.globalAlpha=.72;a.stroke(p);a.globalAlpha=1;}
 const body='M156 91 Q270 76 384 91 L376 143 C368 208 337 258 289 275 Q283 294 289 314 L251 314 Q257 294 251 275 C203 258 172 208 164 143 Z';
 a.save();a.shadowColor='#231507';a.shadowBlur=10;a.shadowOffsetY=7;shape(body,gold,'#e1ae5e',2);a.restore();
 a.save();a.clip(new Path2D(body));a.globalAlpha=.33;a.fillStyle=shade;a.fillRect(150,88,240,240);a.globalAlpha=1;
 shape('M181 100 C174 165 205 232 252 265 C217 229 200 171 207 97 Z','#ffe5ad40');shape('M311 98 C322 176 308 235 286 272 C335 228 358 172 363 94 Z','#51330c36');a.restore();
 a.fillStyle=grad(a,0,67,0,113,[[0,'#a96e27'],[.3,'#ffecb3'],[.72,'#a26a29'],[1,'#6d4119']]);a.beginPath();a.ellipse(270,91,117,18,0,0,7);a.fill();
 a.fillStyle=grad(a,0,75,0,103,[[0,'#60401d'],[.6,'#b17f43'],[1,'#e5bf7d']]);a.beginPath();a.ellipse(270,89,101,9.5,0,0,7);a.fill();
 a.strokeStyle='#ffe1a0';a.lineWidth=2;a.beginPath();a.ellipse(270,91,115,17,0,0,7);a.stroke();
 // Médaillon discret : une colonne vertébrale stylisée au centre de la coupe.
 a.save();a.strokeStyle='#80511f7a';a.fillStyle='#c18b3b55';a.lineWidth=2;a.beginPath();a.arc(270,179,35,0,7);a.fill();a.stroke();a.strokeStyle='#ffe3a595';a.beginPath();a.arc(270,177,33,0,7);a.stroke();a.translate(270,155);for(let i=0;i<7;i++){const y=i*7;const x=Math.sin(i*.65)*2;shape(`M${x-8} ${y} Q${x} ${y-4} ${x+8} ${y} L${x+6} ${y+4} Q${x} ${y+2} ${x-6} ${y+4} Z`,'#81511e','#ffe1a8',.8);}a.restore();
 shape('M253 278 Q270 287 287 278 L287 323 Q292 334 314 344 L314 353 L226 353 L226 344 Q248 334 253 323 Z',gold,'#be873d',1.5);
 const plate=grad(a,0,336,0,365,[[0,'#e7b864'],[.27,'#ffe4a3'],[.66,'#916329'],[1,'#593712']]);shape('M225 339 Q270 329 315 339 L325 354 Q270 365 215 354 Z',plate,'#e4b974',1);shape('M218 352 L322 352 L341 365 L341 375 L199 375 L199 365 Z',gold,'#c28d3e',1.2);
 const plinth=grad(a,160,368,375,430,[[0,'#395052'],[.3,'#15272c'],[.77,'#0b1c22'],[1,'#426063']]);shape('M194 369 H346 L365 386 V418 Q365 425 357 425 H183 Q175 425 175 418 V386 Z',plinth,'#668184',1.4);shape('M194 369 H346 L365 386 H175 Z','#465d5b','#9cbaa950',1);shape('M201 390 H339 V416 H201 Z',grad(a,201,390,339,416,[[0,'#8e5d28'],[.28,'#edc786'],[.65,'#c99047'],[1,'#94602c']]),'#f2cf89',.7);
 a.fillStyle='#532f12';a.font='bold 11px system-ui';a.textAlign='center';a.fillText('OSTÉO PRATIK',270,406);
 // Tracé des 12 pièces : les contours adjacents s'imbriquent exactement.
 const x0=16,y0=20,cw=(W-32)/3,ch=(H-40)/4;
 const hSigns=[[0,0,0],[1,-1,1],[-1,1,-1],[1,-1,1],[0,0,0]],vSigns=[[0,1,-1,0],[0,-1,1,0],[0,1,-1,0],[0,-1,1,0]];
 function edge(p,ax,ay,bx,by,sign){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=dy/L,ny=-dx/L;const xy=(t,off)=>[ax+dx*t+nx*off*sign,ay+dy*t+ny*off*sign];const line=(t,o=0)=>p.lineTo(...xy(t,o));const bez=(t1,o1,t2,o2,t3,o3)=>p.bezierCurveTo(...xy(t1,o1),...xy(t2,o2),...xy(t3,o3));if(!sign){line(1);return;}line(.35);bez(.45,0,.39,8,.40,12);bez(.39,29,.61,29,.60,12);bez(.61,8,.55,0,.65,0);line(1);}
 const pieces=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++){let x=x0+c*cw,y=y0+r*ch;const p=new Path2D();p.moveTo(x,y);edge(p,x,y,x+cw,y,hSigns[r][c]);edge(p,x+cw,y,x+cw,y+ch,vSigns[r][c+1]);edge(p,x+cw,y+ch,x,y+ch,-hSigns[r+1][c]);edge(p,x,y+ch,x,y,-vSigns[r][c]);p.closePath();pieces.push(p);}

    return {art,pieces,x0,y0,cw,ch,W,H,scale};
  }
  function puzzleHTML97(list,selected){
    const done=list.filter(m=>m.done).length,total=list.length,ratio=Math.round(done/total*100),complete=done===total;
    return `<article class="op97-puzzle" aria-label="Coupe de la connaissance">
      <div class="op97-puzzle-heading"><div><small>COUPE DE LA CONNAISSANCE</small><strong>${done} / ${total} pièces</strong></div><b>${ratio} %</b></div>
      <div class="op97-puzzle-track" role="progressbar" aria-label="Pièces obtenues" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${ratio}%"></i></div>
      <div class="op97-puzzle-art"><canvas class="op97-puzzle-canvas" width="1080" height="960" role="img" aria-label="Coupe dorée : ${done} pièces obtenues sur ${total}">${done} pièces obtenues sur ${total}</canvas><div class="op97-piece-targets" aria-label="Sélectionner un objectif">${PUZZLE_ORDER97.map((id,i)=>{const m=list.find(x=>x.id===id);if(!m)return '';const pos=PUZZLE_POSITION97[i];return `<button type="button" class="op97-piece-target" data-piece="${id}" style="grid-area:${Math.floor(pos/3)+1} / ${pos%3+1}" aria-label="${esc(m.title)} : ${m.done?'obtenue':esc(m.text)}" aria-pressed="${m.id===selected.id}"></button>`;}).join('')}</div></div>
      <div class="op97-puzzle-status" aria-live="polite"><span class="op97-puzzle-status-icon">${complete?'★':esc(selected.icon)}</span><div><small>${complete?'COUPE COMPLÉTÉE':'PIÈCE SÉLECTIONNÉE'}</small><strong>${complete?'Coupe de la connaissance':esc(selected.title)}</strong><span>${complete?'Les 12 objectifs ont été atteints.':esc(selected.text)+' · '+(selected.done?'Obtenue':Math.min(selected.value,selected.target)+' / '+selected.target+(selected.suffix||''))}</span></div></div>
    </article>`;
  }
  function drawPuzzle97(root,list){
    const canvas=root.querySelector('.op97-puzzle-canvas');if(!canvas)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    if(!puzzleArt97)puzzleArt97=buildPuzzleArt97();
    const {art,pieces,x0,y0,cw,ch,W,H,scale}=puzzleArt97;
    const achieved=new Set(list.filter(m=>m.done).map(m=>m.id));
    const slots=new Map(PUZZLE_ORDER97.map((id,i)=>[PUZZLE_POSITION97[i],id]));
    const flashing=new Set([...pendingPuzzle97].filter(id=>achieved.has(id)));
    function draw(t){
      ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#07151c';ctx.fillRect(0,0,W,H);
      pieces.forEach((p,i)=>{const id=slots.get(i),got=achieved.has(id);ctx.save();ctx.clip(p);ctx.drawImage(art,0,0,W,H);
        if(!got){ctx.fillStyle='#06121bd1';ctx.fillRect(0,0,W,H);}
        else if(flashing.has(id)&&t<1){ctx.fillStyle='#06121bd1';ctx.fillRect(0,0,W,H);}
        ctx.restore();ctx.strokeStyle=got?'#d7c08d99':'#52717b88';ctx.lineWidth=got?2:1.45;ctx.stroke(p);
        if(!got){const r=Math.floor(i/3),c=i%3,x=x0+(c+.5)*cw,y=y0+(r+.5)*ch;ctx.fillStyle='#a6bdc13b';ctx.font='20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✧',x,y);}
      });
      if(t<1){const move=(1-t)*(1-t);pieces.forEach((p,i)=>{if(!flashing.has(slots.get(i)))return;ctx.save();ctx.translate((i%3-1)*15*move,-25*move);ctx.shadowColor='#ffce7b';ctx.shadowBlur=14*move;ctx.strokeStyle='#f8dca0';ctx.lineWidth=2;ctx.stroke(p);ctx.shadowBlur=0;ctx.clip(p);ctx.drawImage(art,0,0,W,H);ctx.fillStyle=`rgba(255,215,132,${Math.sin(Math.PI*t)*.3})`;ctx.fillRect(0,0,W,H);ctx.restore();});}
      if(achieved.size===list.length){ctx.strokeStyle='#ffdc90';ctx.lineWidth=2.5;ctx.strokeRect(x0,y0,W-32,H-40);}
    }
    const screen=$('rewards'),active=screen?.classList.contains('active');
    if(!active||!flashing.size||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){draw(1);if(active)flashing.forEach(id=>pendingPuzzle97.delete(id));return;}
    flashing.forEach(id=>pendingPuzzle97.delete(id));const start=performance.now();
    function frame(now){if(!canvas.isConnected)return;const t=Math.min((now-start)/820,1);draw(t);if(t<1)requestAnimationFrame(frame);}draw(0);requestAnimationFrame(frame);
  }
  function updatePuzzleProgress97(list){
    const current=new Set(list.filter(m=>m.done).map(m=>m.id));
    if(previousDone97)current.forEach(id=>{if(!previousDone97.has(id))pendingPuzzle97.add(id);});
    previousDone97=current;
  }
  function collectionHTML(s,list){
    const xp=xpFor(s),level=levelFor(xp),obtained=list.filter(m=>m.done).length;
    const next=list.filter(m=>!m.done).sort((a,b)=>b.ratio-a.ratio||a.target-b.target)[0]||list[list.length-1];
    const selected=list.find(m=>m.id===selectedMedal)||list[0];
    return `<section class="op75-panel" data-panel="collection">
      ${puzzleHTML97(list,selected)}
      <article class="op75-level"><div class="op75-level-ring" style="--level:${Math.round(level.ratio*100)}%"><strong>${level.index}</strong><small>NIVEAU</small></div><div class="op75-level-copy"><small>${esc(level.name)}</small><strong>${xp} / ${level.max} XP</strong><div class="op75-track"><i style="width:${Math.round(level.ratio*100)}%"></i></div><span>${Math.max(0,level.max-xp)} XP avant le niveau suivant</span></div></article>
      <article class="op75-next"><div class="op75-medal ${next.tone}">${esc(next.icon)}</div><div><small>${obtained===list.length?'COLLECTION COMPLÈTE':'PROCHAINE MÉDAILLE'}</small><strong>${esc(next.title)}</strong><span>${esc(next.text)} · ${Math.min(next.value,next.target)} / ${next.target}${next.suffix||''}</span><div class="op75-track"><i style="width:${Math.round(next.ratio*100)}%"></i></div></div></article>
      <div class="op75-grid">${list.map(m=>`<button type="button" class="op75-card ${m.done?'is-done':''} ${m.id===selected.id?'is-selected':''}" data-medal="${m.id}"><span class="op75-medal ${m.tone}">${esc(m.icon)}</span><strong>${esc(m.title)}</strong><small>${m.done?'Obtenue':Math.min(m.value,m.target)+' / '+m.target+(m.suffix||'')}</small></button>`).join('')}</div>
      <article class="op75-detail" aria-live="polite"><small>MÉDAILLE SÉLECTIONNÉE</small><strong>${esc(selected.title)}</strong><span>${esc(selected.text)} · ${selected.done?'Médaille obtenue':Math.min(selected.value,selected.target)+' / '+selected.target+(selected.suffix||'')}</span></article>
    </section>`;
  }
  function anatomyHTML(s){
    const zones=s.zones,done=zones.filter(z=>z.done).length,total=zones.length||1,next=zones.find(z=>!z.done)||zones[0];
    return `<section class="op75-panel" data-panel="anatomy">
      <article class="op75-anatomy-intro"><strong>${done} région${done>1?'s':''} terminée${done>1?'s':''} sur ${total}</strong><small>Progressez dans chaque région pour compléter votre parcours anatomique.</small><div class="op75-track"><i style="width:${Math.round(done/total*100)}%"></i></div></article>
      <div class="op75-zone-list">${zones.map((z,i)=>`<button type="button" class="op75-zone ${z.done?'is-done':''}" data-zone="${i}"><span class="op75-zone-icon">${z.done?'✓':'⌖'}</span><span><strong>${esc(z.label)}</strong><small>${z.done?'Collection terminée':'Progression anatomique'}</small><span class="op75-track"><i style="width:${Math.round(z.ratio*100)}%"></i></span></span><b>${z.value} / ${z.total}</b></button>`).join('')}</div>
      <article class="op75-challenge"><small>OBJECTIF DU MOMENT</small><strong>${next?.done?'Toutes les régions disponibles sont terminées':'Continuer : '+esc(next?.label||'prochaine région')}</strong><span>${next?Math.round(next.ratio*100):0} % de progression dans cette région</span></article>
    </section>`;
  }
  function shellHTML(s,list){
    return `<div class="op75-head"><button class="op75-back" type="button" aria-label="Retour à la progression">${BACK}</button><div><small>PROGRESSION PERSONNELLE</small></div><button class="op75-info" type="button" aria-label="Informations">ⓘ</button></div>
      <h1 class="op97-title">Mes trophées</h1>
      <div class="op75-tabs" role="tablist" aria-label="Trophées"><button class="op75-tab ${activeTab==='collection'?'is-active':''}" type="button" data-tab="collection" role="tab" aria-selected="${activeTab==='collection'}">Collection</button><button class="op75-tab ${activeTab==='anatomy'?'is-active':''}" type="button" data-tab="anatomy" role="tab" aria-selected="${activeTab==='anatomy'}">Parcours anatomique</button></div>
      ${activeTab==='collection'?collectionHTML(s,list):anatomyHTML(s)}`;
  }
  function bind(root,s,list){
    root.querySelector('.op75-back')?.addEventListener('click',()=>{try{if(typeof window.go==='function')window.go('progress');else if(typeof go==='function')go('progress');}catch(_){}});
    root.querySelector('.op75-info')?.addEventListener('click',openXpRules81);
    root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{activeTab=b.dataset.tab;signature='';render(true);}));
    const selectMedal97=id=>{
      selectedMedal=id;root.querySelectorAll('[data-medal]').forEach(x=>x.classList.toggle('is-selected',x.dataset.medal===id));
      root.querySelectorAll('[data-piece]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piece===id)));
      const m=list.find(x=>x.id===id),d=root.querySelector('.op75-detail'),p=root.querySelector('.op97-puzzle-status');
      if(m&&d){d.querySelector('strong').textContent=m.title;d.querySelector('span').textContent=m.text+' · '+(m.done?'Médaille obtenue':Math.min(m.value,m.target)+' / '+m.target+(m.suffix||''));}
      if(m&&p&&!list.every(x=>x.done)){p.querySelector('.op97-puzzle-status-icon').textContent=m.icon;p.querySelector('strong').textContent=m.title;p.querySelector('div>span').textContent=m.text+' · '+(m.done?'Obtenue':Math.min(m.value,m.target)+' / '+m.target+(m.suffix||''));}
    };
    root.querySelectorAll('[data-medal]').forEach(b=>b.addEventListener('click',()=>selectMedal97(b.dataset.medal)));
    root.querySelectorAll('[data-piece]').forEach(b=>b.addEventListener('click',()=>selectMedal97(b.dataset.piece)));
  }
  function openXpRules81(){
    let dialog=$('opXpRules81');
    if(!dialog){dialog=document.createElement('dialog');dialog.id='opXpRules81';document.body.appendChild(dialog);}
    dialog.innerHTML=`<article class="op81-rules">
      <header class="op81-rules-head"><div><h2>Comment gagner des XP ?</h2></div><button class="op81-close" type="button" aria-label="Fermer">×</button><p>Les XP récompensent votre activité réelle dans Ostéo Pratik. Ils sont recalculés depuis vos statistiques puis synchronisés avec votre compte.</p></header>
      <div class="op81-rule-grid">
        <div class="op81-rule"><b>▶</b><span><strong>Vidéo terminée</strong><small>Visionnage complet</small></span><em>+10 XP</em></div>
        <div class="op81-rule"><b>▤</b><span><strong>Carte consultée</strong><small>Révision d’une carte</small></span><em>+3 XP</em></div>
        <div class="op81-rule"><b>✓</b><span><strong>Test terminé</strong><small>Test de quatre questions</small></span><em>+5 XP</em></div>
        <div class="op81-rule"><b>◆</b><span><strong>Technique maîtrisée</strong><small>Objectif de maîtrise atteint</small></span><em>+20 XP</em></div>
        <div class="op81-rule"><b>★</b><span><strong>Premier sans-faute</strong><small>100 % à un test</small></span><em>+10 XP</em></div>
        <div class="op81-rule"><b>♨</b><span><strong>Jour de régularité</strong><small>Jusqu’à 30 jours comptabilisés</small></span><em>+2 XP</em></div>
      </div>
      <strong>Niveaux</strong>
      <div class="op81-levels">
        <div class="op81-level"><b>1</b><strong>Observateur</strong><span>0–99 XP</span></div>
        <div class="op81-level"><b>2</b><strong>Explorateur</strong><span>100–299 XP</span></div>
        <div class="op81-level"><b>3</b><strong>Praticien en progression</strong><span>300–599 XP</span></div>
        <div class="op81-level"><b>4</b><strong>Réviseur confirmé</strong><span>600–999 XP</span></div>
        <div class="op81-level"><b>5</b><strong>Maître des techniques</strong><span>1 000 XP et plus</span></div>
      </div>
      <p class="op81-note">Les XP et trophées représentent une progression pédagogique dans l’application. Ils ne constituent ni un diplôme, ni une certification professionnelle, ni une validation de compétence clinique.</p>
    </article>`;
    dialog.querySelector('.op81-close').onclick=()=>dialog.close();
    dialog.onclick=event=>{if(event.target===dialog)dialog.close();};
    if(!dialog.open)dialog.showModal();dialog.querySelector('.op81-close').focus();
  }
  function purgeLegacyRewards(screen){
    if(!screen)return;
    screen.querySelectorAll('header.top,.op-rewards-title,.op-page-title60,[data-op-generated60="1"],#opRewardsContent').forEach(element=>element.remove());
  }
  async function medalSession80(){
    const c=window.OSTEO_APP_AUTH_CLIENT;if(!c)return null;
    const {data,error}=await c.auth.getSession();if(error||!data?.session?.user)return null;
    return {c,user:data.session.user};
  }
  async function syncMedals80(list,s){
    const session=await medalSession80();if(!session)return;
    const done=list.filter(m=>m.done).map(m=>m.id),xp=xpFor(s),key=session.user.id+'|'+done.join(',')+'|'+xp;
    if(key===dbSyncKey||dbSyncBusy)return;
    dbSyncBusy=true;
    try{
      const {data,error}=await session.c.rpc('osteo_sync_my_medals_app80',{p_medal_ids:done,p_xp:xp});
      if(error)throw error;
      dbSyncKey=key;
      const rows=Array.isArray(data)?data:[];
      let legacy=[];try{legacy=JSON.parse(localStorage.getItem('osteo.medals.app75.seen')||'[]');}catch(_){}
      if(Array.isArray(legacy)&&legacy.length){
        const alreadySeen=rows.map(row=>row.medal_id).filter(id=>legacy.includes(id));
        alreadySeen.forEach(id=>markNotified80(id));
        pendingDbMedals=rows.map(row=>row.medal_id).filter(id=>id&&!legacy.includes(id));
      }else pendingDbMedals=rows.map(row=>row.medal_id).filter(Boolean);
    }catch(error){
      console.warn('[Ostéo Pratik] Synchronisation des médailles indisponible. Vérifiez le SQL APP80.',error);
    }finally{dbSyncBusy=false;}
  }
  async function markNotified80(medalId){
    const session=await medalSession80();if(!session)return;
    const {error}=await session.c.rpc('osteo_mark_medal_notified_app80',{p_medal_id:medalId});
    if(error)console.warn('[Ostéo Pratik] Notification de médaille non confirmée.',error);
  }
  async function celebrate(list,s){
    await syncMedals80(list,s);
    const active=document.querySelector('.app > .screen.active,body > .screen.active')?.id;
    if(active!=='progress'||!pendingDbMedals.length||$('opMedalToast75'))return;
    const medalId=pendingDbMedals.shift(),medal=list.find(m=>m.id===medalId);if(!medal)return;
    const toast=document.createElement('aside');toast.id='opMedalToast75';toast.setAttribute('role','status');toast.innerHTML='<small>NOUVELLE MÉDAILLE</small><strong>'+esc(medal.icon+' '+medal.title)+'</strong><span>'+esc(medal.text)+'</span><button type="button">Voir ma collection</button>';document.body.appendChild(toast);
    markNotified80(medal.id);
    toast.querySelector('button').onclick=()=>{
      activeTab='collection';selectedMedal=medal.id;signature='';render(true);
      try{if(typeof window.go==='function')window.go('rewards');else if(typeof go==='function')go('rewards');}catch(_){document.querySelectorAll('.screen').forEach(screen=>screen.classList.toggle('active',screen.id==='rewards'));}
      $('rewards')?.scrollTo?.({top:0,behavior:'smooth'});toast.remove();
    };
    setTimeout(()=>toast.remove(),7000);
  }
  function render(force=false){
    scheduled=false;ensureStyles();const screen=$('rewards');if(!screen)return;
    purgeLegacyRewards(screen);
    const s=stats(),list=states(s);updatePuzzleProgress97(list);const activeScreen=document.querySelector('.app > .screen.active,body > .screen.active')?.id||'',nextSignature=JSON.stringify({s,activeTab,selectedMedal,activeScreen});
    if(!force&&nextSignature===signature)return;signature=nextSignature;
    let root=$('opRewardsFun75');if(!root){root=document.createElement('div');root.id='opRewardsFun75';screen.appendChild(root);}
    root.innerHTML=shellHTML(s,list);bind(root,s,list);try{drawPuzzle97(root,list);}catch(error){console.warn("[Ostéo Pratik] Illustration de la coupe indisponible",error);}celebrate(list,s);
  }
  function schedule(){if(scheduled)return;scheduled=true;setTimeout(render,80);}
  function install(){ensureStyles();render(true);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});[300,900,1800].forEach(ms=>setTimeout(()=>render(true),ms));}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

