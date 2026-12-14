'use strict';
(() => {
  const get = id => document.getElementById(id);
  const screen = get('practiceScreen'), terminal = get('cmd');
  const compact = matchMedia('(max-width: 850px)');
  const menu = get('touchMenu');
  let previousHome = homeMode, previousLevel = level, previousFree = freeMode;
  function switchPane(pane) {
    screen.dataset.pane = pane;
    get('terminalTab').setAttribute('aria-pressed',String(pane==='terminal'));
    get('missionsTab').setAttribute('aria-pressed',String(pane==='missions'));
    if(compact.matches && pane==='missions' && document.activeElement===terminal)terminal.blur();
  }
  switchPane('terminal');
  get('terminalTab').onclick=()=>switchPane('terminal');
  get('missionsTab').onclick=()=>switchPane('missions');
  function refreshTouch() {
    if(previousHome!==homeMode || previousLevel!==level || previousFree!==freeMode)switchPane('terminal');
    previousHome=homeMode;previousLevel=level;previousFree=freeMode;
    if(homeMode){get('touchHome').setAttribute('aria-current','page');get('touchPractice').removeAttribute('aria-current');}
    else{get('touchPractice').setAttribute('aria-current','page');get('touchHome').removeAttribute('aria-current');}
    const l=levels[level], n=doneCount(level), all=levelDone(level);
    get('touchLevel').textContent=freeMode?'Práctica libre':'Nivel '+(level+1)+' · '+l.title;
    get('touchCount').textContent=freeMode?'Sin puntuación':n+' / '+l.tasks.length;
    get('touchProgress').style.width=(freeMode?0:n/l.tasks.length*100)+'%';
    get('touchMission').textContent=freeMode?'Experimenta con los comandos.':all?'¡Nivel completado!':l.tasks[task][0];
    get('touchHint').hidden=freeMode||all;
    get('touchNext').hidden=freeMode||(!all&&!completed[key(level,task)]);
    get('touchNext').textContent=all?(level===levels.length-1?'Volver al inicio':'Siguiente nivel →'):'Siguiente misión →';
  }
  get('touchHint').onclick=()=>{
    switchPane('missions');
    const hint=[...get('tasks').querySelectorAll('button')].find(b=>b.textContent==='Pista');
    if(hint)hint.click();
  };
  get('touchNext').onclick=()=>{
    if(levelDone(level)){if(level===levels.length-1)showHome();else selectLevel(level+1);}
    else{const next=levels[level].tasks.findIndex((_,i)=>!completed[key(level,i)]);if(next>=0)selectTask(next);}
    switchPane('terminal');refreshTouch();
  };
  get('tasks').addEventListener('click',event=>{
    if(!compact.matches)return;
    const target=event.target.closest('.missiontitle,button');
    if(!target)return;
    if(target.classList.contains('missiontitle') || target.textContent==='Ver orden')switchPane('terminal');
  });
  new MutationObserver(refreshTouch).observe(get('tasks'),{childList:true});
  refreshTouch();
  const specials=new Set(['Tab','ControlC','ArrowUp','ArrowDown']);
  get('touchKeys').addEventListener('pointerdown',event=>{if(event.target.closest('button'))event.preventDefault()});
  get('touchKeys').addEventListener('click',event=>{
    const button=event.target.closest('button[data-key]');if(!button)return;
    const k=button.dataset.key;
    if(specials.has(k)||(k==='q'&&mode==='pager'&&!terminal.value)){
      terminal.dispatchEvent(new KeyboardEvent('keydown',{key:k==='ControlC'?'c':k,ctrlKey:k==='ControlC',bubbles:true,cancelable:true}));
    }else{
      const start=terminal.selectionStart??terminal.value.length,end=terminal.selectionEnd??start;
      terminal.setRangeText(k,start,end,'end');
      terminal.dispatchEvent(new Event('input',{bubbles:true}));
    }
    terminal.focus({preventScroll:true});
  });
  get('touchHome').onclick=()=>{showHome();switchPane('terminal')};
  get('touchPractice').onclick=()=>{if(homeMode)get('continueBtn').click();switchPane('terminal')};
  get('touchStats').onclick=()=>{if(!homeMode)showHome();get('homeScreen').querySelector('.stats').scrollIntoView({block:'start'});};
  get('touchMore').onclick=()=>menu.showModal();
  get('touchMenuClose').onclick=()=>menu.close();
  get('touchFree').onclick=()=>{menu.close();if(!freeMode)get('freeBtn').click();switchPane('terminal')};
  get('touchAbout').onclick=()=>{menu.close();get('aboutBtn').click()};
  get('touchReset').onclick=()=>{menu.close();get('resetAll').click()};
  // Move fixed controls out of the way when the virtual keyboard occupies the viewport.
  if(window.visualViewport){
    const viewport=window.visualViewport;
    const onResize=()=>{
      const keyboard=document.activeElement===terminal && (innerHeight-viewport.height>130);
      document.body.classList.toggle('keyboard-open',keyboard);
      screen.style.setProperty('--visible-height',Math.round(viewport.height)+'px');
    };
    viewport.addEventListener('resize',onResize);viewport.addEventListener('scroll',onResize);
    terminal.addEventListener('focus',onResize);terminal.addEventListener('blur',onResize);onResize();
  }
  const welcome=get('welcomeDialog');
  function showWelcome() {
    const n=levels.reduce((sum,_,i)=>sum+doneCount(i),0), all=n===total;
    let next=levels.findIndex((_,i)=>i<=unlocked&&!levelDone(i));if(next<0)next=unlocked;
    const percent=Math.round(n/total*100);
    get('welcomeTitle').textContent=all?'¡Has completado Linux Lab!':n>0||unlocked>0?'¡Bienvenido de nuevo!':'¡Bienvenido a Linux Lab!';
    get('welcomeText').textContent=all?'Has completado las 156 misiones. Puedes repasar cualquier nivel o seguir practicando.':n>0||unlocked>0?'Tu progreso sigue aquí. Continúa donde lo dejaste, a tu ritmo.':'Aprende Linux resolviendo misiones en una terminal simulada, desde los fundamentos hasta los simulacros.';
    get('welcomeProgress').hidden=!(n>0||unlocked>0);
    get('welcomeCount').textContent=n+' / '+total+' misiones';
    get('welcomePercent').textContent=percent+'%';
    get('welcomeBar').style.width=percent+'%';
    get('welcomeNext').textContent=all?'24 niveles superados':'Nivel '+(next+1)+' · '+levels[next].title;
    get('welcomeStart').textContent=all?'Repasar niveles →':n>0||unlocked>0?'Continuar aprendizaje →':'Empezar a aprender →';
    get('welcomeStart').onclick=()=>{welcome.close();if(all)showHome();else get('continueBtn').click()};
    get('welcomeBrowse').onclick=()=>{welcome.close();get('homeTitle').focus({preventScroll:true})};
    welcome.showModal();
    welcome.scrollTop=0;
  }
  welcome.addEventListener('cancel',event=>{event.preventDefault();get('welcomeBrowse').click()});
  showWelcome();
})();
