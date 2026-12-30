/* core.js: data, periode, dan SATU mesin KPI. Semua halaman & laporan memanggil fungsi di sini, tidak ada rumus ganda. */
const BR=['TK','MYNO','GRAFIKA','MAMU'], BN={TK:'Tigalapan',MYNO:'MYNO',GRAFIKA:'Grafika',MAMU:'MAMU'}, BC={TK:'var(--tk)',MYNO:'var(--myno)',GRAFIKA:'var(--gra)',MAMU:'var(--mamu)'};
const MO=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'], MOL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const GRA_ID='1172886', NA='Data Not Available';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>typeof v==='number'&&isFinite(v);
/* ---- format ---- */
const nf=(n,d=0)=>n.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function rp(n){if(!num(n))return NA;const a=Math.abs(n),s=n<0?'-Rp':'Rp';return a>=1e9?s+nf(a/1e9,2)+' M':a>=1e6?s+nf(a/1e6,1)+' jt':a>=1e4?s+nf(a/1e3,0)+' rb':s+nf(a,0)}
const rpf=n=>num(n)?(n<0?'-Rp':'Rp')+nf(Math.abs(Math.round(n))):NA;
const pc=(n,d=1)=>num(n)?nf(n,d)+'%':NA;
const int=n=>num(n)?nf(Math.round(n)):NA;
const na=(h=NA)=>`<span class="nx">${h}</span>`;
/* ---- tanggal: bilangan YYYYMMDD, dihitung dalam UTC supaya tidak geser zona ---- */
const D2=n=>new Date(Date.UTC(n/1e4|0,(n/100|0)%100-1,n%100)), N2=d=>d.getUTCFullYear()*1e4+(d.getUTCMonth()+1)*100+d.getUTCDate();
const add=(n,k)=>{const d=D2(n);d.setUTCDate(d.getUTCDate()+k);return N2(d)}, days=(a,b)=>Math.round((D2(b)-D2(a))/864e5)+1;
const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const iso=n=>`${n/1e4|0}-${String((n/100|0)%100).padStart(2,'0')}-${String(n%100).padStart(2,'0')}`, un=s=>+String(s||'').slice(0,10).replace(/-/g,'');
const tg=(n,y=1)=>`${n%100} ${MO[(n/100|0)%100-1]}${y?' '+(n/1e4|0):''}`;
const rg=r=>r.from===r.to?tg(r.from):`${tg(r.from,(r.from/1e4|0)!==(r.to/1e4|0))} – ${tg(r.to)}`;
function today(){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Makassar',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return un(p)}
const shiftY=(n,k)=>{let y=(n/1e4|0)+k,m=(n/100|0)%100,d=Math.min(n%100,dim(y,m));return y*1e4+m*100+d};
const shiftM=(n,k)=>{let y=n/1e4|0,m=(n/100|0)%100-1+k;y+=Math.floor(m/12);m=((m%12)+12)%12;return y*1e4+(m+1)*100+Math.min(n%100,dim(y,m+1))};
const wtime=t=>t?new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Makassar',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(t))+' WITA':'';
/* ---- state ---- */
/* angka target bawaan dibaca dari data/ref.json (hasil file Target 2027), bukan ditulis di kode */
const DEF={year:2027,rev:{TK:0,MYNO:0,GRAFIKA:0,MAMU:0},gp:0,opex:0,portion:0,outlets:[],
 w:{rev:40,gp:30,opex:15,por:15},rule:{rev:'higher',gp:'higher',opex:'lower',por:'higher'},lo:{rev:95,gp:95,opex:70,por:95},hi:{rev:110,gp:110,opex:100,por:120},
 crmDays:[31,90,180],cap:100,green:100,amber:90,under:70,minComplete:90,porNum:['MYNO','GRAFIKA'],porDen:['TK','MYNO','GRAFIKA'],porValid:false,season:null,grafikaStart:20270101,uniq:'phone',
 seg4:{top:100,loyal:3},tren:10,sources:[]};
let CFG=structuredClone(DEF);
const S={view:'overview',preset:'ytd',from:0,to:0,brand:'kpi',store:'all',grain:'auto',role:'admin',tab:{}};
let F=[],NT=[],REF=null,BASE=null,ASOF=0,SYNC={};      // F: [d,s,b,net,cogs,disc,refund,qty]
const LIVE={expenses:[],alokasi:[],campaigns:[],leads:[],crm:[],customers:[],actions:[],mom:[],rca:[],moka_days:[],sync_logs:[],audit:[]}; let REG=null,CUS=null,DBOK=null;
const sIx=id=>REF.stores.findIndex(s=>s.id===id), sName=i=>REF.stores[i]?.n||'?';
/* Gabungkan snapshot + hari yang disinkron manual. Satu hari = satu dokumen, jadi transaksi tidak mungkin dobel. */
/* toko baru: outlet MOKA ditambahkan di akhir daftar, targetnya dipindah dari baris toko baru di file Target 2027 */
let REF0=null;
function syncStores(){REF0??={stores:REF.stores,t27:REF.t27,a26:REF.a26};const O=CFG.outlets||[];REF.stores=[...REF0.stores,...O.map(o=>({id:String(o.id),n:o.n,first:o.first,map:o.map}))];
 REF.t27={};for(const b in REF0.t27){REF.t27[b]={...REF0.t27[b]};for(const o of O)if(o.map&&REF.t27[b][o.map]){REF.t27[b][o.id]=REF.t27[b][o.map];delete REF.t27[b][o.map]}}}
const newLeft=()=>(REF.new27||[]).filter(n=>!(CFG.outlets||[]).some(o=>o.map===n.id));
function rebuild(){syncStores();SYNC={};for(const x of LIVE.moka_days)if(x.d&&Array.isArray(x.rows))SYNC[x.d]=x;
 const has=d=>SYNC[d];F=BASE.rows.filter(r=>!has(r[0]));NT=BASE.nota.filter(r=>!has(r[0]));
 for(const d in SYNC){for(const t of SYNC[d].rows){const r=t.split('|');F.push([+d,+r[0],+r[1],+r[2],+r[3],+r[4],+r[5],+r[6]])}for(const t of SYNC[d].nota||[]){const r=t.split('|');NT.push([+d,+r[0],+r[1]])}}
 const gi=sIx(GRA_ID);F=F.filter(r=>r[1]!==gi||r[0]>=CFG.grafikaStart);
 ASOF=Math.max(un(BASE.asOf),...Object.keys(SYNC).map(Number));memo.clear()}
/* ---- periode ---- */
function range(p=S.preset){const t=ASOF,ym=(t/100|0)*100;
 if(p==='today')return{from:t,to:t};if(p==='week'){const w=(D2(t).getUTCDay()+6)%7;return{from:add(t,-w),to:t}}
 if(p==='month')return{from:ym+1,to:t};if(p==='quarter'){const m=(t/100|0)%100,q=m-(m-1)%3;return{from:(t/1e4|0)*1e4+q*100+1,to:t}}
 if(p==='ytd')return{from:(t/1e4|0)*1e4+101,to:t};return{from:S.from||t,to:S.to||t}}
function prevR(r,p=S.preset){if(p==='today')return{from:add(r.from,-1),to:add(r.to,-1)};if(p==='week')return{from:add(r.from,-7),to:add(r.to,-7)};
 if(p==='month')return{from:shiftM(r.from,-1),to:shiftM(r.to,-1)};if(p==='quarter')return{from:shiftM(r.from,-3),to:shiftM(r.to,-3)};if(p==='ytd')return lyR(r);const n=days(r.from,r.to);return{from:add(r.from,-n),to:add(r.from,-1)}}
const PREVN={today:'hari sebelumnya',week:'minggu lalu',month:'bulan lalu',quarter:'kuartal lalu',ytd:'YTD tahun lalu',custom:'periode sebelumnya'};
const lyR=r=>({from:shiftY(r.from,-1),to:shiftY(r.to,-1)});
/* ---- agregasi ---- */
const KPIB=()=>CFG.porDen;           // 3 brand KPI
const brSet=(b=S.brand)=>b==='kpi'?['TK','MYNO','GRAFIKA']:b==='all'?BR:[b];
const memo=new Map();
function agg(r,brands=brSet(),store=S.store){const k=r.from+'|'+r.to+'|'+brands+'|'+store;if(memo.has(k))return memo.get(k);
 const bs=brands.map(b=>BR.indexOf(b)),si=store==='all'?-1:sIx(store),o={net:0,cogs:0,disc:0,ref:0,qty:0,n:0};
 for(const f of F)if(f[0]>=r.from&&f[0]<=r.to&&(si<0||f[1]===si)&&bs.includes(f[2])){o.net+=f[3];o.cogs+=f[4];o.disc+=f[5];o.ref+=f[6];o.qty+=f[7];o.n++}
 o.gp=o.net-o.cogs;o.gm=o.net>0?o.gp/o.net*100:null;memo.set(k,o);return o}
function notaN(r,store=S.store){const si=store==='all'?-1:sIx(store);let n=0;for(const x of NT)if(x[0]>=r.from&&x[0]<=r.to&&(si<0||x[1]===si))n+=x[2];return n}
const gro=(a,b)=>b>0?(a/b-1)*100:null;
function buckets(r,grain=S.grain){const n=days(r.from,r.to);let g=grain==='auto'?(n<=45?'day':n<=190?'week':'month'):grain;const out=[];let a=r.from;
 while(a<=r.to){let e;if(g==='day')e=a;else if(g==='week')e=add(a,6-(D2(a).getUTCDay()+6)%7);else e=(a/100|0)*100+dim(a/1e4|0,(a/100|0)%100);
  e=Math.min(e,r.to);out.push({from:a,to:e,l:tg(a,0),t:g==='day'?tg(a):rg({from:a,to:e})});a=add(e,1)}
 if(g==='month')for(const b of out)b.l=MO[(b.from/100|0)%100-1]+((r.from/1e4|0)!==(r.to/1e4|0)?" '"+String(b.from/1e4|0).slice(2):'');
 out.g=g;return out}
/* seri cepat: satu kali lintas data */
function series(bk,brands=brSet(),store=S.store){const bs=brands.map(b=>BR.indexOf(b)),si=store==='all'?-1:sIx(store),o=bk.map(()=>({net:0,cogs:0,gp:0,n:0})),lo=bk[0].from,hi=bk[bk.length-1].to;const ix=new Map();
 for(const f of F){if(f[0]<lo||f[0]>hi||(si>=0&&f[1]!==si)||!bs.includes(f[2]))continue;let i=ix.get(f[0]);if(i===undefined){i=bk.findIndex(b=>f[0]>=b.from&&f[0]<=b.to);ix.set(f[0],i)}if(i<0)continue;o[i].net+=f[3];o[i].cogs+=f[4];o[i].n++}
 for(const x of o)x.gp=x.net-x.cogs;return o}
/* ---- target 2027: angka KPI tahunan dibagi memakai pola bulan & toko di sheet "Target 2027" ---- */
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
function wmon(b){if(CFG.season)return CFG.season.map(x=>x/sum(CFG.season));const t=Array(12).fill(0);for(const s in REF.t27[b])REF.t27[b][s].forEach((v,i)=>t[i]+=v);const T=sum(t);return t.map(x=>x/T)}
function storeShare(b,store,m){if(store==='all')return 1;const all=sum(Object.values(REF.t27[b]).map(a=>a[m]));return all?(REF.t27[b][store]?.[m]||0)/all:0}
function eachMonth(r,fn){let a=r.from;while(a<=r.to){const y=a/1e4|0,m=(a/100|0)%100,e=Math.min(r.to,y*1e4+m*100+dim(y,m));fn(m-1,(days(a,e))/dim(y,m),y);a=add(e,1)}}
function targetRev(r,brands=brSet(),store=S.store){let t=0;const W=Object.fromEntries(brands.map(b=>[b,wmon(b)]));eachMonth(r,(m,f)=>{for(const b of brands)t+=(CFG.rev[b]||0)*W[b][m]*storeShare(b,store,m)*f});return t}
const K3=['TK','MYNO','GRAFIKA'];
/* target satu bulan penuh untuk satu brand di satu toko (atau 'all') */
const tM=(b,store,m)=>(CFG.rev[b]||0)*wmon(b)[m]*storeShare(b,store,m);
const tY=(b,store='all')=>{const w=wmon(b);let t=0;for(let m=0;m<12;m++)t+=(CFG.rev[b]||0)*w[m]*storeShare(b,store,m);return t};
function targetGp(r){const T=sum(K3.map(b=>CFG.rev[b]));let t=0;const W=K3.map(wmon);eachMonth(r,(m,f)=>{t+=CFG.gp*sum(K3.map((b,i)=>CFG.rev[b]*W[i][m]))/T*f});return t}
function targetOpex(r){let t=0;eachMonth(r,(m,f)=>t+=CFG.opex/12*f);return t}
function target26(r,store=S.store){let t=0,ok=true;eachMonth(r,(m,f,y)=>{if(y!==2026){ok=false;return}for(const s in REF.t26)if(store==='all'||s===store)t+=REF.t26[s][m]*f});return ok&&t?t:null}
/* Input tim (biaya, lead, campaign) bisa bertanggal hari ini walau MOKA baru sampai kemarin: ujung periode preset diperpanjang ke hari ini */
const ext=r=>S.preset!=='custom'&&r.to===ASOF?{from:r.from,to:Math.max(r.to,today())}:r;
const leadsIn=r=>{const e=ext(r);return LIVE.leads.filter(l=>un(l.date)>=e.from&&un(l.date)<=e.to)};
/* ---- OPEX: hanya angka realisasi yang benar-benar tercatat ---- */
function expDate(x){const d=un(x.date);const y=x.y||2026;return d&&(d/1e4|0)===y?d:y*1e4+(x.m||1)*100+1}
function expenses(r){r=ext(r);const a=[];if(REG)for(const x of REG.rows){const d=expDate(x);if(d>=r.from&&d<=r.to)a.push({...x,d,src:'reg'})}
 for(const x of LIVE.expenses){const d=un(x.date);if(d>=r.from&&d<=r.to)a.push({id:x.id,date:x.date,d,name:x.campaign||x.desc,desc:x.desc,cat:x.category,brand:x.brand,store:x.store,prop:+x.amount||0,act:['Disetujui','Dibayar'].includes(x.status)?+x.amount||0:null,pic:x.pic,vendor:x.vendor,doc:x.doc,status:x.status,cancel:x.status==='Ditolak',src:'app'})}
 return a.sort((p,q)=>q.d-p.d)}
function opex(r){const all=expenses(r).filter(x=>!x.cancel),rec=all.filter(x=>num(x.act));if(!all.length)return{ok:false,n:0,rec:0,act:null,comp:null};
 return{ok:rec.length/all.length*100>=CFG.minComplete,n:all.length,rec:rec.length,act:sum(rec.map(x=>x.act)),prop:sum(all.map(x=>x.prop)),comp:rec.length/all.length*100}}
/* ---- mesin skor berbobot ---- */
function score(rule,ach,k){if(!num(ach))return null;if(rule==='higher')return Math.max(0,Math.min(ach,CFG.cap));if(rule==='lower')return ach<=100?100:Math.max(0,1e4/ach);
 const lo=CFG.lo[k],hi=CFG.hi[k];return ach>=lo&&ach<=hi?100:ach<lo?Math.max(0,ach/lo*100):Math.max(0,hi/ach*100)}
const stOf=s=>!num(s)?{c:'no',t:'Belum bisa dinilai'}:s>=CFG.green?{c:'good',t:'Tercapai'}:s>=CFG.amber?{c:'warn',t:'Waspada'}:{c:'bad',t:'Di bawah target'};
const chip=o=>`<span class="st ${o.c}">${o.c==='good'?'✓':o.c==='warn'?'!':o.c==='bad'?'▼':'–'} ${o.t}</span>`;
function kpis(r,brand='kpi',store='all'){const bs=brSet(brand),a=agg(r,bs,store),scope=brand==='kpi'&&store==='all',out=[];
 const mk=(id,name,tgt,act,unit,ex={})=>{const ach=num(act)&&tgt>0?act/tgt*100:null,sc=ex.block?null:score(CFG.rule[id],ach,id),w=CFG.w[id];return{id,name,tgt,act,unit,ach,vr:num(act)&&num(tgt)?act-tgt:null,w,sc,ws:num(sc)?sc*w/100:null,st:stOf(sc),...ex}};
 const has=a.n>0,tr=targetRev(r,bs,store);
 out.push(mk('rev','Revenue 3 Brand',tr,has?a.net:null,'rp'));
 out.push(mk('gp','Gross Profit 3 Brand',scope?targetGp(r):null,has?a.gp:null,'rp'));
 const o=opex(r),to=targetOpex(ext(r)),x=mk('opex','Marketing OPEX',to,o.act,'rp',{block:!o.ok,o});if(!o.ok)x.st={c:'no',t:o.n?'Data belum lengkap':NA};
 else{const rv=out[0].ach;x.eff=x.ach>100?'Melebihi budget':x.ach<CFG.under&&rv<100?'Budget kurang terpakai':'Efisien';if(x.eff==='Budget kurang terpakai')x.st={c:'warn',t:x.eff}}out.push(x);
 const nu=agg(r,CFG.porNum,store).net,de=agg(r,CFG.porDen,store).net;out.push(mk('por','Porsi MYNO + Grafika',CFG.portion,de>0?nu/de*100:null,'pct',{nu,de}));
 const av=out.filter(k=>num(k.ws));out.total=sum(av.map(k=>k.ws));out.wAv=sum(av.map(k=>k.w));out.wAll=sum(out.map(k=>k.w));return out}
const val=(k,v=k.act,full)=>!num(v)?NA:k.unit==='pct'?pc(v,2):full?rpf(v):rp(v);
/* ---- LFL: hanya toko yang sudah buka sejak awal periode pembanding ---- */
function lfl(r,brands=brSet()){const l=lyR(r),ids=REF.stores.filter(s=>s.first&&un(s.first)<=l.from+3&&s.id!=='927253').filter(s=>S.store==='all'||s.id===S.store);if(!ids.length)return null;
 const c=sum(ids.map(s=>agg(r,brands,s.id).net)),p=sum(ids.map(s=>agg(l,brands,s.id).net));return p?{cur:c,ly:p,g:gro(c,p),n:ids.length,names:ids.map(s=>s.n)}:null}
/* ---- rincian kategori & channel: tersedia untuk jendela snapshot + hari yang disinkron ---- */
const LAZY={};
function winOf(r){const w=BASE.win;for(const k in w)if(w[k].from===r.from&&w[k].to<=r.to)if(w[k].to===r.to||(()=>{for(let d=add(w[k].to,1);d<=r.to;d=add(d,1))if(!SYNC[d]?.cat)return false;return true})())return k;return null}
function catRows(r,brands=brSet(),store=S.store){const bs=brands.map(b=>BR.indexOf(b)),si=store==='all'?-1:sIx(store),m={};let rows=null,k=winOf(r);
 const lz=LAZY[r.from+'-'+r.to];if(lz)rows=lz;else{const push=[];if(k){push.push(...REF.cat[k]);for(let d=add(BASE.win[k].to,1);d<=r.to;d=add(d,1))push.push(...SYNC[d].cat.map(t=>{const x=t.split('|');return[+x[0],+x[1],x[2],+x[3],+x[4],+x[5]]}));rows=push}
  else{let ok=true;for(let d=r.from;d<=r.to&&ok;d=add(d,1))if(SYNC[d]?.cat)push.push(...SYNC[d].cat.map(t=>{const x=t.split('|');return[+x[0],+x[1],x[2],+x[3],+x[4],+x[5]]}));else ok=false;if(ok)rows=push}}
 if(!rows)return null;for(const x of rows)if((si<0||x[0]===si)&&bs.includes(x[1])){const o=m[x[2]]??={n:x[2],b:BR[x[1]],net:0,cogs:0,qty:0};o.net+=x[3];o.cogs+=x[4];o.qty+=x[5]}
 return Object.values(m).map(o=>({...o,gp:o.net-o.cogs})).sort((a,b)=>b.net-a.net)}
function chRows(r,brands=brSet(),store=S.store){let k=null;for(const w in BASE.win)if(BASE.win[w].from===r.from&&REF.chn[w]&&(BASE.win[w].to===r.to||(BASE.win[w].to<r.to&&winOf(r)===w)))k=w;if(!k)return null;const bs=brands.map(b=>BR.indexOf(b)),si=store==='all'?-1:sIx(store),m={};
 for(const x of REF.chn[k])if((si<0||x[0]===si)&&bs.includes(x[1])){const o=m[x[2]]??={n:x[2],net:0,nota:0};o.net+=x[3];o.nota+=x[4]}const a=Object.values(m).sort((p,q)=>q.net-p.net);a.to=BASE.win[k].to;return a}
/* ---- pelanggan ---- */
const cAct=(m,s='*')=>{const o={};for(const r of REF.cust.act)if(r[0]===m&&r[1]===s)o[r[2]]={n:r[3],net:r[4],nota:r[5]};return o};
const cReg=(m,s='*')=>{let n=0,b=0;for(const r of REF.cust.reg)if(r[0]===m&&r[1]===s){n+=r[3];b+=r[4]}return{n,b}};
const cRep=m=>{const o={};for(const r of REF.cust.rep)if(r[0]===m)o[r[1]]={act:r[2],rep:r[3],netRep:r[4],first:r[5],netFirst:r[6],net:r[9]};return o};
const CM=()=>[...new Set(REF.cust.rep.map(r=>r[0]))].sort();
const mLab=m=>MO[+m.slice(5)-1]+" '"+m.slice(2,4);
function phone(p){let s=String(p||'').replace(/\D/g,'');if(s.startsWith('62'))s=s.slice(2);return s.replace(/^0+/,'')}
/* ---- akuisisi ---- */
function cac(ms){let cost=0,n=0,ok=[];for(const m of ms){const i=+m.slice(5)-1;if(!m.startsWith('2026'))continue;const M=REF.met,a=M.waCost[i],b=M.igAds[i],c=M.igKol[i];if(num(a)&&num(b)&&num(c)){cost+=a+b+c;n+=aqBln(m)??cReg(m).b;ok.push(m)}}return ok.length&&n?{cost,n,cac:cost/n,ok}:null}
const monthsIn=r=>{const a=[];eachMonth(r,(m,f,y)=>a.push(`${y}-${String(m+1).padStart(2,'0')}`));return a};
/* ---- action plan ---- */
const AP_OK=['Completed','Done'], apSt=a=>!AP_OK.includes(a.status)&&un(a.due)&&un(a.due)<today()?'Overdue':a.status||'Open';
