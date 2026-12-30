/* platform.js: sambungan modul Sales & Marketing ke halaman utama. Login dan alamat server ditangani js/inti.js. */
'use strict';
const SMP=(()=>{
let tok='grup',me=TG.me,revs={},go_=null,ready=false,timer=0,mat=0,off=0;
const D={},L=new Set(),P={moka:null,token:false,users:[],base:null};
const tick=()=>{for(const f of [...L])f()};
/* ---- panggilan server ---- */
const api=(a,body={},ms=90000)=>TG.api('sm',a,body,ms);
/* ---- sesi & cache data awal di perangkat ---- */
const idb=()=>new Promise((ok,no)=>{const q=indexedDB.open('tg-sm',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const cache={async get(k='b'){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('c').objectStore('c').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch{return null}},async set(v,k='b'){try{const d=await idb();await new Promise(r=>{const t=d.transaction('c','readwrite');t.objectStore('c').put(v,k);t.oncomplete=t.onerror=t.onabort=r})}catch{}},async clear(){try{const d=await idb();d.transaction('c','readwrite').objectStore('c').clear()}catch{}}};
function logout(m){TG.keluar(m)}
/* ---- data langsung ---- */
let busy=null;const pull=()=>busy??=(async()=>{const r=await api('data',{revs,mat});revs=r.revs;me=r.me;P.moka=r.moka;P.token=r.token;P.siap=r.siap;P.crm=r.crm;const cr=revs.crmx;if(cr&&P._cr&&cr!==P._cr&&typeof CX!=='undefined'&&CX)setTimeout(()=>needCx(true),0);P._cr=cr;P.akq=r.akq;const ar=revs.akq;if(ar&&P._ar&&ar!==P._ar&&typeof AQ!=='undefined'&&AQ)setTimeout(()=>needAq(true),0);P._ar=ar;if(r.users)P.users=r.users;if(r.names)P.names=r.names;let ch=0;
 for(const k in r.data){ch=1;if(k==='config'){D.config=r.data.config?[{id:'kpi',...r.data.config}]:[]}else if(k==='moka_days'){const m=new Map((D.moka_days||[]).map(x=>[x.id,x]));for(const x of r.data.moka_days){x.id=String(x.d);mat=Math.max(mat,x.at);m.set(x.id,x)}D.moka_days=[...m.values()]}else D[k]=r.data[k]}
 off=0;if(ready&&ch)simpanD();if(ready&&(ch||P._s!==JSON.stringify(P.moka)))tick();P._s=JSON.stringify(P.moka);return r})().finally(()=>busy=null);
const refresh=async()=>{if(busy)await busy.catch(()=>{});return pull()};
/* bentuk penyimpanan yang dipakai app.js */
const snap=(c,id)=>{const x=(D[c]||[]).find(z=>z.id===id);return{id,exists:!!x,data:()=>{if(!x)return;const{id:_,...v}=structuredClone(x);return v}}};
const sub=(f)=>{L.add(f);setTimeout(f,0);return()=>L.delete(f)},rid=()=>hex(crypto.getRandomValues(new Uint8Array(8)));
const doc=p=>{const[c,id]=p.split('/');return{id,path:p,get:async()=>snap(c,id),onSnapshot:f=>sub(()=>f(snap(c,id))),
 set:async v=>{const ed=(D[c]||[]).some(z=>z.id===id),r=await api('put',{coll:c,id,data:v,edit:ed&&c!=='config'});D[c]=[...(D[c]||[]).filter(z=>z.id!==id),{...r.doc,id}];tick();pull().catch(()=>{})},
 delete:async()=>{await api('del',{coll:c,id});D[c]=(D[c]||[]).filter(z=>z.id!==id);tick();pull().catch(()=>{})}}};
const coll=c=>{const q={doc:i=>doc(c+'/'+(i||rid())),orderBy:()=>q,limit:()=>q,add:async v=>{if(c==='audit')return;const r=doc(c+'/'+rid());await r.set(v);return r},onSnapshot:f=>sub(()=>f({docs:(D[c]||[]).map(x=>snap(c,x.id))}))};return q};
const use=async n=>({db:{doc,collection:coll},
 user:{id:async()=>me.id,can:async()=>ROLES[me.role].e.length>0,canEdit:async()=>me.role==='admin',profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:(P.names||{})[i]||i}]))},
 downloads:{save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}},
 mcp:{callTool:async(s,t,a)=>({payload:await api('kategori',{dari:+a.start.replace(/-/g,''),sampai:+a.end.replace(/-/g,''),outlet:a.outlet},180000)})}}[n]??null);
