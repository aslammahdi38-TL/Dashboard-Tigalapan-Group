/* jembatan.js: menghubungkan modul dengan halaman utama. Modul tidak punya login sendiri. */
'use strict';
var TG=(()=>{try{return parent!==window&&parent.TG&&parent.TG.me?parent.TG:null}catch(e){return null}})();
if(!TG){location.replace('../../');throw new Error('Buka dari Dashboard Tigalapan Group')}
document.documentElement.dataset.theme=document.documentElement.dataset.mode=TG.tema();
