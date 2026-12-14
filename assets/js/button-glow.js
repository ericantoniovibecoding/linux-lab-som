'use strict';
(() => {
  const selector='button:not(:disabled),a.guide-link,.touch-nav a';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const timers=new WeakMap();
  document.addEventListener('click',event=>{
    if(reduced.matches || !(event.target instanceof Element))return;
    const control=event.target.closest(selector);
    if(!control||control.getAttribute('aria-disabled')==='true'||!control.getClientRects().length)return;
    clearTimeout(timers.get(control));
    control.classList.remove('button-glow');
    void control.offsetWidth;
    control.classList.add('button-glow');
    timers.set(control,setTimeout(()=>{control.classList.remove('button-glow');timers.delete(control)},450));
  },true);
})();
