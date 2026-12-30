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
/* data besar Direksi, SCM, Commercial: yang tersimpan di perangkat langsung ditampilkan, lalu versinya dicek sekali ke server.
   Hanya data yang berubah yang diunduh ulang, dan layarnya diperbarui sendiri. */
const jalan={},BESAR=['getDashboardData','getProductIndex','getLostSaleData','getTotalStockData','getStockPerformance'],DB_={};
const besar=(f,x)=>BESAR.includes(f)&&!(f==='getLostSaleData'&&x[0])&&(f!=='getStockPerformance'||(!x[0]&&(x[1]||'30d')==='30d')),kunci=f=>me.id+'|'+me.level+'|'+f;
const buka=async b=>new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const unduh=f=>jalan['u'+f]??=(async()=>{const c=DB_[f]||await simpan.get(kunci(f)),r=await kirim({m:'dir',a:'x',f,x:[],rev:c?.rev},180000);if(f==='getDashboardData')HARI=r.today||null;if(r.sama&&c)return c.isi;const isi=r.gz?await buka(r.gz):typeof r.isi==='string'?r.isi:JSON.stringify(r.isi);if(r.rev){DB_[f]={rev:r.rev,isi};simpan.set(kunci(f),DB_[f])}return isi})().finally(()=>delete jalan['u'+f]);
let HARI=null,cekT=0,cekA=0;const pakai=new Set(),sisip=(f,t)=>f==='getDashboardData'&&HARI?t.replace(/\}\s*$/,',"today":'+JSON.stringify(HARI)+'}'):t;
function cekVersi(){clearTimeout(cekT);cekT=setTimeout(async()=>{if(!me||Date.now()-cekA<45000)return;cekA=Date.now();try{const V=await kirim({m:'dir',a:'x',f:'versi',x:[]});for(const f of pakai){if(!DB_[f]||DB_[f].rev===V[f])continue;await unduh(f);for(const g of baruL)try{g(f)}catch(e){console.error(e)}}}catch(e){cekA=0}},400)}
const baruL=[];
/* hasil berupa teks JSON, supaya data besar tidak diubah bolak-balik */
function dir(f,x=[]){if(!besar(f,x)){const k=f+JSON.stringify(x);return jalan[k]??=kirim({m:'dir',a:'x',f,x},f==='getRangeData'||f==='getStockPerformance'?330000:180000).then(r=>JSON.stringify(r.isi)).finally(()=>delete jalan[k])}
 pakai.add(f);return(async()=>{const c=DB_[f]||await simpan.get(kunci(f));if(c&&typeof c.isi==='string'){DB_[f]=c;cekVersi();return sisip(f,c.isi)}return sisip(f,await unduh(f))})()}
/* password tidak pernah dikirim: browser mengirim hasil PBKDF2 */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),garam=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function derive(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),h=>parseInt(h,16)),iterations:210000},k,256))}
const cekPw=p=>p.length>=10?null:'Password minimal 10 karakter.';
let awalOk=false;function masukkan(r,l){tok=r.token;me=r.me;long=!!l;if(r.awal){const a=r.awal;revs=a.revs;Object.assign(D,a.data);P.sinkron=a.sinkron||{};P.token=a.token;awalOk=true;simpanGrup()}try{localStorage.removeItem(SK);sessionStorage.removeItem(SK);(long?localStorage:sessionStorage).setItem(SK,JSON.stringify({tok,me,long}))}catch{}}
let pergi=false;function keluar(msg){if(pergi)return;pergi=true;tok=me=null;clearInterval(timer);try{localStorage.removeItem(SK);for(const k of Object.keys(sessionStorage))if(/^tg-/.test(k))sessionStorage.removeItem(k);if(msg)sessionStorage.setItem('tg-msg',msg)}catch{}
 const L=['tg-sm','tg-prd'].map(n=>new Promise(r=>{try{const q=indexedDB.deleteDatabase(n);q.onsuccess=q.onerror=q.onblocked=r}catch{r()}}));$$('iframe').forEach(f=>f.remove());Promise.race([Promise.all([simpan.hapus(),...L]),new Promise(r=>setTimeout(r,1500))]).finally(()=>{location.hash='';location.reload()})}
