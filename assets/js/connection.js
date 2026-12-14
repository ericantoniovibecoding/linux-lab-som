'use strict';
(()=>{
  const notice=document.getElementById('connectionNotice');
  if(!notice)return;
  function refresh(){notice.hidden=navigator.onLine;}
  window.addEventListener('online',refresh);
  window.addEventListener('offline',refresh);
  refresh();
})();
