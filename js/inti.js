/* inti.js: sesi, sambungan ke server, cache, dan jembatan ke modul. Satu-satunya berkas yang menyentuh server. */
'use strict';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>typeof v==='number'&&isFinite(v);
const NF=(n,d=0)=>new Intl.NumberFormat('id-ID',{minimumFractionDigits:0,maximumFractionDigits:d}).format(n);
const rp=v=>{if(!num(v))return NA;const a=Math.abs(v),s=v<0?'-':'';return s+(a>=1e9?'Rp'+NF(a/1e9,2)+' M':a>=1e6?'Rp'+NF(a/1e6,1)+' jt':'Rp'+NF(a))};
const pc=(v,d=1)=>num(v)?NF(v,d)+'%':NA,NA='N/A';
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const kini=()=>new Date(Date.now()+288e5).toISOString(),hariIni=()=>kini().slice(0,10);
const tgl=s=>/^\d{4}-\d\d-\d\d/.test(s||'')?+s.slice(8,10)+' '+BLN[+s.slice(5,7)-1]+' '+s.slice(0,4):'';
const jamT=t=>{if(!t)return'';const s=typeof t==='number'?new Date(t+288e5).toISOString():t;return tgl(s)+' '+s.slice(11,16)};
const beda=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);

const DEPT={direksi:'Direksi',sm:'Sales & Marketing',commercial:'Commercial',mamu:'MAMU',scm:'Supply Chain',produksi:'Produksi',fat:'Finance & Accounting',hrga:'HCGA',ms:'Management Support'};
const LEVEL={admin:'Admin sistem',direksi:'Direksi',manager:'Kepala departemen',staff:'Staff',viewer:'Hanya melihat'};

const TG=(()=>{
const SK='tg-sesi',URL0=()=>(window.TGC||{}).API_URL||'';
let tok=null,long=false,me=null,revs={},timer=0,gagal=0;
const D={kpi:[],kpiv:[],mom:[],proposal:[]},P={sinkron:{},token:false};
/* ---- panggilan server ---- */
async function kirim(isi,ms=90000){const u=URL0();if(!u)throw{message:'Alamat server belum diatur di js/config.js.'};const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);let r;
 try{r=await fetch(u,{method:'POST',body:JSON.stringify({...isi,t0:tok}),signal:c.signal,redirect:'follow'});r=await r.json()}catch(e){throw{net:1,message:e.name==='AbortError'?'Server terlalu lama menjawab. Coba lagi.':'Server tidak dapat dihubungi. Periksa koneksi internet.'}}finally{clearTimeout(t)}
 if(!r.ok){if(r.e==='SESI'){keluar('Sesi berakhir. Silakan masuk kembali.');throw{message:'Sesi berakhir.'}}throw{message:r.e||'Permintaan gagal.'}}return r.r}
const api=(m,a,body={},ms)=>kirim({...body,m,a},ms),grup=(a,body={},ms)=>kirim({...body,a},ms);
/* ---- simpanan di perangkat, dipisah per pengguna dan dihapus saat keluar ---- */
const idb=()=>new Promise((ok,no)=>{const q=indexedDB.open('tigalapan-group',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const simpan={async get(k){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('c').objectStore('c').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch{return null}},async set(k,v){try{const d=await idb();await new Promise(r=>{const t=d.transaction('c','readwrite');t.objectStore('c').put(v,k);t.oncomplete=t.onerror=t.onabort=r})}catch{}},async hapus(){try{const d=await idb();await new Promise(r=>{const t=d.transaction('c','readwrite');t.objectStore('c').clear();t.oncomplete=t.onerror=t.onabort=r})}catch{}}};
/* data besar Direksi, SCM, Commercial: server hanya mengirim ulang bila versinya berubah */
const jalan={};
function dir(f,x=[]){const k=f+JSON.stringify(x);return jalan[k]??=(async()=>{const awet=['getDashboardData','getProductIndex','getLostSaleData','getTotalStockData'].includes(f)||(f==='getStockPerformance'&&(x[1]||'30d')==='30d'),kc=me.id+'|'+k,c=awet?await simpan.get(kc):null;
 const r=await kirim({m:'dir',a:'x',f,x,rev:c?.rev},f==='getRangeData'||f==='getStockPerformance'?330000:180000);if(r.sama&&c)return c.isi;if(awet&&r.rev)simpan.set(kc,{rev:r.rev,isi:r.isi});return r.isi})().finally(()=>delete jalan[k])}
/* password tidak pernah dikirim: browser mengirim hasil PBKDF2 */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),garam=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function derive(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),h=>parseInt(h,16)),iterations:210000},k,256))}
const cekPw=p=>p.length>=10?null:'Password minimal 10 karakter.';
function masukkan(r,l){tok=r.token;me=r.me;long=!!l;try{localStorage.removeItem(SK);sessionStorage.removeItem(SK);(long?localStorage:sessionStorage).setItem(SK,JSON.stringify({tok,me,long}))}catch{}}
let pergi=false;function keluar(msg){if(pergi)return;pergi=true;tok=me=null;clearInterval(timer);try{localStorage.removeItem(SK);for(const k of Object.keys(sessionStorage))if(/^tg-/.test(k))sessionStorage.removeItem(k);if(msg)sessionStorage.setItem('tg-msg',msg)}catch{}
 const L=['tg-sm','tg-prd'].map(n=>new Promise(r=>{try{const q=indexedDB.deleteDatabase(n);q.onsuccess=q.onerror=q.onblocked=r}catch{r()}}));$$('iframe').forEach(f=>f.remove());Promise.race([Promise.all([simpan.hapus(),...L]),new Promise(r=>setTimeout(r,1500))]).finally(()=>{location.hash='';location.reload()})}