self.claude={use};
/* ---- layar masuk ---- */

function gate(t,p,fields,btn,on,extra=''){const G=$('#gate');G.hidden=false;document.body.classList.add('gated');G.innerHTML=`<form class="gcard" novalidate><h2>${esc(t)}</h2>${p?`<p>${p}</p>`:''}${fields.map(f=>f.t==='check'?`<label class="gchk"><input type="checkbox" id="g-${f.k}"> ${f.l}</label>`:`<label class="f" for="g-${f.k}"><span>${f.l}</span><input id="g-${f.k}" type="${f.t||'text'}" autocomplete="${f.ac||'off'}" ${f.accept?`accept="${f.accept}"`:''}>${f.h?`<small>${f.h}</small>`:''}</label>`).join('')}<p class="err" role="alert" hidden></p>${btn?`<button class="btn p">${btn}</button>`:''}${extra}</form>`;
 const F0=$('form',G),er=$('.err',G),b=$('.btn.p',G),say=m=>{er.textContent=m;er.hidden=!m};F0.onsubmit=async e=>{e.preventDefault();if(!b||b.disabled)return;say('');const v=Object.fromEntries(fields.map(f=>{const x=$('#g-'+f.k);return[f.k,f.t==='check'?x.checked:f.t==='file'?x.files[0]:x.value]}));b.disabled=true;const t0=b.textContent;b.textContent='Memproses…';try{const m=await on(v,s=>b.textContent=s);if(m)say(m)}catch(x){say(x.message||'Gagal.')}if(b.isConnected){b.disabled=false;b.textContent=t0}};const lo=$('[data-lo]',G);if(lo)lo.onclick=()=>logout();$('input',G)?.focus();return say}
const closeGate=()=>{$('#gate').hidden=true;$('#gate').innerHTML='';document.body.classList.remove('gated')};
async function sendSeed(file,say){if(!file)return'Pilih file data awal dulu.';if(file.size>2e7)return'File terlalu besar.';let j;try{j=JSON.parse(await file.text())}catch{return'File ini bukan data awal yang benar.'}if(j.v!==1||!j.ref&&!j.facts)return'File ini bukan data awal dashboard Sales & Marketing.';const K=['facts','ref','customers2026','register2026'].filter(k=>j[k]);let i=0;for(const k of K){say(`Mengirim ${++i} dari ${K.length}…`);await api('seed',{key:k,isi:JSON.stringify(j[k])},180000)}return null}
function seedG(){gate('Data belum disalin','Admin perlu membuka menu <b>Status Data</b>, lalu <b>Salin sekarang</b>.',[],'',null)}
/* ---- buka dashboard ---- */
const simpanD=()=>{const{restricted,ref,...x}=D;cache.set({v:2,u:me.id,role:me.role,me,revs,mat,D:x,P:{moka:P.moka,token:P.token,siap:P.siap,crm:P.crm,akq:P.akq,users:P.users,names:P.names,_cr:P._cr,_ar:P._ar}},'d')};
async function ambilBase(){const c={...(await api('base',{},180000)),u:me.id,role:me.role};if(!c.isi.facts||!c.isi.ref)return null;await cache.set(c);return c}
async function open(){gate('Menyiapkan dashboard','Mengambil data dari server…',[],'',null);const role=TG.peran('sm');let c=await cache.get(),d=await cache.get('d');const cepat=!!(c&&d&&d.v===2&&d.u===TG.me.id&&c.u===TG.me.id&&d.role===role&&c.role===role&&c.rev===d.revs.base&&d.P.siap);
 if(cepat){Object.assign(D,d.D);Object.assign(P,d.P);revs=d.revs;mat=d.mat;me=d.me}else{await refresh();if(!P.siap)return seedG();if(!c||c.rev!==revs.base||c.u!==me.id||c.role!==me.role){c=await ambilBase();if(!c)return seedG()}simpanD()}
 P.base=c.isi;if(c.isi.customers2026)D.restricted=[{id:'customers2026',...JSON.parse(c.isi.customers2026)}];if(c.isi.register2026)D.ref=[{id:'register2026',...JSON.parse(c.isi.register2026)}];
 closeGate();ready=true;const adm=me.role==='admin';$('#role').closest('.role').innerHTML=`${adm?'<label for="role">Lihat sebagai</label><select id="role"></select>':'<select id="role" hidden></select>'}<div class="who"><b>${esc(me.name)}</b><span>${esc(ROLES[me.role].n)}</span></div>`;await go_({S:{role:me.role}});
 /* data penjualan awal berganti versi: unduh, lalu buka ulang modul ini saja */
 const lama=c.rev,cek=async()=>{if(revs.base!==lama&&!cek.jalan){cek.jalan=1;if(await ambilBase()){simpanD();location.reload()}}};L.add(cek);
 if(cepat)pull().catch(()=>{});
 timer=setInterval(()=>{if(!document.hidden&&(TG.aktif('sm')||TG.semua()))pull().catch(e=>{if(e.net&&++off===2)toast('Server belum bisa dihubungi. Angka di layar adalah data terakhir.',1)})},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tok)pull().catch(()=>{})})}
