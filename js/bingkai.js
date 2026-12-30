/* bingkai.js: memuat modul Direksi, Sales & Marketing, dan Produksi di dalam satu halaman, dan menjaga alamat keduanya tetap sama. */
'use strict';
const MODUL={dir:'modul/direksi/',sm:'modul/sales-marketing/',prd:'modul/produksi/'};
const FR={kini:'',F:{},
 buat(m,h){let f=this.F[m];if(f)return f;f=document.createElement('iframe');f.title={dir:'Direksi, Supply Chain, dan Commercial',sm:'Sales & Marketing',prd:'Produksi'}[m];f.className='bk';f.src=MODUL[m]+'index.html?v='+V_APP+'#'+(h||'');f.addEventListener('load',()=>{try{f.contentWindow.addEventListener('hashchange',()=>FR.dariModul(m,f.contentWindow.location.hash.slice(1)))}catch{}});this.F[m]=f;$('#bingkai').append(f);return f},
 tampil(m,h){const f=this.buat(m,h);this.kini=m;for(const k in this.F)this.F[k].classList.toggle('on',k===m);$('#bingkai').hidden=false;try{const w=f.contentWindow;if(w.location.href!=='about:blank'&&w.location.hash!=='#'+h)w.location.replace(w.location.pathname+w.location.search+'#'+h)}catch{}},
 tutup(){this.kini='';for(const k in this.F)this.F[k].classList.remove('on')},
 /* pindah halaman dari dalam modul: alamat dan menu di luar ikut menyesuaikan */
 dariModul(m,h){if(this.kini!==m||!h)return;if(m==='prd'&&h==='mom'){location.hash='#produksi/mom';return}const[dp,id]=lokasi();if((menuDept(dp).find(x=>x[0]===id)||[])[4]===h)return;for(const k of [dp,...TG.me.dept]){const x=menuDept(k).find(y=>y[3]===m&&y[4]===h);if(x){history.replaceState(null,'','#'+k+'/'+x[0]);TERBUKA=k;gambarMenu();judul();return}}
  const x=menuDept(dp).find(y=>y[0]===id);if(x)this.tampil(m,x[4])},
 tema(){const t=TG.tema();for(const k in this.F)try{const w=this.F[k].contentWindow,e=w.document.documentElement;e.dataset.theme=t;e.dataset.mode=t;w.dispatchEvent(new w.Event('resize'))}catch{}}};