/* ---- data grup ---- */
const L=new Set(),kabar=()=>{for(const f of [...L])f()};let sibuk=null;
/* isi terakhir disimpan di perangkat supaya layar langsung terisi saat dibuka lagi */
const simpanGrup=()=>simpan.set(me.id+'|grup',{v:2,level:me.level,dept:me.dept.join(),revs,D:{...D},sinkron:P.sinkron,token:P.token,R:TG.semua()?R:null});
async function pulihGrup(){if(awalOk){awalOk=false;return'baru'}const c=await simpan.get(me.id+'|grup');if(!c||c.v!==2||c.level!==me.level||c.dept!==me.dept.join())return false;Object.assign(D,c.D);revs=c.revs;P.sinkron=c.sinkron||{};P.token=c.token;if(c.R)for(const k in c.R)R[k]??=c.R[k];return true}
const tarik=()=>sibuk??=(async()=>{const r=await grup('data',{revs});revs=r.revs;me=r.me;let ch=JSON.stringify(P.sinkron)!==JSON.stringify(r.sinkron);P.sinkron=r.sinkron||{};P.token=r.token;for(const k in r.data){D[k]=r.data[k];ch=true}gagal=0;P.putus=false;if(ch){kabar();simpanGrup()}return r})().finally(()=>sibuk=null);
const segarkan=async()=>{if(sibuk)await sibuk.catch(()=>{});return tarik()};
const ubah=async(a,b,ms)=>{const r=await grup(a,b,ms);await segarkan().catch(()=>{});return r};
/* salinan data disegarkan server paling sering tiap 25 menit, dan hanya bila ada yang membuka dashboard */
const mintaSegar=paksa=>grup('segar',{paksa},330000).then(r=>{P.sinkron=r.sinkron||P.sinkron;if(r.jalan)segarkan().catch(()=>{});kabar();return r});
function mulai(){timer=setInterval(()=>{if(document.hidden||!tok)return;tarik().catch(e=>{if(e.net&&++gagal===2){P.putus=true;kabar()}})},60000);setInterval(()=>{if(!document.hidden&&tok)mintaSegar().catch(()=>{})},10*60000);setTimeout(()=>mintaSegar().catch(()=>{}),4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tok)tarik().catch(()=>{})})}
/* ---- yang dipakai modul di dalam bingkai ---- */
const R={},lencana={};let rT=0;
return{api,grup,dir,D,P,L,pulihGrup,segarBesar(){cekA=0;cekVersi()},baru:f=>baruL.push(f),simpan,derive,garam,cekPw,masukkan,keluar,tarik,segarkan,ubah,mintaSegar,mulai,R,lencana,
 get me(){return me},get long(){return long},get url(){return URL0()},sesi(){try{return JSON.parse(sessionStorage.getItem(SK)||localStorage.getItem(SK)||'null')}catch{return null}},pulih(s){tok=s.tok;me=s.me;long=s.long},
 semua:()=>['admin','direksi'].includes(me.level),punya:d=>me.dept.includes(d),
 peran:m=>m==='prd'?{admin:'ms',direksi:'bod',manager:'head',staff:'pic',viewer:'viewer'}[me.level]:{admin:'admin',direksi:'bod',manager:'manager',staff:me.peran||'marketing',viewer:'bod'}[me.level],
 aktif:m=>typeof FR!=='undefined'&&FR.kini===m,tema:()=>document.documentElement.dataset.theme==='dark'?'dark':'light',
 lapor(m,o){R[m]={...o,at:Date.now()};clearTimeout(rT);rT=setTimeout(()=>me&&simpanGrup(),1500);kabar()},angka(m,o){if(JSON.stringify(lencana[m])===JSON.stringify(o))return;lencana[m]=o;kabar()},pindah:(m,h)=>FR.dariModul(m,h)}})();
window.TG=TG;