async function boot(start){go_=start;document.addEventListener('click',e=>{if(e.target.closest('[data-reload]'))location.reload()});try{await open()}catch(e){gate('Belum bisa dibuka',esc(e.message),[],'',null,'<button type="button" class="btn p" data-reload>Coba lagi</button>')}}
/* ringkasan untuk Beranda Group: selalu bulan berjalan, tiga brand, semua toko */
let LV='';function lapor(){if(!ready||!REF)return;const v=JSON.stringify([ASOF,revs]);if(v===LV)return;LV=v;const od=[...LIVE.actions,...LIVE.mom].filter(a=>a.status&&apSt(a)==='Overdue').length;TG.angka('sm',{action:od});if(!TG.semua())return;const r=range('month'),K=kpis(r,'kpi','all');TG.lapor('sm',{per:'bulan berjalan s.d. '+tg(r.to),skor:K.total,kpi:K.map(k=>({n:k.name,a:val(k),t:val(k,k.tgt),p:k.sc,c:k.st.c}))})}
/* belanja per pelanggan: diunduh saat menu CRM dibuka, disimpan di perangkat sampai datanya berubah */
async function crm(){const d=await idb().catch(()=>null),st=m=>d.transaction('c',m).objectStore('c');let c=null;if(d)c=await new Promise(r=>{const q=st('readonly').get('crm');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(c&&c.u===me.id&&c.rev===revs.crmx)return c;const r=await api('crm',{},180000);if(!r.bulan.length)return null;if(d)try{st('readwrite').put({...r,u:me.id},'crm')}catch{}return r}
/* banyak baris sekaligus dalam satu kali kirim */
async function banyak(c,rows,hapus=[]){const r=await api('banyak',{coll:c,rows,hapus},120000);D[c]=r.docs;tick();pull().catch(()=>{})}
return{boot,lapor,crm,banyak,hp:()=>api('crmHp',{},60000),akq:async()=>{const r=await api('akq',{},120000);return r.b.length||r.c.length?r:null},get akqSt(){return P.akq},akqSegar:async()=>{const r=await api('akqSegar',{},300000);await refresh();return r},segar:async()=>{const r=await api('crmSegar',{},300000);await refresh();return r},get crmSt(){return P.crm},get:async k=>JSON.parse(P.base[k]),tarik:d=>api('tarik',{d},300000),refresh:()=>refresh(),get moka(){return P.moka},get token(){return P.token},get me(){return me}}})();
