'use strict';
// Makes the game installable on phones and playable offline.
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
let dip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('#inst').hidden=false});
$('#inst').onclick=()=>{if(dip){dip.prompt();dip=null;$('#inst').hidden=true}};
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone)$('#iosn').hidden=false;
