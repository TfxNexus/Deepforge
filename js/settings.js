'use strict';
// Device preferences (not part of the save). Read SET anywhere; change them in the Settings window.
// A damaged settings entry falls back to the defaults instead of stopping the game.
const storedSettings=()=>{try{return JSON.parse(localStorage.getItem('df-set')||'{}')}catch(e){return {}}};
// players who ask their device for less motion start without shaking and flashing
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SET=Object.assign({font:'friendly',text:'normal',numbers:'short',volume:70,music:false,pops:true,toasts:true,shake:!calm,flash:!calm,parts:true,guide:true,chatter:true,notify:false,battery:false,confirm:true,camp:true},
  storedSettings());
function applySettings(){
  const d=document.documentElement.dataset;
  d.font=SET.font;d.text=SET.text;d.toasts=SET.toasts?'on':'off';d.camp=SET.camp?'on':'off';
}
applySettings();
addEventListener('DOMContentLoaded',()=>{
  const dlg=document.getElementById('settings');
  dlg.querySelectorAll('[data-set]').forEach(el=>{
    const k=el.dataset.set,box=el.type==='checkbox';
    if(box)el.checked=SET[k];else el.value=SET[k];
    el.addEventListener('input',()=>{SET[k]=box?el.checked:el.type==='range'?+el.value:el.value;localStorage.setItem('df-set',JSON.stringify(SET));applySettings()});
  });
  document.getElementById('gear').onclick=()=>dlg.showModal();
  document.getElementById('setclose').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
});