/* ---- data grup ---- */
const L=new Set(),kabar=()=>{for(const f of [...L])f()};let sibuk=null;
const tarik=()=>sibuk??=(async()=>{const r=await grup('data',{revs});revs=r.revs;me=r.me;let ch=JSON.stringify(P.sinkron)!==JSON.stringify(r.sinkron);P.sinkron=r.sinkron||{};P.token=r.token;for(const k in r.data){D[k]=r.data[k];ch=true}gagal=0;P.putus=false;if(ch)kabar();return r})().finally(()=>sibuk=null);
const segarkan=async()=>{if(sibuk)await sibuk.catch(()=>{});return tarik()};
const ubah=async(a,b,ms)=>{const r=await grup(a,b,ms);await segarkan().catch(()=>{});return r};
/* salinan data disegarkan server paling sering tiap 25 menit, dan hanya bila ada yang membuka dashboard */
const mintaSegar=paksa=>grup('segar',{paksa},330000).then(r=>{P.sinkron=r.sinkron||P.sinkron;if(r.jalan)segarkan().catch(()=>{});kabar();return r});
function mulai(){timer=setInterval(()=>{if(document.hidden||!tok)return;tarik().catch(e=>{if(e.net&&++gagal===2){P.putus=true;kabar()}})},60000);setInterval(()=>{if(!document.hidden&&tok)mintaSegar().catch(()=>{})},10*60000);setTimeout(()=>mintaSegar().catch(()=>{}),4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tok)tarik().catch(()=>{})})}
/* ---- yang dipakai modul di dalam bingkai ---- */
const R={},lencana={};
return{api,grup,dir,D,P,L,simpan,derive,garam,cekPw,masukkan,keluar,tarik,segarkan,ubah,mintaSegar,mulai,R,lencana,
 get me(){return me},get long(){return long},get url(){return URL0()},sesi(){try{return JSON.parse(sessionStorage.getItem(SK)||localStorage.getItem(SK)||'null')}catch{return null}},pulih(s){tok=s.tok;me=s.me;long=s.long},
 semua:()=>['admin','direksi'].includes(me.level),punya:d=>me.dept.includes(d),
 peran:m=>m==='prd'?{admin:'ms',direksi:'bod',manager:'head',staff:'pic',viewer:'viewer'}[me.level]:{admin:'admin',direksi:'bod',manager:'manager',staff:me.peran||'marketing',viewer:'bod'}[me.level],
 aktif:m=>typeof FR!=='undefined'&&FR.kini===m,tema:()=>document.documentElement.dataset.theme==='dark'?'dark':'light',
 lapor(m,o){R[m]={...o,at:Date.now()};try{if(TG.semua())sessionStorage.setItem('tg-ringkas',JSON.stringify(R))}catch{}kabar()},angka(m,o){if(JSON.stringify(lencana[m])===JSON.stringify(o))return;lencana[m]=o;kabar()},pindah:(m,h)=>FR.dariModul(m,h)}})();
window.TG=TG;
