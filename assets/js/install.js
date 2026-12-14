'use strict';
if ('serviceWorker' in navigator && location.protocol==='https:') {
  navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Modo sin conexión no disponible:',error));
}
