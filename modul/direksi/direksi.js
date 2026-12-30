(function(){
'use strict';



const CONFIG = {
  

  brandStores: { MAMU: ['443176', '1099711', '1145319'] },
  
  mode: 'moka',
  tzOffsetHours: 8,           
  thresholds: { green: 100, yellow: 90 },  
  lostRatio: { warn: 0.05, bad: 0.10 },     
  lostContrib: { warn: 0.001, bad: 0.005 }, 
  outletAka: { 'TIGALAPANKAOS TORAJA': 'eks MAMU TSM' }   
};
const akaOf = id => { const s = MASTER.stores.find(x => x.id === id); const a = s && CONFIG.outletAka[String(s.name).toUpperCase()]; return a ? ' <span class="muted" style="font-weight:400">(' + a + ')</span>' : ''; };
try {
  const saved = JSON.parse(localStorage.getItem('tg-dir-batas') || 'null');
  if (saved && isFinite(saved.green) && isFinite(saved.yellow)) CONFIG.thresholds = saved;
} catch (e) {   }



const DAY = 864e5;
const toDate = iso => new Date(iso + 'T00:00:00Z');
const toIso = d => d.toISOString().slice(0, 10);
const addDays = (iso, n) => toIso(new Date(toDate(iso).getTime() + n * DAY));
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
const monthStart = iso => iso.slice(0, 8) + '01';
const monthEnd = iso => { const d = toDate(monthStart(iso)); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return toIso(d); };
const dow = iso => toDate(iso).getUTCDay();
const shiftYear = (iso, n) => { const y = +iso.slice(0, 4) + n; const md = iso.slice(5); return (md === '02-29') ? y + '-02-28' : y + '-' + md; };
const prevMonthSameDay = iso => {
  const d = toDate(monthStart(iso)); d.setUTCMonth(d.getUTCMonth() - 1);
  const start = toIso(d); const end = monthEnd(start);
  const day = Math.min(+iso.slice(8), +end.slice(8));
  return { from: start, to: start.slice(0, 8) + String(day).padStart(2, '0') };
};
const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const BULAN_PANJANG = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const fmtDate = iso => +iso.slice(8) + ' ' + BULAN[+iso.slice(5, 7) - 1] + ' ' + iso.slice(0, 4);
const fmtDateShort = iso => +iso.slice(8) + ' ' + BULAN[+iso.slice(5, 7) - 1];
const todayWita = () => toIso(new Date(Date.now() + CONFIG.tzOffsetHours * 36e5));



const nf0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rp = v => (v < 0 ? '−' : '') + 'Rp' + nf0.format(Math.abs(Math.round(v)));
const rpS = v => {
  if (v == null || !isFinite(v)) return '—';
  const a = Math.abs(v), s = v < 0 ? '−' : '';
  if (a >= 1e9) return s + 'Rp' + nf2.format(a / 1e9) + ' M';
  if (a >= 1e6) return s + 'Rp' + nf1.format(a / 1e6) + ' jt';
  if (a >= 1e3) return s + 'Rp' + nf0.format(a / 1e3) + ' rb';
  return s + 'Rp' + nf0.format(a);
};
const pct = v => (v == null || !isFinite(v)) ? '—' : nf1.format(v * 100) + '%';
const num = v => (v == null || !isFinite(v)) ? '—' : nf0.format(Math.round(v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const growth = (cur, base) => (base > 0 ? cur / base - 1 : null);



const MASTER = {
  brands: [
    { id: 'TK',   name: 'TK',   full: 'Tigalapan Kaus', color: 'var(--series-1)' },
    { id: 'MAMU', name: 'MAMU', full: 'MAMU',           color: 'var(--series-2)' },
    { id: 'MYNO', name: 'MYNO', full: 'MYNO',           color: 'var(--series-3)' }
  ],
  categories: [
    { id: 'COMBED 24S',    brand: 'TK',   price: 41000, share: .70, hpp: .71, code: 'A08' },
    { id: 'COMBED 30S',    brand: 'TK',   price: 40000, share: .30, hpp: .72, code: 'A09' },
    { id: 'WANGKI MYNO',   brand: 'MYNO', price: 82000, share: 1,   hpp: .62, code: 'C43' },
    { id: 'KAOS MAMU',     brand: 'MAMU', price: 55000, share: .72, hpp: .66, code: 'M01' },
    { id: 'KAOS MAMU KID', brand: 'MAMU', price: 45000, share: .28, hpp: .65, code: 'M02' }
  ],
  stores: [
    { id: 'TK-MKS', name: 'TIGALAPANKAOS Makassar',  brand: 'TK',   open: '2023-02-01', base: 9.5e6, g: .12, mix: { TK: .88, MYNO: .12 } },
    { id: 'TK-SMD', name: 'TIGALAPANKAOS Samarinda', brand: 'TK',   open: '2023-08-12', base: 7.1e6, g: -.04, mix: { TK: .9, MYNO: .1 } },
    { id: 'TK-MDO', name: 'TIGALAPANKAOS Manado',    brand: 'TK',   open: '2023-11-04', base: 6.5e6, g: .15, mix: { TK: .89, MYNO: .11 } },
    { id: 'TK-PLU', name: 'TIGALAPANKAOS Palu',      brand: 'TK',   open: '2024-01-20', base: 5.2e6, g: .02, mix: { TK: .9, MYNO: .1 } },
    { id: 'TK-BNE', name: 'TIGALAPANKAOS Bone',      brand: 'TK',   open: '2024-03-09', base: 4.8e6, g: -.09, mix: { TK: .92, MYNO: .08 } },
    { id: 'TK-TRJ', name: 'TIGALAPANKAOS Toraja',    brand: 'TK',   open: '2024-06-01', base: 4.2e6, g: .06, mix: { TK: .9, MYNO: .1 } },
    { id: 'TK-PLM', name: 'TIGALAPANKAOS Polman',    brand: 'TK',   open: '2025-03-15', base: 3.4e6, g: .25, mix: { TK: .93, MYNO: .07 } },
    { id: 'MM-MKS', name: 'MAMU Makassar',           brand: 'MAMU', open: '2022-09-10', base: 11.5e6, g: .09, mix: { MAMU: 1 } },
    { id: 'MM-BTP', name: 'MAMU BTP',                brand: 'MAMU', open: '2023-05-20', base: 6.8e6, g: .14, mix: { MAMU: 1 } },
    { id: 'MM-KDI', name: 'MAMU Kendari',            brand: 'MAMU', open: '2023-10-14', base: 6.1e6, g: .05, mix: { MAMU: 1 } },
    { id: 'MM-GWA', name: 'MAMU Gowa',               brand: 'MAMU', open: '2024-02-17', base: 5.6e6, g: -.12, mix: { MAMU: 1 } },
    { id: 'MM-PLP', name: 'MAMU Palopo',             brand: 'MAMU', open: '2024-07-06', base: 4.4e6, g: .01, mix: { MAMU: 1 } }
  ]
};
const TX_TYPES = [
  { id: 'retail',  name: 'Retail satuan' },
  { id: 'b2b',     name: 'B2B / member' },
  { id: 'invoice', name: 'Invoice (tempo)' },
  { id: 'event',   name: 'Event' }
];

const DemoSource = (function(){
  function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const SEASON = [0.86, 0.84, 1.0, 1.02, 0.96, 0.98, 1.05, 0.97, 0.95, 0.98, 1.0, 1.22];
  const DOW = [1.3, 0.88, 0.86, 0.9, 0.92, 1.0, 1.22];
  const LEBARAN = { 2024: '2024-04-10', 2025: '2025-03-31', 2026: '2026-03-20', 2027: '2027-03-10', 2028: '2028-02-27' };
  let cache = null;

  function factor(store, iso, yearNow){
    const m = +iso.slice(5, 7) - 1, d = +iso.slice(8), y = +iso.slice(0, 4);
    let f = SEASON[m] * DOW[dow(iso)] * ((d >= 25 || d <= 3) ? 1.08 : 1);
    const leb = LEBARAN[y];
    if (leb) { const k = diffDays(leb, iso); if (k >= -14 && k <= -1) f *= 1.5; else if (k >= 0 && k <= 1) f *= 0.4; }
    if (y === yearNow) f *= 1 + store.g;
    return store.base * f;
  }
  function targetFactor(store, iso){
    const m = +iso.slice(5, 7) - 1, d = +iso.slice(8), y = +iso.slice(0, 4);
    let f = SEASON[m] * DOW[dow(iso)] * ((d >= 25 || d <= 3) ? 1.08 : 1);
    const leb = LEBARAN[y];
    if (leb) { const k = diffDays(leb, iso); if (k >= -14 && k <= -1) f *= 1.5; else if (k >= 0 && k <= 1) f *= 0.4; }
    return store.base * f * 1.10;  
  }

  function build(asOf){
    const yearNow = +asOf.slice(0, 4);
    const from = (yearNow - 2) + '-01-01';
    const r = rng(20261103);
    const sales = [], tx = [], targets = [];
    const failed = 'TK-PLU';  
    for (let iso = from; iso <= asOf; iso = addDays(iso, 1)) {
      for (const s of MASTER.stores) {
        if (iso < s.open) continue;
        if (s.id === failed && iso === asOf) continue;
        const exp = factor(s, iso, yearNow) * (0.82 + r() * 0.36);
        let storeNet = 0, storeQty = 0;
        for (const [brand, bshare] of Object.entries(s.mix)) {
          for (const c of MASTER.categories.filter(c => c.brand === brand)) {
            const net = exp * bshare * c.share * (0.9 + r() * 0.2);
            const dr = (brand === 'TK' ? 0.012 : brand === 'MYNO' ? 0.03 : 0.04) * (r() * 2);
            const rr = r() < 0.01 ? 0.15 : 0.012 * r();
            const gross = net / (1 - dr - rr);
            const disc = gross * dr, refund = gross * rr;
            const qty = Math.max(0, Math.round(gross / c.price));
            const qtyRef = Math.round(refund / c.price);
            const cogs = net * (c.hpp + (r() - 0.5) * 0.04);
            sales.push({ d: iso, store: s.id, brand, cat: c.id, gross, disc, refund, net, cogs, qty, qtyRef });
            storeNet += net; storeQty += qty - qtyRef;
          }
        }
        const basket = s.brand === 'TK' ? 1.7 : 1.9;
        const notaTotal = Math.max(1, Math.round(storeQty / basket));
        const weekend = dow(iso) === 0 || dow(iso) === 6;
        const netShare = weekend ? { retail: .6, b2b: .22, invoice: .12, event: .06 } : { retail: .64, b2b: .23, invoice: .13, event: 0 };
        const notaShare = weekend ? { retail: .85, b2b: .09, invoice: .03, event: .03 } : { retail: .87, b2b: .1, invoice: .03, event: 0 };
        for (const t of TX_TYPES) {
          if (!netShare[t.id]) continue;
          tx.push({ d: iso, store: s.id, type: t.id, nota: Math.max(0, Math.round(notaTotal * notaShare[t.id])), net: storeNet * netShare[t.id] });
        }
      }
    }
    for (let iso = yearNow + '-01-01', end = yearNow + '-12-31'; iso <= end; iso = addDays(iso, 1)) {
      for (const s of MASTER.stores) {
        if (iso < s.open) continue;
        const t = targetFactor(s, iso);
        for (const [brand, bshare] of Object.entries(s.mix)) targets.push({ d: iso, store: s.id, brand, target: t * bshare });
      }
    }
    
    const COLORS = [['HITAM','106'],['PUTIH','093'],['NAVY','066'],['MAROON','003'],['SKY BLUE','052'],['MUSTARD','023'],['ABU MISTY','099'],['HIJAU BTL','045'],['LILAC','071'],['BEIGE','076'],['MERAH CABE','001'],['KUNING KNR','027']];
    const SIZES = [['S','02'],['M','03'],['L','04'],['XL','05']];
    const products = [];
    const pr = rng(77);
    for (const c of MASTER.categories) {
      const label = c.id === 'COMBED 24S' ? '24S PDK' : c.id === 'COMBED 30S' ? '30S PDK' : c.id === 'WANGKI MYNO' ? 'WK MYNO PDK' : c.id === 'KAOS MAMU' ? 'MAMU PDK' : 'MAMU KID';
      COLORS.forEach(([col, cc], i) => SIZES.forEach(([sz, sc], j) => {
        if (pr() < 0.35) return;
        products.push({ sku: c.code + '-' + cc + 'A' + sc, name: col + ' ' + label + ' ' + sz, cat: c.id, brand: c.brand, w: Math.pow(0.82, i) * [0.8, 1.2, 1.1, 0.7][j] * (0.6 + pr() * 0.8), trend: (pr() - 0.45) * 0.6 });
      }));
    }
    const nowHHMM = (h, m) => String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0');
    const sync = MASTER.stores.map((s, i) => s.id === failed
      ? { store: s.id, status: 'gagal', lastOk: addDays(asOf, -1), time: '06.12', rows: 0, message: 'Token akses kedaluwarsa (contoh pesan)' }
      : { store: s.id, status: 'berhasil', lastOk: addDays(asOf, 1), time: nowHHMM(6, 2 + i), rows: sales.filter(x => x.d === asOf && x.store === s.id).length, message: '' });
    return { sales, tx, targets, products, sync };
  }
  return {
    async load({ asOf }) { if (!cache) cache = build(asOf); return cache; }
  };
})();








const AUTH = { tok: 'grup', user: TG.me.name };
/* pengganti google.script.run: permintaan lewat halaman utama, yang memegang sesi login */
const google = { script: { run: (() => { const buat = (ok, no) => new Proxy({}, { get: (_, k) => k === 'withSuccessHandler' ? f => buat(f, no) : k === 'withFailureHandler' ? f => buat(ok, f) : (tok, ...a) => { if (k === 'getProposals') { if (ok) ok('{"rows":[]}'); return; } TG.dir(k, a).then(v => { if (ok) ok(v == null || v === 'null' ? '' : v); }, e => { if (no) no(new Error(e.message)); }); } }); return buat(null, null); })() } };
function authSave(){}
 
function RUN(){
  let ok = null, fail = null;
  let px = null;
  const o = { withSuccessHandler(f) { ok = f; return px; }, withFailureHandler(f) { fail = f; return px; } };
  return px = new Proxy(o, { get(t, k) {
    if (k in t) return t[k];
    return (...args) => {
      let r = google.script.run;
      if (ok) r = r.withSuccessHandler(ok);
      r = r.withFailureHandler(e => {
        const m = String(e && e.message || e);
        if (/LOGIN_REQUIRED/.test(m)) { AUTH.tok = ''; authSave(); if (fail) fail(new Error('Sesi login habis, silakan masuk lagi.')); showLogin('Sesi login habis, silakan masuk lagi.'); return; }
        if (fail) fail(e);
      });
      r[k](AUTH.tok || '', ...args);
    };
  } });
}
let LOGIN_WAIT = null;
function showLogin(msg){
  if (document.getElementById('login-ov')) { if (msg) document.getElementById('login-err').textContent = msg; return LOGIN_WAIT; }
  const ov = document.createElement('div'); ov.className = 'login-ov'; ov.id = 'login-ov';
  ov.innerHTML = '<form class="login-box" id="login-form" autocomplete="on"><img src="' + (document.getElementById('logo-img') || {}).src + '" alt="Tigalapan Indonesia" style="height:52px;width:auto;display:block"><h2>Dashboard Direksi</h2><p>Masuk untuk melihat data</p>' +
    '<label>User<input id="login-user" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>' +
    '<label>Password<input id="login-pass" name="password" type="password" autocomplete="current-password" required></label>' +
    '<div class="login-err" id="login-err" role="alert">' + esc(msg || '') + '</div><button type="submit" id="login-btn">Masuk</button></form>';
  document.body.appendChild(ov);
  document.querySelector('.app').setAttribute('aria-hidden', 'true');
  setTimeout(() => document.getElementById(AUTH.user ? 'login-pass' : 'login-user').focus(), 30);
  if (AUTH.user) document.getElementById('login-user').value = AUTH.user;
  LOGIN_WAIT = new Promise(resolve => {
    document.getElementById('login-form').addEventListener('submit', ev => {
      ev.preventDefault();
      const u = document.getElementById('login-user').value.trim(), pw = document.getElementById('login-pass').value, btn = document.getElementById('login-btn'), er = document.getElementById('login-err');
      if (!u || !pw) return;
      btn.disabled = true; btn.textContent = 'Memeriksa…'; er.textContent = '';
      google.script.run.withSuccessHandler(res => {
        btn.disabled = false; btn.textContent = 'Masuk';
        if (!res || !res.ok) { er.textContent = res && res.msg || 'Gagal masuk.'; document.getElementById('login-pass').value = ''; document.getElementById('login-pass').focus(); return; }
        AUTH.tok = res.token; AUTH.user = res.user; authSave();
        ov.remove(); document.querySelector('.app').removeAttribute('aria-hidden'); LOGIN_WAIT = null; showWho(); resolve();
      }).withFailureHandler(e => { btn.disabled = false; btn.textContent = 'Masuk'; er.textContent = String(e && e.message || e); }).dashLogin(u, pw);
    });
  });
  return LOGIN_WAIT;
}
function showWho(){
  const w = document.getElementById('who'); if (!w) return;
  if (CONFIG.mode !== 'moka' || !AUTH.tok) { w.hidden = true; return; }
  w.hidden = false; w.innerHTML = '<span>Masuk sebagai <b>' + esc(AUTH.user) + '</b></span><button type="button" id="logout-btn">Keluar</button>';
  document.getElementById('logout-btn').onclick = () => { const t = AUTH.tok; AUTH.tok = ''; authSave(); try { google.script.run.dashLogout(t); } catch (e) {} location.reload(); };
}
const MokaSource = {
  load() {
    return new Promise((resolve, reject) => {
      RUN()
        .withSuccessHandler(str => { try { resolve(adaptSnapshot(JSON.parse(str))); } catch (e) { reject(e); } })
        .withFailureHandler(err => reject(err))
        .getDashboardData();
    });
  }
};
function adaptSnapshot(S){
  const idx = cols => cols.reduce((m, c, i) => { m[c] = i; return m; }, {});
  const toko = S.outlets.filter(o => o.sinkron && (o.firstSale || o.lastData));   
  const tokoSet = new Set(toko.map(o => o.id));
  const F = idx(S.facts.cols), sales = [], mix = {};
  S.facts.rows.forEach(r => {
    const s = r[F.s]; if (!tokoSet.has(s)) return;
    const o = { d: r[F.d], store: s, brand: r[F.b], cat: null, gross: r[F.gross], disc: r[F.disc], refund: r[F.refund], net: r[F.net], cogs: r[F.cogs], qty: r[F.qty], qtyRef: r[F.qtyRef] };
    sales.push(o);
    if (o.gross || o.net) (mix[s] = mix[s] || {})[o.brand] = 1;
  });
  const FIX = ['TK', 'MAMU', 'MYNO'];
  const seen = new Set(sales.map(x => x.brand).filter(b => b !== '_adj'));
  S.targets.rows.forEach(r => { if (r[2] && r[2] !== '*') seen.add(r[2]); });   
  const SEC = ['Defect', 'DTF', 'Bahan Sablon', 'Lainnya'];
  const others = [...seen].filter(b => FIX.indexOf(b) < 0 && b !== 'Belum dipetakan').sort((a, b) => ((SEC.indexOf(a) + 1) || 99) - ((SEC.indexOf(b) + 1) || 99) || a.localeCompare(b));
  const order = FIX.filter(b => seen.has(b)).concat(others, seen.has('Belum dipetakan') ? ['Belum dipetakan'] : []);
  const slots = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)', 'var(--series-6)', 'var(--series-7)', 'var(--series-8)'];
  MASTER.brands = order.map(b => ({ id: b, name: b, full: b, color: b === 'Belum dipetakan' ? 'var(--lm)' : FIX.indexOf(b) >= 0 ? slots[FIX.indexOf(b)] : slots[Math.min(7, 3 + others.indexOf(b))] }));
  MASTER.stores = toko.map(o => ({ id: o.id, name: o.name, brand: o.jenis !== 'Toko' ? 'Non-toko' : /^MAMU/i.test(o.name) ? 'MAMU' : 'TK', nonToko: o.jenis !== 'Toko', open: o.firstSale || '9999-12-31', mix: mix[o.id] || {} }));
  const N = idx(S.nota.cols);
  const tx = S.nota.rows.filter(r => tokoSet.has(r[N.s])).map(r => ({ d: r[N.d], store: r[N.s], type: 'all', nota: r[N.nota], net: r[N.net] }));
  const catBrand = {}, catNon = {}; S.categories.forEach(c => { catBrand[c[0]] = c[1]; catNon[c[0]] = !!c[2]; });
  const outletNames = {}, outletJenis = {}; S.outlets.forEach(o => { outletNames[o.id] = o.name; outletJenis[o.id] = o.jenis; });
  const syncAll = S.outlets.map(o => ({ store: o.id, name: o.name, jenis: o.jenis, sinkron: o.sinkron, lastData: o.lastData, error: o.error, status: o.sinkron ? (o.error ? 'gagal' : 'berhasil') : 'tidak disinkron' }));
  return { sales, tx, targets: phaseTargets(S.targets.rows, sales), products: S.products, cat: S.cat, catBrand, catNon, outletNames, outletJenis, stock: S.stock || null, today: S.today || null, cust: S.cust || null, yearCheck: S.yearCheck || null, stype: S.stype || null, targetSkipped: S.targetSkipped || [],  catList: S.categories || [], meta: S.meta, sync: syncAll.filter(x => tokoSet.has(x.store)), syncAll };
}
 
function phaseTargets(rows, sales){
  if (!rows.length) return [];
  const byKey = new Map(), byStore = new Map(), byNet = new Map(), first = {};
  sales.forEach(x => {
    const k1 = x.d + '|' + x.store + '|' + x.brand, k2 = x.d + '|' + x.store;
    byKey.set(k1, (byKey.get(k1) || 0) + x.net); byStore.set(k2, (byStore.get(k2) || 0) + x.net); byNet.set(x.d, (byNet.get(x.d) || 0) + x.net);
    if (x.net > 0 && (!first[x.store] || x.d < first[x.store])) first[x.store] = x.d;
  });
  const out = [];
  rows.forEach(([m, s, b, target]) => {
    const from = m + '-01', to = monthEnd(from), days = [];
    for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    
    
    const lyFull = first[s] && first[s] <= shiftYear(from, -1) && days.filter(d => (byStore.get(shiftYear(d, -1) + '|' + s) || 0) > 0).length >= days.length * 0.8;
    let w = lyFull ? days.map(d => Math.max(0, byKey.get(shiftYear(d, -1) + '|' + s + '|' + b) || 0)) : days.map(() => 0);
    if (lyFull && !(w.reduce((a, c) => a + c, 0) > 0)) w = days.map(d => Math.max(0, byStore.get(shiftYear(d, -1) + '|' + s) || 0));
    if (!lyFull) w = days.map(d => Math.max(0, byNet.get(shiftYear(d, -1)) || 0));
    const sum = w.reduce((a, c) => a + c, 0);
    days.forEach((d, i) => out.push({ d, store: s, brand: b, target: sum > 0 ? target * w[i] / sum : target / days.length }));
  });
  return out;
}
 
function catAgg(w, f){
  const m = new Map(), rows = (DB.cat && DB.cat[w]) || [];
  const stores = new Set(MASTER.stores.map(s => s.id));
  rows.forEach(r => {
    const s = r[0], c = r[1];
    if (!stores.has(s) || (f.store !== 'all' && s !== f.store)) return;
    const b = DB.catBrand[c] || 'Belum dipetakan';
    if (f.brand !== 'all' && b !== f.brand) return;
    const k = b + '|' + c;
    let o = m.get(k); if (!o) { o = { gross: 0, disc: 0, refund: 0, net: 0, cogs: 0, qty: 0, qtyRef: 0 }; m.set(k, o); }
    o.gross += r[2]; o.disc += r[3]; o.refund += r[4]; o.net += r[5]; o.cogs += r[6]; o.qty += r[7]; o.qtyRef += r[8];
  });
  for (const o of m.values()) { o.pcs = o.qty - o.qtyRef; o.gp = o.net - o.cogs; }
  return m;
}



let DB = null;
let ASOF = null;   
let ASOF_END = null;   
const state = { period: 'mtd', brand: 'all', store: 'all', sortKey: 'pctT', sortDir: -1 };
try { const s = JSON.parse(sessionStorage.getItem('tg-dir-filter') || 'null'); if (s) Object.assign(state, s); } catch (e) {}

function periods(){
  
  const asOf = ASOF, L = liveDate(), e = L || asOf, y = +e.slice(0, 4);
  const mtd = { from: monthStart(e), to: e };
  const ytd = { from: y + '-01-01', to: e };
  return {
    asOf, live: L, mtd, ytd,
    month: { from: mtd.from, to: monthEnd(e) },
    year: { from: y + '-01-01', to: y + '-12-31' },
    lm: prevMonthSameDay(e),
    lyMtd: { from: shiftYear(mtd.from, -1), to: shiftYear(e, -1) },
    lyYtd: { from: shiftYear(ytd.from, -1), to: shiftYear(e, -1) },
    day: { from: L ? addDays(L, -1) : asOf, to: L ? addDays(L, -1) : asOf },
    last30: { from: addDays(L ? addDays(L, -1) : asOf, -29), to: L ? addDays(L, -1) : asOf },
    remDays: L ? diffDays(L, monthEnd(L)) + 1 : diffDays(asOf, monthEnd(asOf))   
  };
}


 
function liveDate(){ return CONFIG.mode === 'moka' && TODAYD.merged && TODAYD.date === todayWita() && gapDays().every(d => GAP.days[d]) && TODAYD.date > ASOF ? TODAYD.date : ''; }
function ringP(){ return periods(); }
function syncEnd(){ ASOF_END = liveDate() || ASOF; }
function YDAY(){ return periods().day.from; }   
 
const LIVE_PAGES = ['ringkas-commercial', 'ringkas-scm', 'ringkasan', 'penjualan', 'toko', 'target', 'brand', 'brand-toko', 'tahunan'];
function periodRange(p){ const P = periods(); return p === 'custom' ? customRange() : p === 'kemarin' ? P.day : p === 'ytd' ? P.ytd : P.mtd; }
function compareRange(p){ const P = periods(); return p === 'custom' ? prevRange(customRange()) : p === 'kemarin' ? { from: addDays(P.day.from, -7), to: addDays(P.day.from, -7) } : p === 'ytd' ? P.lyYtd : P.lm; }
function compareLabel(p){ return p === 'custom' ? 'vs periode sebelumnya' : p === 'kemarin' ? 'vs ' + HARI[dow(YDAY())] + ' lalu' : p === 'ytd' ? 'vs tahun lalu' : 'vs bulan lalu'; }
const PRESET_LBL = { today: 'Hari ini', yesterday: 'Kemarin', thisweek: 'Minggu ini', lastweek: 'Minggu lalu', thismonth: 'Bulan ini', lastmonth: 'Bulan lalu', thisyear: 'Tahun ini', lastyear: 'Tahun lalu' };
function periodLabel(p){
  if (p !== 'custom') return p === 'kemarin' ? 'Kemarin' : p === 'ytd' ? 'YTD' : 'MTD';
  const r = customRange(), pr = presetRange(state.preset), live = state.incToday && TODAYD.merged && r.to === TODAYD.date;
  return (pr && pr.from === state.from && pr.to === state.to ? PRESET_LBL[state.preset] + ' · ' : '') + rangeLabel(r) + (live ? ' (hari ini s.d. ' + TODAYD.time + ', belum final)' : '');
}
 
function dataOldest(){ return CONFIG.mode === 'moka' ? ((DB.meta && DB.meta.oldest) || ASOF) : (DB.sales.length ? DB.sales.reduce((a, x) => (x.d < a ? x.d : a), ASOF) : ASOF); }
 
function availEnd(){ let d = ASOF; for (const g of gapDays()) { if (GAP.days[g]) d = g; else break; } return d; }
function customRange(){
  const maxD = state.incToday && TODAYD.merged ? TODAYD.date : availEnd();
  let from = state.from || ASOF.slice(0, 8) + '01', to = state.to || ASOF;
  if (to > maxD) to = maxD; if (from > to) from = to;
  const old = dataOldest(); if (from < old) from = old; if (to < from) to = from;
  return { from, to };
}
function prevRange(r){
  if (r.from.slice(8) === '01' && r.to === monthEnd(r.to)) {   
    const n = (+r.to.slice(0, 4) * 12 + +r.to.slice(5, 7)) - (+r.from.slice(0, 4) * 12 + +r.from.slice(5, 7)) + 1;
    let m = r.from; for (let i = 0; i < n; i++) m = monthStart(addDays(m, -1));
    let e = m; for (let i = 1; i < n; i++) e = addDays(monthEnd(e), 1);
    return { from: m, to: monthEnd(e) };
  }
  const len = Math.round((toDate(r.to) - toDate(r.from)) / DAY) + 1;
  return { from: addDays(r.from, -len), to: addDays(r.from, -1) };
}
function rangeDays(r){ return Math.round((toDate(r.to) - toDate(r.from)) / DAY) + 1; }
function rangeLabel(r){
  const y1 = r.from.slice(0, 4), y2 = r.to.slice(0, 4);
  if (r.from.slice(8) === '01' && r.to === monthEnd(r.to) && r.from.slice(0, 7) === r.to.slice(0, 7)) return BULAN_PANJANG[+r.from.slice(5, 7) - 1] + ' ' + y1;
  if (r.from === r.to) return fmtDate(r.from);
  if (r.from.slice(0, 7) === r.to.slice(0, 7)) return +r.from.slice(8) + '–' + fmtDate(r.to);
  return (y1 === y2 ? fmtDateShort(r.from) : fmtDate(r.from)) + ' – ' + fmtDate(r.to);
}
 
const RANGE = { key: '', data: null, loading: false, err: '' };
let PIDX_C = null;
function rangeKey(){ const r = customRange(); return r.from + '|' + r.to; }
function rangeReady(){ return CONFIG.mode !== 'moka' || state.period !== 'custom' || ((!state.incToday || TODAYD.merged) && RANGE.key === rangeKey() && !!RANGE.data); }
 
const TODAYD = { date: '', time: '', merged: false, loading: false, err: '', at: 0 };
function presetRange(p){
  const T = CONFIG.mode === 'moka' ? todayWita() : ASOF, Y = addDays(T, -1), y = +T.slice(0, 4);   
  const mon = d => addDays(d, -((dow(d) + 6) % 7)), ms = monthStart(T);
  const R = {
    today: { from: T, to: T, inc: 1 }, yesterday: { from: Y, to: Y },
    thisweek: { from: mon(T), to: T, inc: 1 }, lastweek: { from: addDays(mon(T), -7), to: addDays(mon(T), -1) },
    thismonth: { from: ms, to: T, inc: 1 }, lastmonth: { from: monthStart(addDays(ms, -1)), to: addDays(ms, -1) },
    thisyear: { from: y + '-01-01', to: T, inc: 1 }, lastyear: { from: (y - 1) + '-01-01', to: (y - 1) + '-12-31' }
  }[p];
  return R || null;
}


const GAP = { days: {}, cat: {}, loading: '' };
function liveRows(d, tag){
  const ok = new Set(MASTER.stores.map(s => String(s.id))), sid = id => { const t = String(id); return MASTER.stores.find(s => String(s.id) === t).id; };
  (d.sales || []).forEach(r => { if (!ok.has(String(r[1]))) return; DB.sales.push({ d: r[0], store: sid(r[1]), brand: DB.catBrand[r[2]] || 'Belum dipetakan', cat: null, gross: r[3], disc: r[4], refund: r[5], net: r[6], cogs: r[7], qty: r[8], qtyRef: r[9], live: tag }); });
  (d.nota || []).forEach(r => { if (!ok.has(String(r[1]))) return; DB.tx.push({ d: r[0], store: sid(r[1]), type: 'all', nota: r[2], net: r[6], live: tag }); });
  return (d.sales || []).filter(r => ok.has(String(r[1]))).map(r => { const a = [sid(r[1]), r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9]]; a.live = 1; a.d = r[0]; return a; });
}
function gapDays(){ const out = [], T = todayWita(); if (!ASOF) return out; for (let d = addDays(ASOF, 1); d < T && out.length < 3; d = addDays(d, 1)) out.push(d); return out; }
function ensureToday(){
  if (CONFIG.mode !== 'moka' || !DB) return;
  const need = gapDays().filter(d => !GAP.days[d]);
  if (need.length && !GAP.loading && !(GAP.gagal && Date.now() - GAP.gagal < 5 * 60000)) {   
    const day = need[0]; GAP.loading = day;
    RUN().withSuccessHandler(txt => {
      GAP.loading = '';
      let d; try { d = JSON.parse(txt); } catch (e) { return; }
      if (d.date !== day || day <= ASOF) return;
      DB.sales = DB.sales.filter(x => !(x.live === 2 && x.d === day)); DB.tx = DB.tx.filter(x => !(x.live === 2 && x.d === day));
      GAP.cat[day] = liveRows(d, 2); GAP.days[day] = d.time;
      liveCat(); syncEnd(); RANGE.key = ''; liveRender(); ensureToday();
    }).withFailureHandler(() => { GAP.loading = ''; GAP.gagal = Date.now(); }).getTodayData(day);
  }
  if (TODAYD.loading || (TODAYD.merged && Date.now() - TODAYD.at < 5 * 60000) || (TODAYD.err && Date.now() - TODAYD.gagal < 5 * 60000)) return;
  TODAYD.loading = true; TODAYD.err = '';
  RUN().withSuccessHandler(txt => {
    TODAYD.loading = false;
    let d; try { d = JSON.parse(txt); } catch (e) { TODAYD.gagal = Date.now(); TODAYD.err = 'Data hari ini tidak terbaca.'; render(); return; }
    DB.sales = DB.sales.filter(x => x.live !== 1); DB.tx = DB.tx.filter(x => x.live !== 1);   
    TODAYD.rows = liveRows(d, 1);
    TODAYD.date = d.date; TODAYD.time = d.time; TODAYD.merged = true; TODAYD.at = Date.now();
    liveCat(); syncEnd(); RANGE.key = ''; liveRender();
  }).withFailureHandler(e => { TODAYD.loading = false; TODAYD.gagal = Date.now(); TODAYD.err = 'Gagal memuat penjualan hari ini: ' + (e && e.message ? e.message : e); render(); }).getTodayData();
}


function liveCat(){
  if (!DB.cat || !DB.windows) return;
  ['mtd', 'ytd'].forEach(w => { if (DB.cat[w]) DB.cat[w] = DB.cat[w].filter(r => !r.live); });
  if (DB._win) DB.windows = DB._win;
  const L = liveDate();
  if (!L) return;
  DB._win = DB._win || JSON.parse(JSON.stringify(DB.windows));
  const rows = [].concat(...gapDays().map(d => GAP.cat[d] || []), TODAYD.rows || []);
  const W = DB.windows = JSON.parse(JSON.stringify(DB._win));
  [['mtd', monthStart(L)], ['ytd', L.slice(0, 4) + '-01-01']].forEach(([w, from]) => {
    if (!W[w]) return;
    if (W[w].from !== from) { DB.cat[w] = []; W[w] = { from, to: L }; }   
    DB.cat[w] = (DB.cat[w] || []).concat(rows.filter(r => r.d >= from)); W[w].to = L;
  });
}
function ensureRange(){
  if (CONFIG.mode === 'moka' && state.period === 'custom' && state.incToday && (!TODAYD.merged || Date.now() - TODAYD.at > 15 * 60000)) { if (!TODAYD.err) ensureToday(); if (!TODAYD.merged) return; }
  if (rangeReady() || CONFIG.mode !== 'moka') return;
  const key = rangeKey(); if (RANGE.loading === key || (RANGE.err && RANGE.errKey === key && Date.now() - RANGE.gagal < 5 * 60000)) return;
  RANGE.loading = key; RANGE.err = '';
  const r = customRange();
  RUN().withSuccessHandler(txt => {
    if (RANGE.loading !== key) return;
    RANGE.loading = false;
    let d = null; try { d = JSON.parse(txt); } catch (e) { RANGE.errKey = key; RANGE.gagal = Date.now(); RANGE.err = 'Data rentang tidak terbaca.'; render(); return; }
    RANGE.key = key; RANGE.data = d;
    DB.cat = DB.cat || {}; DB.cat.custom = d.cat.custom || []; DB.cat.customP = d.cat.customP || []; DB.cat.customLY = d.cat.customLY || [];
    DB.products = DB.products || {}; DB.products.custom = d.products || {};
    if (d.stype && d.stype.ready) { if (!DB.stype || !DB.stype.ready) DB.stype = { ready: true, win: {}, ok: {}, oldest: d.stype.oldest }; Object.assign(DB.stype.win, d.stype.win); Object.assign(DB.stype.ok, d.stype.ok); }
    PIDX_C = d.index || null; Object.keys(PRANK).forEach(k => { if (k.indexOf('custom') >= 0) delete PRANK[k]; });
    if (state.period === 'custom') render();
  }).withFailureHandler(e => { if (RANGE.loading !== key) return; RANGE.loading = false; RANGE.errKey = key; RANGE.gagal = Date.now(); RANGE.err = 'Rincian produk dan kategori untuk rentang ini belum bisa dimuat: ' + (e && e.message ? e.message : e); if (state.period === 'custom') render(); })
    .getRangeData(r.from, r.to);
}
function rangeWait(){
  if (rangeReady()) return '';
  if (state.incToday && !TODAYD.merged) return '<div class="empty">' + (TODAYD.err ? esc(TODAYD.err) : 'Memuat penjualan hari ini dari Moka… (±10–20 detik)') + '</div>';
  return '<div class="empty">' + (RANGE.err ? esc(RANGE.err) + ' <button type="button" class="link" data-rangeretry="1">Coba lagi</button>' : 'Memuat data ' + esc(periodLabel('custom')) + ' dari Moka… (±10–30 detik)') + '</div>';
}

function filt(o){
  const f = Object.assign({ store: state.store, brand: state.brand }, o || {});
  return f;
}
function passStore(x, f){ return (f.store === 'all' || x.store === f.store) && (!f.stores || f.stores.has(x.store)); }
function sumSales(r, f){
  const o = { net: 0, gross: 0, disc: 0, refund: 0, cogs: 0, qty: 0, qtyRef: 0, rows: 0 };
  for (const x of DB.sales) {
    if (x.d < r.from || x.d > r.to) continue;
    if (!passStore(x, f) || (f.brand !== 'all' && x.brand !== f.brand) || (f.cat && x.cat !== f.cat)) continue;
    o.net += x.net; o.gross += x.gross; o.disc += x.disc; o.refund += x.refund; o.cogs += x.cogs; o.qty += x.qty; o.qtyRef += x.qtyRef; o.rows++;
  }
  o.pcs = o.qty - o.qtyRef; o.gp = o.net - o.cogs;
  return o;
}
function groupSales(r, f, keyFn){
  const m = new Map();
  for (const x of DB.sales) {
    if (x.d < r.from || x.d > r.to) continue;
    if (!passStore(x, f) || (f.brand !== 'all' && x.brand !== f.brand)) continue;
    const k = keyFn(x);
    let o = m.get(k); if (!o) { o = { net: 0, gross: 0, disc: 0, refund: 0, cogs: 0, qty: 0, qtyRef: 0 }; m.set(k, o); }
    o.net += x.net; o.gross += x.gross; o.disc += x.disc; o.refund += x.refund; o.cogs += x.cogs; o.qty += x.qty; o.qtyRef += x.qtyRef;
  }
  for (const o of m.values()) { o.pcs = o.qty - o.qtyRef; o.gp = o.net - o.cogs; }
  return m;
}
function sumTarget(r, f){
  let t = 0;
  for (const x of DB.targets) {
    if (x.d < r.from || x.d > r.to) continue;
    if (!passStore(x, f) || (f.brand !== 'all' && x.brand !== f.brand)) continue;
    t += x.target;
  }
  return t;
}
function groupTarget(r, f, keyFn){
  const m = new Map();
  for (const x of DB.targets) {
    if (x.d < r.from || x.d > r.to) continue;
    if (!passStore(x, f) || (f.brand !== 'all' && x.brand !== f.brand)) continue;
    const k = keyFn(x); m.set(k, (m.get(k) || 0) + x.target);
  }
  return m;
}
function sumTx(r, f, type){
  const o = { nota: 0, net: 0 };
  for (const x of DB.tx) {
    if (x.d < r.from || x.d > r.to || !passStore(x, f) || (type && x.type !== type)) continue;
    o.nota += x.nota; o.net += x.net;
  }
  return o;
}
function lflStores(lyFrom){ return new Set(MASTER.stores.filter(s => s.open <= lyFrom).map(s => s.id)); }
function storesForBrand(b){ return MASTER.stores.filter(s => b === 'all' || s.mix[b]); }
 
let ACTIVE = null;
function activeBrands(){
  if (ACTIVE) return ACTIVE;
  const y0 = ASOF.slice(0, 4) + '-01-01', seen = new Set();
  for (const x of DB.sales) if (x.d >= y0 && x.d <= ASOF && (x.net || x.gross)) seen.add(x.brand);
  for (const t of DB.targets) if (t.d >= y0) seen.add(t.brand);
  const list = MASTER.brands.filter(b => seen.has(b.id));
  ACTIVE = list.length ? list : MASTER.brands;
  return ACTIVE;
}
const WIN = { kemarin: 'day', mtd: 'mtd', ytd: 'ytd', custom: 'custom' };
const CONFIG_BRANDS = ['TK', 'MAMU', 'MYNO'];
function lyRange(p){ const P = periods(); if (p === 'custom') { const r = customRange(); return { from: shiftYear(r.from, -1), to: shiftYear(r.to, -1) }; } return p === 'ytd' ? P.lyYtd : p === 'kemarin' ? { from: shiftYear(ASOF, -1), to: shiftYear(ASOF, -1) } : P.lyMtd; }

function status(p){
  if (p == null || !isFinite(p)) return 'none';
  const v = p * 100;
  return v >= CONFIG.thresholds.green ? 'good' : v >= CONFIG.thresholds.yellow ? 'warn' : 'bad';
}
const ICON = {
  good: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>',
  bad:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  up:   '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="stroke:currentColor;fill:none;stroke-width:2.6;vertical-align:-1px"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="stroke:currentColor;fill:none;stroke-width:2.6;vertical-align:-1px"><path d="M12 5v14M6 13l6 6 6-6"/></svg>'
};
const ST_LABEL = { good: 'Tercapai', warn: 'Perhatian', bad: 'Kritis', none: 'Belum ada target' };
function pill(p){ const s = status(p); if (s === 'none') return '<span class="pill neutral">' + ST_LABEL.none + '</span>'; return '<span class="pill ' + s + '">' + ICON[s] + ST_LABEL[s] + ' · ' + pct(p) + '</span>'; }
function dlt(g, suffix){
  if (g == null || !isFinite(g)) return '<span class="d-flat">—</span>' + (suffix ? ' ' + suffix : '');
  const cls = g > 0.0005 ? 'd-up' : g < -0.0005 ? 'd-down' : 'd-flat';
  const ic = g > 0.0005 ? ICON.up : g < -0.0005 ? ICON.down : '';
  return '<span class="' + cls + '">' + ic + (g > 0 ? '+' : g < 0 ? '−' : '') + nf1.format(Math.abs(g) * 100) + '%</span>' + (suffix ? ' ' + suffix : '');
}
function progress(p, color){
  if (p == null || !isFinite(p)) return '';
  const w = Math.max(0, Math.min(1.25, p || 0)) / 1.25 * 100;
  const s = status(p); const c = color || (s === 'good' ? 'var(--good)' : s === 'warn' ? 'var(--warn)' : 'var(--bad)');
  return '<div class="bar" role="img" aria-label="Pencapaian ' + pct(p) + '"><i style="width:' + w.toFixed(1) + '%;background:' + c + '"></i><span class="mark" style="left:' + (100 / 1.25).toFixed(1) + '%"></span></div>';
}
const brandOf = id => MASTER.brands.find(b => b.id === id);
const storeOf = id => MASTER.stores.find(s => s.id === id);



const SVGNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent){ const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
function niceMax(v){ if (!(v > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m <= k) return k * e; return 10 * e; }
function tipHtml(title, rows){ return '<b>' + esc(title) + '</b>' + rows.map(r => '<div class="row"><span>' + (r.color ? '<i class="sw" style="background:' + r.color + '"></i>' : '') + esc(r.name) + '</span><span>' + r.value + '</span></div>').join(''); }
function placeTip(tip, host, x, y){
  tip.style.display = 'block';
  const hw = host.clientWidth, tw = tip.offsetWidth;
  let left = x + 14; if (left + tw > hw) left = x - tw - 14; if (left < 0) left = 0;
  tip.style.left = left + 'px'; tip.style.top = Math.max(0, y) + 'px';
}

function lineChart(host, cfg){
  host.innerHTML = '';
  const W = Math.max(280, host.clientWidth), H = cfg.height || 260;
  const m = { l: cfg.compact ? 52 : 64, r: 14, t: 10, b: 26 };
  const n = cfg.labels.length;
  const all = cfg.series.flatMap(s => s.values.filter(v => v != null));
  const maxV = niceMax(Math.max(1, ...all));
  const fv = cfg.fmt || rpS;
  const X = i => m.l + (n <= 1 ? 0 : i * (W - m.l - m.r) / (n - 1));
  const Y = v => H - m.b - v / maxV * (H - m.t - m.b);
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': cfg.aria || '' }, host);
  for (let k = 0; k <= 4; k++) {
    const v = maxV * k / 4;
    el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: 'var(--line)', 'stroke-width': 1 }, svg);
    el('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = fv(v).replace('Rp', '');
  }
  const step = Math.max(1, Math.ceil(n / (cfg.compact ? 6 : 10)));
  cfg.labels.forEach((lb, i) => { if (i % step === 0 || i === n - 1) { el('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, svg).textContent = cfg.xFmt ? cfg.xFmt(lb, i) : lb; } });
  cfg.series.forEach(s => {
    let d = '', pen = false, lastI = -1;
    s.values.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; lastI = i; });
    if (s.area && lastI > 0) {
      const firstI = s.values.findIndex(v => v != null);
      el('path', { d: d + 'L' + X(lastI).toFixed(1) + ' ' + Y(0) + 'L' + X(firstI).toFixed(1) + ' ' + Y(0) + 'Z', fill: s.color, 'fill-opacity': .1, stroke: 'none' }, svg);
    }
    el('path', { d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 2, 'stroke-dasharray': s.dash ? '5 4' : 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    if (s.endpoint && lastI >= 0) {
      el('circle', { cx: X(lastI), cy: Y(s.values[lastI]), r: 4.5, fill: s.color, stroke: 'var(--panel)', 'stroke-width': 2 }, svg);
    }
  });
  const guide = el('line', { y1: m.t, y2: H - m.b, stroke: 'var(--muted)', 'stroke-width': 1, 'stroke-dasharray': '2 3', visibility: 'hidden' }, svg);
  const dots = cfg.series.map(s => el('circle', { r: 4, fill: s.color, stroke: 'var(--panel)', 'stroke-width': 2, visibility: 'hidden' }, svg));
  const tip = document.createElement('div'); tip.className = 'tip'; host.appendChild(tip);
  const hit = el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent' }, svg);
  function move(ev){
    const b = svg.getBoundingClientRect(); const sx = (ev.clientX - b.left) * (W / b.width);
    const i = Math.max(0, Math.min(n - 1, Math.round((sx - m.l) / ((W - m.l - m.r) / Math.max(1, n - 1)))));
    guide.setAttribute('x1', X(i)); guide.setAttribute('x2', X(i)); guide.setAttribute('visibility', 'visible');
    cfg.series.forEach((s, k) => { const v = s.values[i]; if (v == null) dots[k].setAttribute('visibility', 'hidden'); else { dots[k].setAttribute('cx', X(i)); dots[k].setAttribute('cy', Y(v)); dots[k].setAttribute('visibility', 'visible'); } });
    tip.innerHTML = tipHtml(cfg.tipTitle ? cfg.tipTitle(cfg.labels[i], i) : cfg.labels[i], cfg.series.filter(s => s.values[i] != null).map(s => ({ name: s.name, color: s.color, value: fv(s.values[i]) })));
    placeTip(tip, host, X(i) * b.width / W, 8);
  }
  hit.addEventListener('mousemove', move);
  hit.addEventListener('mouseleave', () => { tip.style.display = 'none'; guide.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); });
}

function barChart(host, cfg){
  host.innerHTML = '';
  const W = Math.max(280, host.clientWidth), H = cfg.height || 240;
  const m = { l: 64, r: 12, t: 10, b: 26 };
  const n = cfg.labels.length;
  const maxV = niceMax(Math.max(1, ...cfg.values.filter(v => v != null), ...cfg.targets));
  const band = (W - m.l - m.r) / n;
  const X = i => m.l + i * band;
  const Y = v => H - m.b - v / maxV * (H - m.t - m.b);
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': cfg.aria || '' }, host);
  for (let k = 0; k <= 4; k++) {
    const v = maxV * k / 4;
    el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: 'var(--line)', 'stroke-width': 1 }, svg);
    el('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = rpS(v).replace('Rp', '');
  }
  const bw = Math.max(3, Math.min(22, band * 0.62));
  const tip = document.createElement('div'); tip.className = 'tip'; host.appendChild(tip);
  cfg.labels.forEach((lb, i) => {
    const cx = X(i) + band / 2, v = cfg.values[i], t = cfg.targets[i];
    if (v != null && v > 0) {
      const y = Y(v), h = H - m.b - y, r = Math.min(4, bw / 2, h);
      el('path', { d: 'M' + (cx - bw / 2) + ' ' + (H - m.b) + 'V' + (y + r) + 'Q' + (cx - bw / 2) + ' ' + y + ' ' + (cx - bw / 2 + r) + ' ' + y + 'H' + (cx + bw / 2 - r) + 'Q' + (cx + bw / 2) + ' ' + y + ' ' + (cx + bw / 2) + ' ' + (y + r) + 'V' + (H - m.b) + 'Z', fill: cfg.color || 'var(--series-1)' }, svg);
    }
    if (t > 0) el('line', { x1: cx - bw / 2 - 2, x2: cx + bw / 2 + 2, y1: Y(t), y2: Y(t), stroke: 'var(--target)', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: v == null ? .45 : 1 }, svg);
    const every = Math.max(1, Math.ceil(n / 12));
    if (i % every === 0 || i === n - 1) el('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, svg).textContent = cfg.xFmt ? cfg.xFmt(lb) : lb;
    const hit = el('rect', { x: X(i), y: m.t, width: band, height: H - m.t - m.b, fill: 'transparent' }, svg);
    hit.addEventListener('mousemove', () => {
      const b = svg.getBoundingClientRect();
      const rows = [{ name: 'Aktual', color: cfg.color || 'var(--series-1)', value: v == null ? 'belum ada' : rpS(v) }, { name: 'Target', color: 'var(--target)', value: rpS(t) }];
      if (v != null && t > 0) rows.push({ name: 'Capai', value: pct(v / t) });
      tip.innerHTML = tipHtml(cfg.tipTitle ? cfg.tipTitle(lb) : lb, rows);
      placeTip(tip, host, cx * b.width / W, 8);
    });
    hit.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
  });
}

 
function comboChart(host, cfg){
  if (!host) return;
  host.innerHTML = '';
  const W = Math.max(320, host.clientWidth), H = cfg.height || 260, n = cfg.labels.length;
  const m = { l: 58, r: 52, t: 14, b: cfg.twoLine ? 42 : 26 };
  if (!n) return;
  const maxB = niceMax(Math.max(1, ...cfg.bars));
  const lv = cfg.line.filter(v => v != null && isFinite(v));
  const maxL = niceMax(Math.max(0.01, ...lv.map(v => v * 1.18), ...(cfg.refs || []).map(r => r.v * 1.15)));
  const band = (W - m.l - m.r) / n, X = i => m.l + i * band;
  const Yb = v => H - m.b - v / maxB * (H - m.t - m.b), Yl = v => H - m.b - v / maxL * (H - m.t - m.b);
  const pf = cfg.pf || pct;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': cfg.aria || '' }, host);
  for (let k = 0; k <= 4; k++) {
    const y = H - m.b - k / 4 * (H - m.t - m.b);
    el('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1 }, svg);
    el('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end' }, svg).textContent = rpS(maxB * k / 4).replace('Rp', '');
    el('text', { x: W - m.r + 8, y: y + 4, 'text-anchor': 'start' }, svg).textContent = pf(maxL * k / 4).replace(',00%', '%');
  }
  (cfg.refs || []).forEach(r => el('line', { x1: m.l, x2: W - m.r, y1: Yl(r.v), y2: Yl(r.v), stroke: r.color, 'stroke-width': 1.4, 'stroke-dasharray': '6 4', opacity: .9 }, svg));
  const bw = Math.max(4, Math.min(46, band * 0.56));
  cfg.bars.forEach((v, i) => {
    if (!(v > 0)) return;
    const cx = X(i) + band / 2, y = Yb(v), h = H - m.b - y, r = Math.min(4, bw / 2, h);
    el('path', { d: 'M' + (cx - bw / 2) + ' ' + (H - m.b) + 'V' + (y + r) + 'Q' + (cx - bw / 2) + ' ' + y + ' ' + (cx - bw / 2 + r) + ' ' + y + 'H' + (cx + bw / 2 - r) + 'Q' + (cx + bw / 2) + ' ' + y + ' ' + (cx + bw / 2) + ' ' + (y + r) + 'V' + (H - m.b) + 'Z', fill: cfg.barColor || 'var(--series-1)', opacity: .55 }, svg);
  });
  let d = '';
  cfg.line.forEach((v, i) => { if (v == null || !isFinite(v)) { d += ''; return; } d += (d && cfg.line[i - 1] != null ? 'L' : 'M') + (X(i) + band / 2).toFixed(1) + ' ' + Yl(v).toFixed(1); });
  if (d) el('path', { d, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
  cfg.line.forEach((v, i) => {
    if (v == null || !isFinite(v)) return;
    const cx = X(i) + band / 2;
    el('circle', { cx, cy: Yl(v), r: 5, fill: (cfg.dotColors || [])[i] || 'var(--ink)', stroke: 'var(--panel)', 'stroke-width': 2 }, svg);
    if (n <= 16) el('text', { x: cx, y: Yl(v) - 10, 'text-anchor': 'middle', style: 'font-weight:700;fill:var(--ink);paint-order:stroke;stroke:var(--panel);stroke-width:3px;stroke-linejoin:round' }, svg).textContent = pf(v);
  });
  const every = Math.max(1, Math.ceil(n / (cfg.twoLine ? 16 : 12)));
  cfg.labels.forEach((lb, i) => {
    if (i % every && i !== n - 1) return;
    const t = cfg.xFmt ? cfg.xFmt(lb) : String(lb), cx = X(i) + band / 2;
    if (cfg.twoLine) {
      const w = t.split(' '), a = w.length > 1 ? w[0] : t, b = w.length > 1 ? w.slice(1).join(' ') : '';
      const tx = el('text', { x: cx, y: H - m.b + 16, 'text-anchor': 'middle' }, svg);
      el('tspan', { x: cx, dy: 0 }, tx).textContent = a;
      if (b) el('tspan', { x: cx, dy: 13 }, tx).textContent = b;
    } else el('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, svg).textContent = t;
  });
  const tip = document.createElement('div'); tip.className = 'tip'; host.appendChild(tip);
  cfg.labels.forEach((lb, i) => {
    const hit = el('rect', { x: X(i), y: m.t, width: band, height: H - m.t - m.b, fill: 'transparent' }, svg);
    hit.addEventListener('mousemove', () => { const b = svg.getBoundingClientRect(); tip.innerHTML = tipHtml(cfg.tipTitle ? cfg.tipTitle(i) : lb, cfg.tipRows ? cfg.tipRows(i) : []); placeTip(tip, host, (X(i) + band / 2) * b.width / W, 8); });
    hit.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
  });
}


 
const PAGES = [
  { id: 'ringkasan',    group: 'Utama',  title: 'Ringkasan',       icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z', render: pageRingkasan },
  { id: 'penjualan',    group: 'Utama',  title: 'Penjualan',       icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2', render: pagePenjualan },
  { id: 'sales-type', group: 'Utama', title: 'Sales Type', icon: 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4', render: pageSalesType },
  { id: 'toko',         group: 'Utama',  title: 'Toko',            icon: 'M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6', render: pageToko },
  { id: 'target',       group: 'Utama',  title: 'Target',          icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', render: pageTarget },
  { id: 'brand',        group: 'Utama',  title: 'Brand',           icon: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01', render: pageBrand },
  { id: 'brand-toko',   group: 'Utama',  title: 'Brand per Toko',  icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7', render: pageBrandToko },
  { id: 'produk',       group: 'Utama',  title: 'Produk',          icon: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8', render: pageProduk },
  { id: 'tahunan',      group: 'Utama',  title: 'Perbandingan Tahun', icon: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', render: pageTahunan },
  { id: 'pelanggan',    group: 'Lainnya', title: 'Pelanggan',      icon: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8', tag: CONFIG.mode === 'moka' ? '' : 'Segera', render: () => (CONFIG.mode === 'moka' ? pagePelangganMoka() : pageStruktur('pelanggan')) },
  { id: 'kas-piutang',  group: 'Lainnya', title: 'Kas & Piutang',  icon: 'M3 7h18v13H3zM3 7l2-4h14l2 4M16 13.5h.01', tag: 'Drive', render: () => pageStruktur('kas') },
  { id: 'stok',         group: 'Lainnya', title: 'Stok',           icon: 'M4 7h16M4 12h16M4 17h10', tag: CONFIG.mode === 'moka' ? '' : 'Drive', render: () => (CONFIG.mode === 'moka' ? pageStokMoka() : pageStruktur('stok')) },
  { id: 'performa-stok', group: 'Lainnya', title: 'Performa Stok', icon: 'M3 20h18M6 16v-5M11 16V8M16 16v-3M20 4l-5 5-4-3-5 5', tag: CONFIG.mode === 'moka' ? '' : 'Drive', render: pagePerfStok },
  { id: 'total-stock',  group: 'Lainnya', title: 'Total Stock',    icon: 'M3 7l9-4 9 4-9 4-9-4zM3 12l9 4 9-4M3 17l9 4 9-4', tag: CONFIG.mode === 'moka' ? '' : 'Drive', render: pageTotalStock },
  { id: 'lost-sales',   group: 'Lainnya', title: 'Lost Sales',     icon: 'M3 3v18h18M7 9l4 4 3-3 5 5', tag: CONFIG.mode === 'moka' ? '' : 'Drive', render: () => (CONFIG.mode === 'moka' ? pageLostSale() : pageStruktur('lost')) },
  { id: 'sinkronisasi', group: 'Sistem',  title: 'Sinkronisasi',   icon: 'M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8M21 4v5h-5M3 20v-5h5', render: pageSync },
  { id: 'pengaturan',   group: 'Sistem',  title: 'Pengaturan',     icon: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4', render: pagePengaturan },
  { id: 'ringkas-scm', group: 'SCM', title: 'Ringkasan Supply Chain', icon: 'M4 4h7v7H4z', render: pageRingkasScm },
  { id: 'ringkas-commercial', group: 'Commercial', title: 'Ringkasan Commercial', icon: 'M4 4h7v7H4z', render: pageRingkasCommercial },
];

function card(title, sub, code, body, extra){ return '<section class="card ' + (extra || '') + '"><div class="card-h"><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (code ? '<span class="code" title="Nomor di Daftar Informasi Dashboard Direktur">' + code + '</span>' : '') + '</div>' + body + '</section>'; }
function kpi(label, code, value, lines, cls){ return '<section class="card kpi ' + (cls || '') + '"><div class="kpi-l"><span>' + label + '</span>' + (code ? '<span class="code">' + code + '</span>' : '') + '</div><div class="kpi-v">' + value + '</div>' + lines.map(l => '<div class="kpi-s">' + l + '</div>').join('') + '</section>'; }
const after = [];   

function storeName(id){ const s = storeOf(id); return s ? s.name.replace('TIGALAPANKAOS', 'TK') : id; }

 
function pageRingkasan(){
  if (CONFIG.mode === 'moka') ensureToday();   
  const P = ringP(), f = filt();
  const mtd = sumSales(P.mtd, f), lm = sumSales(P.lm, f), lyM = sumSales(P.lyMtd, f);
  const ytd = sumSales(P.ytd, f), lyY = sumSales(P.lyYtd, f);
  const tM = sumTarget(P.mtd, f), tY = sumTarget(P.ytd, f), tMonth = sumTarget(P.month, f);
  const lfl = lflStores(P.lyMtd.from);
  const mtdL = sumSales(P.mtd, Object.assign({}, f, { stores: lfl })), lyML = sumSales(P.lyMtd, Object.assign({}, f, { stores: lfl }));
  const yest = sumSales(P.day, f);
  const avg4 = [1, 2, 3, 4].map(k => sumSales({ from: addDays(YDAY(), -7 * k), to: addDays(YDAY(), -7 * k) }, f).net).reduce((a, b) => a + b, 0) / 4;
  const avg30 = sumSales(P.last30, f).net / 30;
  const need = P.remDays > 0 && tMonth > 0 ? Math.max(0, tMonth - mtd.net) / P.remDays : null;
  const txM = sumTx(P.mtd, f), txLM = sumTx(P.lm, f);
  const brandAll = state.brand === 'all';
  const aov = brandAll && txM.nota ? txM.net / txM.nota : null, aovLM = brandAll && txLM.nota ? txLM.net / txLM.nota : null;
  const failed = DB.sync.filter(s => s.status !== 'berhasil' && (state.store === 'all' || s.store === state.store));

  
  const byStore = groupSales(P.mtd, f, x => x.store), tByStore = groupTarget(P.mtd, f, x => x.store), lyByStore = groupSales(P.lyMtd, f, x => x.store);
  const rows = storesForBrand(state.brand).filter(s => state.store === 'all' || s.id === state.store).map(s => {
    const a = byStore.get(s.id) || { net: 0 }, t = tByStore.get(s.id) || 0, ly = lyByStore.get(s.id);
    return { id: s.id, net: a.net, t, p: t ? a.net / t : null, lfl: lfl.has(s.id) && ly ? growth(a.net, ly.net) : null };
  });
  const hasT = rows.some(r => r.t > 0);
  const rankKey = r => hasT ? (r.p == null ? -1 : r.p) : (r.lfl == null ? -1e9 : r.lfl);
  const sorted = rows.filter(r => hasT || r.lfl != null).sort((a, b) => rankKey(b) - rankKey(a));
  const below = rows.filter(r => status(r.p) === 'bad');
  const negLfl = rows.filter(r => r.lfl != null && r.lfl < 0).sort((a, b) => a.lfl - b.lfl);

  
  const ins = [];
  const pM = tM ? mtd.net / tM : null;
  if (tM > 0) ins.push({ s: status(pM), t: 'Penjualan bersih MTD <b>' + rpS(mtd.net) + '</b>, ' + pct(pM) + ' dari target ' + rpS(tM) + '. ' + (need != null ? 'Untuk mencapai target bulan ini dibutuhkan <b>' + rpS(need) + '/hari</b> selama ' + P.remDays + ' hari tersisa, ' + (avg30 ? (need > avg30 ? nf0.format((need / avg30 - 1) * 100) + '% di atas' : nf0.format((1 - need / avg30) * 100) + '% di bawah') + ' rata-rata 30 hari terakhir.' : '') : 'Bulan ini sudah berakhir.') });
  else ins.push({ s: 'none', t: 'Penjualan bersih MTD <b>' + rpS(mtd.net) + '</b>, ' + dlt(growth(mtd.net, lyM.net)) + ' vs periode sama tahun lalu dan ' + dlt(growth(mtd.net, lm.net)) + ' vs bulan lalu. Target bulan ini belum diisi di sheet Target, jadi pencapaian dan sisa kebutuhan per hari belum bisa dihitung.' });
  if (state.store === 'all') {
    if (!hasT) {   }
    else if (below.length) ins.push({ s: 'bad', t: '<b>' + below.length + ' toko</b> di bawah ' + CONFIG.thresholds.yellow + '% target: ' + below.sort((a, b) => a.p - b.p).map(r => esc(storeName(r.id)) + ' (' + pct(r.p) + ')').join(', ') + '.' });
    else ins.push({ s: 'good', t: 'Tidak ada toko di bawah ' + CONFIG.thresholds.yellow + '% target.' });
    if (negLfl.length) ins.push({ s: 'warn', t: 'Pertumbuhan LFL negatif vs tahun lalu di ' + negLfl.length + ' toko; terdalam ' + esc(storeName(negLfl[0].id)) + ' (' + pct(negLfl[0].lfl) + ').' });
  }
  const td = todaySum();
  if (td) ins.push({ s: 'none', t: 'Penjualan hari ini s.d. ' + esc(td.time) + ' WITA <b>' + rpS(td.net) + '</b>' + (td.nota || state.store === 'all' ? ' (' + [td.nota ? num(td.nota) + ' nota' : '', state.store === 'all' ? td.stores + ' toko sudah bertransaksi' : ''].filter(Boolean).join(', ') + ')' : '') + (P.live ? ', sudah termasuk dalam MTD & YTD' : '') + '; angka berjalan, diperbarui tiap 5 menit.' });
  ins.push({ s: avg4 && yest.net >= avg4 ? 'good' : 'warn', t: 'Penjualan kemarin (' + HARI[dow(YDAY())] + ', ' + fmtDateShort(YDAY()) + ') ' + rpS(yest.net) + ', ' + dlt(growth(yest.net, avg4)) + ' dibanding rata-rata hari ' + HARI[dow(YDAY())] + ' 4 minggu terakhir.' });
  if (failed.length) ins.push({ s: 'bad', t: 'Data ' + failed.map(x => esc(storeName(x.store))).join(', ') + ' untuk ' + fmtDateShort(ASOF) + ' belum masuk (sinkron gagal). Angka kemarin dan MTD toko tersebut belum lengkap. <a href="#sinkronisasi">Lihat sinkronisasi</a>' });

  const sevColor = s => s === 'good' ? 'var(--good)' : s === 'warn' ? 'var(--warn)' : s === 'bad' ? 'var(--bad)' : 'var(--line)';
  let html = card('Yang perlu diketahui hari ini', 'Dihasilkan otomatis dari angka di halaman ini', '', '<ul>' + ins.map(i => '<li><span class="sev" style="background:' + sevColor(i.s) + '"></span><span>' + i.t + '</span></li>').join('') + '</ul>', 'insight');

  const pY = tY ? ytd.net / tY : null;
  html += '<div class="grid g-kpi">';
  html += kpi('Penjualan bersih MTD', '1.1 · 1.3', rpS(mtd.net), [
    tM ? 'Target ' + rpS(tM) + ' ' + pill(pM) : '<span class="pill neutral">Target belum diisi</span>',
    progress(pM),
    dlt(growth(mtd.net, lm.net), 'vs bulan lalu') + dlt(growth(mtd.net, lyM.net), 'vs tahun lalu') + dlt(growth(mtdL.net, lyML.net), 'LFL'),
    P.live ? '<span class="muted">Termasuk hari ini s.d. ' + esc(TODAYD.time) + ' WITA (belum final)</span>' : todayLine(mtd.net)
  ], 'hero');
  html += kpi('Penjualan bersih YTD', '1.2 · 1.3', rpS(ytd.net), [tY ? 'Target ' + rpS(tY) : 'Target belum diisi', tY ? pill(pY) : '', dlt(growth(ytd.net, lyY.net), 'vs tahun lalu'), P.live ? '<span class="muted">Termasuk hari ini s.d. ' + esc(TODAYD.time) + ' WITA</span>' : '']);
  html += todayCard(need);
  html += kpi('Penjualan kemarin', '1.6', rpS(yest.net), [fmtDate(YDAY()) + ' · ' + HARI[dow(YDAY())], dlt(growth(yest.net, avg4), 'vs rata-rata 4 ' + HARI[dow(YDAY())])]);
  html += kpi('Sisa kebutuhan per hari', '1.5', need == null ? '—' : rpS(need), [tMonth > 0 ? P.remDays + ' hari tersisa bulan ini' + (P.live ? ' (termasuk hari ini)' : '') : 'Target bulan ini belum diisi', 'Rata-rata 30 hari: ' + rpS(avg30), need != null && avg30 ? (need > avg30 * 1.1 ? '<span class="pill bad">' + ICON.bad + 'Jauh di atas laju sekarang</span>' : need > avg30 ? '<span class="pill warn">' + ICON.warn + 'Sedikit di atas laju sekarang</span>' : '<span class="pill good">' + ICON.good + 'Terkejar dengan laju sekarang</span>') : '']);
  html += kpi('Nota dan rata-rata per nota MTD', '1.9 · 1.10', brandAll ? num(txM.nota) + ' <span class="muted" style="font-size:15px;font-weight:600">nota · AOV ' + rpS(aov) + '</span>' : '—', brandAll ? [dlt(growth(txM.nota, txLM.nota), 'nota vs bulan lalu'), dlt(growth(aov, aovLM), 'AOV vs bulan lalu')] : ['Nota tidak dipecah per brand: satu nota bisa berisi beberapa brand. Pilih semua brand.']);
  html += kpi('Pcs terjual MTD', '1.11', num(mtd.pcs), [dlt(growth(mtd.pcs, lm.pcs), 'vs bulan lalu'), 'Tanpa plastik dan item non-produk']);
  html += kpi('Laba kotor MTD', '', rpS(mtd.gp), ['Margin ' + pct(mtd.net ? mtd.gp / mtd.net : null) + ' · diskon ' + pct(mtd.gross ? mtd.disc / mtd.gross : null) + ' dari penjualan kotor']);
  html += '</div>';

  
  const days = []; for (let d = P.month.from; d <= P.month.to; d = addDays(d, 1)) days.push(d);
  const lmFrom = P.lm.from;
  const actByDay = groupSales(P.mtd, f, x => x.d), tByDay = groupTarget(P.month, f, x => x.d);
  const lmByDay = groupSales({ from: lmFrom, to: monthEnd(lmFrom) }, f, x => x.d);
  let ca = 0, ct = 0, cl = 0; const A = [], T = [], L = [];
  days.forEach((d, i) => {
    ct += tByDay.get(d) || 0; T.push(ct);
    if (d <= P.mtd.to) { ca += (actByDay.get(d) || { net: 0 }).net; A.push(ca); } else A.push(null);
    const ld = lmFrom.slice(0, 8) + String(i + 1).padStart(2, '0');
    if (ld <= monthEnd(lmFrom)) { cl += (lmByDay.get(ld) || { net: 0 }).net; L.push(cl); } else L.push(null);
  });
  const hasTarget = ct > 0;
  const legend = '<div class="legend"><span><i style="background:var(--accent)"></i>Aktual ' + BULAN[+ASOF_END.slice(5, 7) - 1] + '</span>' + (hasTarget ? '<span><i class="dash"></i>Target</span>' : '') + '<span><i style="background:var(--lm)"></i>Bulan lalu</span></div>';
  html += '<div class="grid g-2-1">';
  html += card('Penjualan bersih kumulatif ' + BULAN_PANJANG[+ASOF_END.slice(5, 7) - 1], (hasTarget ? 'Garis target mengikuti pola musiman, bukan dibagi rata per hari' : 'Target bulan ini belum diisi'), '1.1', legend + '<div class="chart" id="ch-cum"></div>');
  after.push(() => lineChart(document.getElementById('ch-cum'), { labels: days, height: 270, aria: 'Penjualan kumulatif bulan ini dibanding target dan bulan lalu', xFmt: d => +d.slice(8), tipTitle: d => fmtDate(d), series: [
    { name: 'Bulan lalu', values: L, color: 'var(--lm)', width: 2 },
    hasTarget ? { name: 'Target', values: T, color: 'var(--target)', dash: true, width: 1.6 } : null,
    { name: 'Aktual', values: A, color: 'var(--accent)', width: 2.4, area: true, endpoint: true }
  ].filter(Boolean) }));

  
  const byBrand = groupSales(P.mtd, Object.assign({}, f, { brand: 'all' }), x => x.brand), tByBrand = groupTarget(P.mtd, Object.assign({}, f, { brand: 'all' }), x => x.brand);
  const tot = [...byBrand.values()].reduce((a, b) => a + b.net, 0);
  const bars = MASTER.brands.filter(b => byBrand.has(b.id)).map(b => {
    const a = byBrand.get(b.id), t = tByBrand.get(b.id) || 0, sh = tot ? a.net / tot : 0;
    const dim = state.brand !== 'all' && state.brand !== b.id;
    return '<div class="hb-row" style="opacity:' + (dim ? .45 : 1) + '"><div class="lbl"><span class="sw-b" style="background:' + b.color + '"></span>' + b.name + '</div><div class="val">' + rpS(a.net) + ' · ' + pct(sh) + '</div><div class="track"><i style="width:' + (sh * 100).toFixed(1) + '%;background:' + b.color + '"></i></div>' + (t ? '<div class="kpi-s" style="grid-column:1/-1">' + pill(a.net / t) + '</div>' : '') + '</div>';
  }).join('');
  html += card('Kontribusi brand MTD', 'Porsi penjualan bersih dan pencapaian target', '1.1', '<div class="hbars">' + (bars || '<div class="empty">Belum ada data.</div>') + '</div>');
  html += '</div>';

  
  const rowHtml = r => '<tr><td><button type="button" class="link" data-store="' + esc(r.id) + '">' + esc(storeName(r.id)) + '</button></td><td class="r">' + rpS(r.net) + '</td><td class="r"><div class="mini">' + pct(r.p) + progress(r.p) + '</div></td><td class="r">' + dlt(r.lfl) + '</td></tr>';
  const head = '<thead><tr><th>Toko</th><th class="r">Bersih MTD</th><th class="r">Capai target</th><th class="r">LFL vs LY</th></tr></thead>';
  html += '<div class="grid g-1-1">';
  html += card('Toko perlu perhatian', hasT ? 'Pencapaian MTD terendah' : 'Pertumbuhan LFL MTD terendah vs tahun lalu (target belum diisi)', '1.3', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + sorted.slice().reverse().slice(0, 5).map(rowHtml).join('') + '</tbody></table></div>');
  html += card('Toko terbaik', hasT ? 'Pencapaian MTD tertinggi' : 'Pertumbuhan LFL MTD tertinggi vs tahun lalu (target belum diisi)', '1.3', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + sorted.slice(0, 5).map(rowHtml).join('') + '</tbody></table></div>');
  html += '</div>';
  return html;
}

 
function pagePenjualan(){
  const P = periods(), f = filt(), R = periodRange(state.period), C = compareRange(state.period);
  const LY = lyRange(state.period);
  let html = cardPeriodSummary(f) + cardThreeYears(f);
  if (state.period === 'custom') {
    const nD = rangeDays(R), daily = nD <= 92;
    const labels = []; if (daily) { for (let d = R.from; d <= R.to; d = addDays(d, 1)) labels.push(d); } else { for (let m = R.from.slice(0, 7); m <= R.to.slice(0, 7); m = addDays(monthEnd(m + '-01'), 1).slice(0, 7)) labels.push(m); }
    const key = daily ? (x => x.d) : (x => x.d.slice(0, 7));
    const act = groupSales(R, f, key), tg = groupTarget(R, f, key), multiM = R.from.slice(0, 7) !== R.to.slice(0, 7);
    html += card('Penjualan bersih ' + (daily ? 'harian' : 'bulanan') + ', ' + periodLabel('custom'), 'Batang = aktual · garis pendek = target ' + (daily ? 'harian' : 'bulanan'), '1.1 · 1.6',
      '<div class="legend"><span><i class="box" style="background:var(--series-1)"></i>Aktual</span><span><i style="background:var(--target)"></i>Target</span></div><div class="chart" id="ch-daily"></div>');
    after.push(() => barChart(document.getElementById('ch-daily'), { labels, height: 240, aria: 'Penjualan bersih ' + periodLabel('custom'), values: labels.map(k => (act.get(k) || { net: 0 }).net), targets: labels.map(k => tg.get(k) || 0),
      xFmt: daily ? (d => (multiM && +d.slice(8) === 1 ? BULAN[+d.slice(5, 7) - 1] : +d.slice(8))) : (m => BULAN[+m.slice(5, 7) - 1] + (m.slice(5) === '01' || m === labels[0] ? ' ' + m.slice(2, 4) : '')),
      tipTitle: daily ? (d => HARI[dow(d)] + ', ' + fmtDate(d)) : (m => BULAN_PANJANG[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4)) }));
  } else {
    const days = []; for (let d = P.month.from; d <= P.month.to; d = addDays(d, 1)) days.push(d);
    const act = groupSales(P.mtd, f, x => x.d), tg = groupTarget(P.month, f, x => x.d);
    html += card('Penjualan bersih harian, ' + BULAN_PANJANG[+ASOF_END.slice(5, 7) - 1] + ' ' + ASOF_END.slice(0, 4), 'Batang = aktual · garis pendek = target harian. Pilih "Pilih tanggal" di atas untuk melihat rentang tanggal lain', '1.1 · 1.6',
      '<div class="legend"><span><i class="box" style="background:var(--series-1)"></i>Aktual</span><span><i style="background:var(--target)"></i>Target harian</span></div><div class="chart" id="ch-daily"></div>');
    after.push(() => barChart(document.getElementById('ch-daily'), { labels: days, height: 240, aria: 'Penjualan bersih harian bulan ini dan target harian', values: days.map(d => d <= ASOF_END ? (act.get(d) || { net: 0 }).net : null), targets: days.map(d => tg.get(d) || 0), xFmt: d => +d.slice(8), tipTitle: d => HARI[dow(d)] + ', ' + fmtDate(d) }));
  }

  
  const W3 = { kemarin: ['day', 'day7', 'dayLY'], mtd: ['mtd', 'lm', 'lyMtd'], ytd: ['ytd', 'lyYtd', 'lyYtd'], custom: ['custom', 'customP', 'customLY'] }[state.period];
  const moka = CONFIG.mode === 'moka';
  const cur = moka ? catAgg(W3[0], f) : groupSales(R, f, x => x.brand + '|' + x.cat);
  const cmp = moka ? catAgg(W3[1], f) : groupSales(C, f, x => x.brand + '|' + x.cat);
  const ly = moka ? catAgg(W3[2], f) : groupSales(LY, f, x => x.brand + '|' + x.cat);
  const tot = [...cur.values()].reduce((a, b) => a + b.net, 0);
  const catRows = [...cur.entries()].sort((a, b) => b[1].net - a[1].net).map(([k, v]) => {
    const [b, c] = k.split('|'); const br = brandOf(b) || { name: b, color: 'var(--lm)' };
    return '<tr><td><span class="sw-b" style="background:' + br.color + ';margin-right:8px;display:inline-block;vertical-align:-1px"></span>' + esc(br.name) + '</td><td class="name">' + esc(c) + '</td><td class="r">' + rpS(v.net) + '</td><td class="r">' + dlt(growth(v.net, (cmp.get(k) || {}).net)) + '</td><td class="r">' + dlt(growth(v.net, (ly.get(k) || {}).net)) + '</td><td class="r">' + num(v.pcs) + '</td><td class="r">' + pct(tot ? v.net / tot : null) + '</td></tr>';
  }).join('');
  const cmpHead = state.period === 'custom' ? 'vs periode sebelumnya' : state.period === 'kemarin' ? 'vs ' + HARI[dow(YDAY())] + ' lalu' : state.period === 'ytd' ? 'vs LY' : 'vs LM';
  html += card('Penjualan per kategori produk · ' + periodLabel(state.period), (CONFIG.mode === 'moka' ? 'Brand mengikuti pemetaan kategori di sheet Kategori' : 'Brand dibaca per SKU dari master SKU'), '1.7 · 1.11', rangeWait() || ('<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th><th>Kategori</th><th class="r">Bersih</th><th class="r">' + cmpHead + '</th><th class="r">vs tahun lalu</th><th class="r">Pcs</th><th class="r">Porsi</th></tr></thead><tbody>' + (catRows || '<tr><td colspan="7" class="empty">Belum ada data untuk periode ini.</td></tr>') + '</tbody></table></div>'));
 
 
  html += '<div class="grid">';
  const storeList = storesForBrand(state.brand).filter(s => state.store === 'all' || s.id === state.store);
  if (CONFIG.mode === 'moka') {
    const rowsM = storeList.map(s => { const ff = { store: s.id, brand: 'all' }; const a = sumTx(R, ff), c = sumTx(C, ff); return '<tr><td class="name">' + esc(storeName(s.id)) + '</td><td class="r">' + num(a.nota) + '</td><td class="r">' + (a.nota ? rpS(a.net / a.nota) : '—') + '</td><td class="r">' + dlt(growth(a.nota, c.nota)) + '</td></tr>'; }).join('');
  html += card('Nota dan AOV per toko · ' + periodLabel(state.period), 'Jumlah nota dan rata-rata nilai per nota · rincian program per toko ada di menu Sales Type', '1.9 · 1.10', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Nota</th><th class="r">AOV</th><th class="r">Nota ' + cmpHead + '</th></tr></thead><tbody>' + rowsM + '</tbody></table></div>');
  } else {
  const txRows = storeList.map(s => {
    const ff = { store: s.id, brand: 'all' };
    const r = sumTx(R, ff, 'retail'), b = sumTx(R, ff, 'b2b');
    return '<tr><td class="name">' + esc(storeName(s.id)) + '</td><td class="r">' + num(r.nota) + '</td><td class="r">' + (r.nota ? rpS(r.net / r.nota) : '—') + '</td><td class="r">' + num(b.nota) + '</td><td class="r">' + (b.nota ? rpS(b.net / b.nota) : '—') + '</td></tr>';
  }).join('');
  html += card('Nota dan AOV per toko · ' + periodLabel(state.period), 'Retail dibanding B2B / member', '1.9 · 1.10', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Nota retail</th><th class="r">AOV retail</th><th class="r">Nota B2B</th><th class="r">AOV B2B</th></tr></thead><tbody>' + txRows + '</tbody></table></div>');
  }
  html += '</div>';

  
  const dc = groupSales(R, Object.assign({}, f), x => x.brand), dp = groupSales(C, f, x => x.brand);
  const dRows = MASTER.brands.filter(b => dc.has(b.id)).map(b => { const a = dc.get(b.id), p = dp.get(b.id); const r1 = a.gross ? a.disc / a.gross : null, r0 = p && p.gross ? p.disc / p.gross : null; return '<tr><td><span class="sw-b" style="background:' + b.color + ';margin-right:8px;display:inline-block;vertical-align:-1px"></span>' + b.name + '</td><td class="r">' + rpS(a.disc) + '</td><td class="r">' + pct(r1) + '</td><td class="r">' + (r1 != null && r0 != null ? (r1 >= r0 ? '+' : '−') + nf1.format(Math.abs(r1 - r0) * 100) + ' poin' : '—') + '</td><td class="r">' + rpS(-a.refund) + '</td><td class="r">' + pct(a.gross ? a.refund / a.gross : null) + '</td></tr>'; }).join('');
  html += card('Diskon dan refund · ' + periodLabel(state.period), 'Persentase terhadap penjualan kotor. Refund dicatat di tanggal refund, mengikuti Moka', '6.3', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th><th class="r">Diskon</th><th class="r">% kotor</th><th class="r">' + cmpHead + '</th><th class="r">Refund</th><th class="r">% kotor</th></tr></thead><tbody>' + dRows + '</tbody></table></div>');
  return html;
}

 
function pageToko(){
  const P = periods(), f = filt({ store: 'all' }), R = periodRange(state.period), C = compareRange(state.period);
  const LY = lyRange(state.period);
  const lfl = lflStores(LY.from);
  const cur = groupSales(R, f, x => x.store), cmp = groupSales(C, f, x => x.store), ly = groupSales(LY, f, x => x.store), tg = groupTarget(R, f, x => x.store);
  const yest = groupSales(P.day, f, x => x.store);
  const avg4 = new Map(); [1, 2, 3, 4].forEach(k => { const d = addDays(YDAY(), -7 * k); groupSales({ from: d, to: d }, f, x => x.store).forEach((v, id) => avg4.set(id, (avg4.get(id) || 0) + v.net / 4)); });
  const failed = new Set(DB.sync.filter(s => s.status !== 'berhasil').map(s => s.store));
  let rows = storesForBrand(state.brand).map(s => {
    const a = cur.get(s.id) || { net: 0, pcs: 0, gp: 0 }, t = tg.get(s.id) || 0, tx = sumTx(R, { store: s.id, brand: 'all' });
    return { id: s.id, brand: s.brand, net: a.net, t, pctT: t ? a.net / t : null, vsC: growth(a.net, (cmp.get(s.id) || {}).net), lfl: lfl.has(s.id) ? growth(a.net, (ly.get(s.id) || {}).net) : null, isLfl: lfl.has(s.id), yest: failed.has(s.id) ? null : (yest.get(s.id) || { net: 0 }).net, vsAvg: failed.has(s.id) ? null : growth((yest.get(s.id) || { net: 0 }).net, avg4.get(s.id)), nota: state.brand === 'all' ? tx.nota : null, aov: state.brand === 'all' && tx.nota ? tx.net / tx.nota : null, pcs: a.pcs, failed: failed.has(s.id) };
  });
  const k = state.sortKey, dir = state.sortDir;
  rows.sort((a, b) => { const va = a[k], vb = b[k]; if (typeof va === 'string') return dir * va.localeCompare(vb); return dir * ((va == null ? -Infinity : va) - (vb == null ? -Infinity : vb)); });
  const counts = { good: 0, warn: 0, bad: 0 }; rows.forEach(r => { const s = status(r.pctT); if (counts[s] != null) counts[s]++; });
  const th = (key, label, right) => '<th class="' + (right ? 'r' : '') + '"><button type="button" data-sort="' + key + '" data-active="' + (k === key) + '" aria-label="Urutkan menurut ' + label + '">' + label + (k === key ? (dir < 0 ? ' ↓' : ' ↑') : '') + '</button></th>';
  const head = '<thead><tr><th>#</th>' + th('id', 'Toko') + th('brand', 'Brand') + th('net', 'Bersih ' + periodLabel(state.period), 1) + th('t', 'Target', 1) + th('pctT', 'Capai', 1) + th('vsC', compareLabel(state.period), 1) + th('lfl', 'LFL vs LY', 1) + th('yest', 'Kemarin', 1) + th('vsAvg', 'vs rata-rata 4 mgg', 1) + th('nota', 'Nota', 1) + th('aov', 'AOV', 1) + th('pcs', 'Pcs', 1) + '<th>Status</th></tr></thead>';
  const body = rows.map((r, i) => '<tr><td class="muted">' + (i + 1) + '</td><td><button type="button" class="link" data-store="' + esc(r.id) + '">' + esc(storeName(r.id)) + '</button>' + (storeOf(r.id).nonToko ? ' <span class="pill neutral">Non-toko</span>' : '') + (r.failed ? ' <span class="pill bad" title="Data kemarin belum masuk">' + ICON.bad + 'Sinkron gagal</span>' : '') + '</td><td>' + esc(r.brand) + '</td><td class="r">' + rpS(r.net) + '</td><td class="r">' + rpS(r.t) + '</td><td class="r"><div class="mini">' + pct(r.pctT) + progress(r.pctT) + '</div></td><td class="r">' + dlt(r.vsC) + '</td><td class="r">' + (r.isLfl ? dlt(r.lfl) : '<span class="muted" title="Belum buka penuh di periode tahun lalu">non-LFL</span>') + '</td><td class="r">' + (r.yest == null ? '<span class="muted">belum masuk</span>' : rpS(r.yest)) + '</td><td class="r">' + dlt(r.vsAvg) + '</td><td class="r">' + num(r.nota) + '</td><td class="r">' + (r.aov == null ? '—' : rpS(r.aov)) + '</td><td class="r">' + num(r.pcs) + '</td><td>' + pill(r.pctT) + '</td></tr>').join('');
  const anyT = rows.some(r => r.t > 0);
  let html = !anyT ? '<div class="btns" role="status"><span class="pill neutral">Target belum diisi di sheet Target: kolom target dan status masih kosong</span></div>' : '<div class="btns" role="status"><span class="pill good">' + ICON.good + counts.good + ' toko tercapai</span><span class="pill warn">' + ICON.warn + counts.warn + ' perlu perhatian</span><span class="pill bad">' + ICON.bad + counts.bad + ' kritis</span></div>';
  html += card('Peringkat toko · ' + periodLabel(state.period), 'Klik judul kolom untuk mengurutkan; klik nama toko untuk memfilter seluruh dashboard', '1.1 · 1.3 · 1.4 · 1.6 · 1.9 · 1.10', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + body + '</tbody></table></div>');

  
  const sb = groupSales(R, Object.assign({}, f, { brand: 'all' }), x => x.store + '|' + x.brand), tb = groupTarget(R, Object.assign({}, f, { brand: 'all' }), x => x.store + '|' + x.brand);
  const brands = activeBrands();
  const mrows = storesForBrand(state.brand).map(s => '<tr><td class="name">' + esc(storeName(s.id)) + '</td>' + brands.map(b => { const a = sb.get(s.id + '|' + b.id), t = tb.get(s.id + '|' + b.id); if (!s.mix[b.id]) return '<td class="r muted">tidak dijual</td>'; const p = t ? (a ? a.net : 0) / t : null; const st = status(p); return '<td class="r"><div class="cell-st ' + st + '">' + pct(p) + '</div></td>'; }).join('') + '</tr>').join('');
  if (DB.targets.some(t => t.brand !== '*')) html += card('Pencapaian toko × brand · ' + periodLabel(state.period), 'Warna: hijau ≥ ' + CONFIG.thresholds.green + '%, kuning ' + CONFIG.thresholds.yellow + '–' + (CONFIG.thresholds.green - 1) + '%, merah < ' + CONFIG.thresholds.yellow + '%', '1.1 · 1.3', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th>' + brands.map(b => '<th class="r">' + b.name + '</th>').join('') + '</tr></thead><tbody>' + mrows + '</tbody></table></div>');
  return html;
}

 
function pageBrand(){
  const P = periods(), f = filt({ brand: 'all' });
  const brands = activeBrands();
  
  const PER = [['kemarin', 'Kemarin', fmtDateShort(YDAY())], ['mtd', 'MTD', '1–' + +ASOF_END.slice(8) + ' ' + BULAN[+ASOF_END.slice(5, 7) - 1]], ['ytd', 'YTD', '1 Jan – ' + fmtDateShort(ASOF_END)]];
  const per = PER.map(([p]) => { const g = groupSales(periodRange(p), f, x => x.brand), c = groupSales(compareRange(p), f, x => x.brand), l = groupSales(lyRange(p), f, x => x.brand), t = groupTarget(periodRange(p), f, x => x.brand); return { g, c, l, t, tot: [...g.values()].reduce((a, b) => a + b.net, 0) }; });
  const cell = (k, id) => { const x = per[k], a = (x.g.get(id) || { net: 0 }).net, tg = x.t.get(id); return '<td class="r"><b>' + rpS(a) + '</b><span class="sub-v">' + dlt(growth(a, (x.c.get(id) || {}).net)) + ' · ' + pct(x.tot ? a / x.tot : null) + ' porsi' + (tg ? ' · ' + pct(a / tg) + ' target' : '') + '</span></td>'; };
  const totCell = k => { const x = per[k], tg = [...x.t.values()].reduce((a, b) => a + b, 0), cTot = [...x.c.values()].reduce((a, b) => a + b.net, 0); return '<td class="r"><b>' + rpS(x.tot) + '</b><span class="sub-v">' + dlt(growth(x.tot, cTot)) + (tg ? ' · ' + pct(x.tot / tg) + ' target' : '') + '</span></td>'; };
  let html = card('Brand · kemarin, MTD, YTD', 'Angka kecil: pertumbuhan (kemarin vs ' + HARI[dow(YDAY())] + ' minggu lalu, MTD vs bulan lalu, YTD vs tahun lalu) · porsi dari total · pencapaian target bila ada target per brand', '1.1 · 1.2',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th>' + PER.map(x => '<th class="r">' + x[1] + ' <span class="muted" style="font-weight:400">' + x[2] + '</span></th>').join('') + '</tr></thead><tbody>' +
    brands.map(b => '<tr><td class="name">' + swb(b) + ' ' + esc(b.name) + '</td>' + PER.map((_, k) => cell(k, b.id)).join('') + '</tr>').join('') +
    '<tr class="tot"><td>Total</td>' + PER.map((_, k) => totCell(k)).join('') + '</tr></tbody></table></div>');
  
  const R = periodRange(state.period), C = compareRange(state.period), LY = lyRange(state.period);
  const cur = groupSales(R, f, x => x.brand), cmp = groupSales(C, f, x => x.brand), ly = groupSales(LY, f, x => x.brand), tg = groupTarget(R, f, x => x.brand);
  const ly2 = groupSales({ from: shiftYear(R.from, -2), to: shiftYear(R.to, -2) }, f, x => x.brand);
  const tot = [...cur.values()].reduce((a, b) => a + b.net, 0);
  html += '<div class="sec-h"><h2>Per brand · ' + esc(periodLabel(state.period)) + '</h2><div class="kpi-s" style="display:block;margin:-4px 0 10px">' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + ' · ' + (state.store === 'all' ? 'semua toko' : esc(storeName(state.store))) + '</div></div><div class="grid g-3">';
  brands.forEach(b => {
    const a = cur.get(b.id);
    if (!a) { html += kpi(b.name, '', '—', [state.store === 'all' ? 'Belum ada penjualan di periode ini' : 'Tidak dijual di toko terpilih']); return; }
    const t = tg.get(b.id);
    html += '<section class="card kpi"><div class="kpi-l"><span style="display:inline-flex;gap:8px;align-items:center"><span class="sw-b" style="background:' + b.color + '"></span><b style="color:var(--ink)">' + b.name + '</b></span><span class="code">1.1 · 1.2</span></div>' +
      '<div class="kpi-v">' + rpS(a.net) + '</div><div class="kpi-s">' + esc(periodLabel(state.period)) + (t ? ' · ' + pill(a.net / t) + ' <span class="muted">target ' + rpS(t) + '</span>' : '') + '</div>' +
      '<div class="kpi-s">' + dlt(growth(a.net, (cmp.get(b.id) || {}).net), compareLabel(state.period)) + '</div>' +
      '<div class="kpi-s">' + (state.period === 'ytd' ? dlt(growth(a.net, (ly2.get(b.id) || {}).net), 'vs ' + (+ASOF.slice(0, 4) - 2)) : dlt(growth(a.net, (ly.get(b.id) || {}).net), 'vs tahun lalu')) + '</div>' +
      '<div class="kpi-s">Kontribusi ' + pct(tot ? a.net / tot : null) + ' · margin ' + pct(a.net ? a.gp / a.net : null) + ' · ' + num(a.pcs) + ' pcs</div>' +
      '<div class="kpi-s">Diskon ' + pct(a.gross ? a.disc / a.gross : null) + ' · refund ' + pct(a.gross ? a.refund / a.gross : null) + ' dari kotor</div></section>';
  });
  html += '</div>';
  
  const moka = CONFIG.mode === 'moka', w = WIN[state.period];
  if (moka && !rangeReady()) html += card('Kategori teratas per brand · ' + periodLabel(state.period), '', '1.7', rangeWait());
  else {
    const W3 = { kemarin: ['day', 'day7'], mtd: ['mtd', 'lm'], ytd: ['ytd', 'lyYtd'], custom: ['custom', 'customP'] }[state.period];
    const cc = moka ? catAgg(W3[0], f) : groupSales(R, f, x => x.brand + '|' + x.cat), cp = moka ? catAgg(W3[1], f) : groupSales(C, f, x => x.brand + '|' + x.cat);
    html += '<div class="grid g-3">' + brands.map(b => {
      const list = [...cc.entries()].filter(([k]) => k.split('|')[0] === b.id).map(([k, v]) => ({ c: k.split('|')[1], net: v.net, pcs: v.pcs, cn: (cp.get(k) || {}).net })).sort((x, y) => y.net - x.net);
      const bt = list.reduce((a, x) => a + x.net, 0), mx = Math.max(1, ...list.slice(0, 6).map(x => x.net));
      return card(b.name + ': kategori teratas', esc(periodLabel(state.period)) + ' · ' + compareLabel(state.period) + ' · klik kategori untuk melihat tokonya', '1.7', list.length ? '<div class="hbars">' + list.slice(0, 6).map(x => '<div class="hb-row hb-click' + (state.catDrill === x.c ? ' on' : '') + '" role="button" tabindex="0" data-catdrill="' + esc(x.c) + '" aria-pressed="' + (state.catDrill === x.c) + '"><span class="lbl">' + esc(x.c) + '</span><span class="val">' + rpS(x.net) + ' · ' + pct(bt ? x.net / bt : null) + ' ' + dlt(growth(x.net, x.cn)) + '</span><div class="track"><i style="width:' + (Math.max(0, x.net) / mx * 100).toFixed(1) + '%;background:' + b.color + '"></i></div></div>').join('') + '</div>' : '<div class="empty">Belum ada penjualan.</div>');
    }).join('') + '</div>';
    if (state.catDrill) html += catDrillCard(state.catDrill, W3, R, C);
  }
  const y = +ASOF_END.slice(0, 4), months = BULAN.map((_, i) => i);
  const monthly = (yr, b) => months.map(i => { const from = yr + '-' + String(i + 1).padStart(2, '0') + '-01'; if (from > ASOF_END && yr === y) return null; const to = monthEnd(from) > ASOF_END ? ASOF_END : monthEnd(from); return sumSales({ from, to }, Object.assign({}, f, { brand: b })).net; });
  html += '<div class="legend"><span><i style="background:var(--ink-2)"></i>' + y + '</span><span><i class="dash"></i>' + (y - 1) + '</span><span class="muted">Bulan berjalan terhitung s.d. ' + fmtDateShort(ASOF_END) + '</span></div>';
  html += '<div class="grid g-3">';
  activeBrands().forEach(b => { html += card(b.name + ': penjualan bersih per bulan', y + ' dibanding ' + (y - 1), '1.2', '<div class="chart" id="ch-b-' + b.id + '"></div>'); });
  html += '</div>';
  after.push(() => activeBrands().forEach(b => lineChart(document.getElementById('ch-b-' + b.id), { compact: true, height: 180, labels: months, aria: 'Penjualan bulanan ' + b.name, xFmt: i => BULAN[i], tipTitle: i => BULAN_PANJANG[i], series: [
    { name: String(y - 1), values: monthly(y - 1, b.id), color: 'var(--target)', dash: true, width: 1.5 },
    { name: String(y), values: monthly(y, b.id), color: b.color, width: 2.2, endpoint: true }
  ] })));
  html += '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>' + (CONFIG.mode === 'moka' ? 'Brand dibaca dari sheet Kategori (kategori Moka → brand). Kategori yang kolom brand-nya masih kosong masuk "Belum dipetakan". Satu toko bisa menjual beberapa brand.' : 'Brand ditentukan per SKU dari master SKU (bukan dari nama toko atau nama produk). Satu toko bisa menjual lebih dari satu brand, misalnya toko TIGALAPANKAOS yang juga menjual WANGKI MYNO.') + '</span></div>';
  return html;
}

 
function catDrillCard(cat, W3, R, C){
  const moka = CONFIG.mode === 'moka', b = brandOf(DB.catBrand[cat] || 'Belum dipetakan'), color = b ? b.color : 'var(--series-1)';
  const agg = w => { const m = new Map(); if (moka) ((DB.cat && DB.cat[w]) || []).forEach(r => { if (r[1] !== cat) return; const o = m.get(r[0]) || { net: 0, pcs: 0 }; o.net += r[5]; o.pcs += r[7] - r[8]; m.set(r[0], o); }); return m; };
  const cur = moka ? agg(W3[0]) : groupSales(R, { store: 'all', brand: 'all' }, x => (x.cat === cat ? x.store : '_')), cmp = moka ? agg(W3[1]) : groupSales(C, { store: 'all', brand: 'all' }, x => (x.cat === cat ? x.store : '_'));
  cur.delete('_'); cmp.delete('_');
  const storeNet = groupSales(R, { store: 'all', brand: 'all' }, x => x.store);
  const ids = new Set(MASTER.stores.map(s => s.id));
  const rows = [...cur.entries()].filter(([s, v]) => ids.has(s) && v.net > 0).sort((a, b) => b[1].net - a[1].net);
  const tot = rows.reduce((a, [, v]) => a + v.net, 0), mx = Math.max(1, ...rows.map(([, v]) => v.net));
  const body = rows.map(([s, v], i) => { const sn = (storeNet.get(s) || {}).net || 0, c = (cmp.get(s) || {}).net;
    return '<tr' + (state.store === s ? ' class="tot"' : '') + '><td class="muted">' + (i + 1) + '</td><td class="name"><button type="button" class="link" data-store-stay="' + esc(s) + '">' + esc(storeName(s)) + '</button></td><td class="r"><b>' + rpS(v.net) + '</b></td><td class="r">' + num(v.pcs) + '</td><td class="r">' + pct(tot ? v.net / tot : null) + '</td><td class="r">' + pct(sn ? v.net / sn : null) + '</td><td class="r">' + dlt(growth(v.net, c)) + '</td><td style="width:22%"><div class="stack"><i style="width:' + (v.net / mx * 100).toFixed(1) + '%;background:' + color + '"></i></div></td></tr>'; }).join('');
  return card('Toko dengan penjualan ' + esc(cat) + ' terbanyak · ' + esc(periodLabel(state.period)), 'Semua toko (filter toko tidak membatasi daftar ini). Porsi kategori = bagian toko dari total ' + esc(cat) + '; porsi di toko = bagian ' + esc(cat) + ' dari penjualan toko itu', '1.7',
    '<div style="margin-bottom:8px"><button type="button" class="link" data-catdrill="">Tutup</button></div>' + (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Toko</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Porsi kategori</th><th class="r">Porsi di toko</th><th class="r">' + esc(compareLabel(state.period)) + '</th><th></th></tr></thead><tbody>' + body + '<tr class="tot"><td></td><td>Total</td><td class="r">' + rpS(tot) + '</td><td class="r">' + num(rows.reduce((a, [, v]) => a + v.pcs, 0)) + '</td><td class="r">100%</td><td></td><td></td><td></td></tr></tbody></table></div>' : '<div class="empty">Kategori ini belum terjual di periode terpilih.</div>'));
}

 
function todaySum(){
  const L = liveDate();
  if (L) {   
    const f = filt(), r = { from: L, to: L }, a = sumSales(r, f), byS = groupSales(r, f, x => x.store), top = [...byS.entries()].sort((x, y) => y[1].net - x[1].net)[0];
    return { date: L, time: TODAYD.time, next: true, live: true, net: a.net, nota: state.brand === 'all' ? sumTx(r, f).nota : 0, stores: [...byS.values()].filter(v => v.net > 0).length, top: top ? [top[0], 0, 0, 0, top[1].net] : null };
  }
  const T = DB.today;
  if (!T || T.date <= ASOF || state.brand !== 'all') return null;   
  const ids = new Set(MASTER.stores.filter(s => state.store === 'all' || s.id === state.store).map(s => s.id)), R = T.rows.filter(r => ids.has(r[0]));
  return { date: T.date, time: String(T.time || '').slice(-5), next: T.date === addDays(ASOF, 1), net: R.reduce((a, r) => a + r[4], 0), nota: R.reduce((a, r) => a + r[5], 0), stores: R.filter(r => r[4] > 0).length, top: R.slice().sort((a, b) => b[4] - a[4])[0] };
}
function todayLine(mtdNet){ const t = todaySum(); return t && t.next && !t.live ? '<span class="muted">Bulan ini termasuk hari ini: ' + rpS(mtdNet + t.net) + '</span>' : ''; }
 
function todayCard(need){
  const t = todaySum();
  if (!t) return kpi('Penjualan hari ini', '', '—', [state.brand !== 'all' ? 'Memuat rincian hari ini per brand dari Moka…' : 'Menunggu data hari ini dari Moka (diperbarui tiap 5 menit)']);
  const f = filt(), dw = dow(t.date), avg = [1, 2, 3, 4].map(k => sumSales({ from: addDays(t.date, -7 * k), to: addDays(t.date, -7 * k) }, f).net).reduce((a, b) => a + b, 0) / 4;
  return kpi('Penjualan hari ini <span class="pill info" style="margin-left:4px">berjalan</span>', '', rpS(t.net), [
    'S.d. ' + esc(t.time) + ' WITA' + (t.nota ? ' · ' + num(t.nota) + ' nota · AOV ' + rpS(t.net / t.nota) : ''),
    avg ? 'Sudah ' + pct(t.net / avg) + ' dari rata-rata ' + HARI[dw] + ' (' + rpS(avg) + ' sehari penuh)' : '',
    need ? 'Kebutuhan target per hari ' + rpS(need) + ': tercapai ' + pct(t.net / need) : '',
    state.store === 'all' && t.top ? 'Tertinggi: ' + esc(storeName(t.top[0])) + ' ' + rpS(t.top[4]) : ''
  ].filter(Boolean));
}

 
const swb = b => '<span class="sw-b" style="background:' + b.color + '"></span>';
const bLabel = b => '<span style="display:inline-flex;gap:6px;align-items:center">' + swb(b) + esc(b.name) + '</span>';
function pageBrandToko(){
  const R = periodRange(state.period), LY = lyRange(state.period), pl = periodLabel(state.period);
  const brands = activeBrands(), lfl = lflStores(LY.from), all = { store: 'all', brand: 'all' };
  const cur = groupSales(R, all, x => x.store + '|' + x.brand), ly = groupSales(LY, all, x => x.store + '|' + x.brand);
  const val = (m, s, b) => Math.max(0, (m.get(s + '|' + b) || { net: 0 }).net);
  const rows = MASTER.stores.map(st => {
    const v = {}; let tot = 0;
    brands.forEach(b => { v[b.id] = val(cur, st.id, b.id); tot += v[b.id]; });
    const top = tot > 0 ? brands.slice().sort((a, b) => v[b.id] - v[a.id])[0] : null;
    return { st, v, tot, top };
  }).sort((a, b) => b.tot - a.tot);
  
  const SK = state.btSort || 'tot', SM = state.btSortBy || 'rp', SD = state.btSortDir || -1;
  const sval = r => SK === 'tot' ? r.tot : SK === 'store' ? storeName(r.st.id) : (SM === 'pct' ? (r.tot ? r.v[SK] / r.tot : -1) : r.v[SK]);
  const sorted = rows.slice().sort((a, b) => { const x = sval(a), y = sval(b); return (typeof x === 'string' ? x.localeCompare(y) : (x - y)) * SD || b.tot - a.tot; });
  const shown = sorted.filter(r => state.store === 'all' || r.st.id === state.store);
  const grand = {}; let gTot = 0;
  brands.forEach(b => { grand[b.id] = rows.reduce((a, r) => a + r.v[b.id], 0); gTot += grand[b.id]; });

  
  const tops = {};
  rows.filter(r => r.top).forEach(r => { (tops[r.top.id] = tops[r.top.id] || []).push(storeName(r.st.id)); });
  const leader = brands.slice().sort((a, b) => grand[b.id] - grand[a.id])[0];
  const lines = [];
  brands.filter(b => tops[b.id]).sort((a, b) => tops[b.id].length - tops[a.id].length).forEach(b => {
    const n = tops[b.id].length;
    lines.push('<b>' + esc(b.name) + '</b> terlaris di ' + n + ' dari ' + rows.filter(r => r.top).length + ' toko' + (n <= 4 ? ': ' + tops[b.id].map(esc).join(', ') : '') + '.');
  });
  brands.filter(b => leader && b.id !== leader.id && gTot > 0 && grand[b.id] / gTot >= 0.01).forEach(b => {   
    const best = rows.filter(r => r.tot > 0 && r.v[b.id] > 0).sort((x, y) => y.v[b.id] / y.tot - x.v[b.id] / x.tot);
    if (!best.length) return;
    const nonOwn = best.find(r => !(r.top && r.top.id === b.id));
    lines.push('Porsi <b>' + esc(b.name) + '</b> tertinggi di ' + esc(storeName(best[0].st.id)) + ' (' + pct(best[0].v[b.id] / best[0].tot) + ')' + (nonOwn && nonOwn !== best[0] ? '; di luar toko yang didominasinya, tertinggi di ' + esc(storeName(nonOwn.st.id)) + ' (' + pct(nonOwn.v[b.id] / nonOwn.tot) + ')' : '') + '.');
  });
  let html = card('Temuan · ' + pl, 'Dihitung otomatis dari penjualan bersih per toko × brand', '', lines.length ? '<ul class="insight-l">' + lines.map(l => '<li>' + l + '</li>').join('') + '</ul>' : '<div class="empty">Belum ada penjualan pada periode ini.</div>');

  
  const arrow = k => SK === k ? (SD < 0 ? ' ↓' : ' ↑') : '';
  const sth = (k, label, r) => '<th' + (r ? ' class="r"' : '') + ' aria-sort="' + (SK === k ? (SD < 0 ? 'descending' : 'ascending') : 'none') + '"><button type="button" class="th-sort' + (SK === k ? ' on' : '') + '" data-btsort="' + esc(k) + '" title="Urutkan">' + label + arrow(k) + '</button></th>';
  const head = '<thead><tr><th class="r" style="width:34px">#</th>' + sth('store', 'Toko') + '<th>Brand terlaris</th>' + brands.map(b => sth(b.id, bLabel(b), 1)).join('') + sth('tot', 'Total', 1) + '</tr></thead>';
  const sortBar = '<div class="sort-bar"><span class="muted">Urutkan toko terbesar menurut:</span><div class="seg" role="group" aria-label="Urutkan menurut">' +
    [['tot', 'Total']].concat(brands.map(b => [b.id, b.name])).map(([k, n]) => '<button type="button" aria-pressed="' + (SK === k) + '" data-btsort="' + esc(k) + '" data-btdir="-1">' + esc(n) + '</button>').join('') + '</div>' +
    (SK !== 'tot' && SK !== 'store' ? '<div class="seg" role="group" aria-label="Dasar urutan"><button type="button" aria-pressed="' + (SM === 'rp') + '" data-btby="rp">Rupiah</button><button type="button" aria-pressed="' + (SM === 'pct') + '" data-btby="pct">Porsi di toko</button></div>' : '') + '</div>';
  let rank = 0;
  const body = shown.map(r => '<tr><td class="r muted">' + (++rank) + '</td><td><button type="button" class="link" data-store-stay="' + esc(r.st.id) + '">' + esc(storeName(r.st.id)) + '</button></td><td>' + (r.top ? bLabel(r.top) + ' <span class="muted">' + pct(r.v[r.top.id] / r.tot) + '</span>' : '<span class="muted">belum ada penjualan</span>') + '</td>' +
    brands.map(b => { const v = r.v[b.id]; if (!v) return '<td class="r muted' + (SK === b.id ? ' col-on' : '') + '">—</td>'; const t = r.top && r.top.id === b.id; return '<td class="r' + (SK === b.id ? ' col-on' : '') + '"' + (t ? ' style="font-weight:700"' : '') + '>' + rpS(v) + '<span class="sub-v">' + pct(v / r.tot) + '</span></td>'; }).join('') + '<td class="r"><b>' + rpS(r.tot) + '</b></td></tr>').join('');
  const foot = state.store === 'all' ? '<tr class="tot"><td></td><td>Semua toko</td><td>' + (leader && gTot ? bLabel(leader) + ' <span class="muted">' + pct(grand[leader.id] / gTot) + '</span>' : '') + '</td>' + brands.map(b => '<td class="r">' + rpS(grand[b.id]) + '<span class="sub-v">' + pct(gTot ? grand[b.id] / gTot : null) + '</span></td>').join('') + '<td class="r">' + rpS(gTot) + '</td></tr>' : '';
  html += card('Brand terlaris di setiap toko · ' + pl, 'Penjualan bersih per brand; angka kecil = porsi brand di toko itu. Klik judul kolom atau tombol di bawah untuk mengurutkan; klik nama toko untuk rinciannya', '1.1 · 1.7', sortBar + '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + (body || '<tr><td class="empty" colspan="' + (brands.length + 4) + '">Belum ada penjualan.</td></tr>') + foot + '</tbody></table></div>');

  
  {
    const FB = brands.find(b => b.id === (state.btFocus || 'MAMU')) || brands[0];
    const lyV = st => val(ly, st.id, FB.id);
    const fr = rows.map(r => ({ r, v: r.v[FB.id], ly: lyV(r.st), own: CONFIG.brandStores && CONFIG.brandStores[FB.id] ? CONFIG.brandStores[FB.id].indexOf(String(r.st.id)) >= 0 : new RegExp('^' + FB.name + '\\b', 'i').test(storeName(r.st.id)) }))
      .filter(x => x.v > 0 || x.ly > 0).sort((a, b) => b.v - a.v);
    const tot = fr.reduce((a, x) => a + x.v, 0), totLy = fr.reduce((a, x) => a + x.ly, 0);
    const own = fr.filter(x => x.own), ownV = own.reduce((a, x) => a + x.v, 0), ownLy = own.reduce((a, x) => a + x.ly, 0);
    const growth = (v, l) => l > 0 ? dlt(v / l - 1) : (v > 0 ? '<span class="pill info">baru</span>' : '<span class="muted">—</span>');
    const seg = '<div class="sort-bar"><span class="muted">Brand:</span><div class="seg" role="group" aria-label="Pilih brand">' + brands.map(b => '<button type="button" aria-pressed="' + (b.id === FB.id) + '" data-btfocus="' + esc(b.id) + '">' + esc(b.name) + '</button>').join('') + '</div></div>';
    let body2 = '';
    if (!tot) body2 = '<div class="empty">Belum ada penjualan ' + esc(FB.name) + ' pada periode ini.</div>';
    else {
      const kp = '<div class="grid g-kpi" style="margin-bottom:14px">' +
        kpi('Penjualan ' + FB.name, '', rpS(tot), [pct(gTot ? tot / gTot : null) + ' dari penjualan semua toko', 'vs tahun lalu ' + (totLy ? dlt(tot / totLy - 1) : '—')]) +
        (own.length ? kpi(own.length + ' toko ' + FB.name, '', pct(ownV / tot), [rpS(ownV) + ' dari total ' + FB.name, own.map(x => esc(storeName(x.r.st.id))).join(', ')]) : '') +
        kpi(own.length ? 'Toko lain' : 'Toko penjual', '', own.length ? pct((tot - ownV) / tot) : num(fr.filter(x => x.v > 0).length), [own.length ? rpS(tot - ownV) + ' · ' + fr.filter(x => !x.own && x.v > 0).length + ' toko' : 'toko dengan penjualan ' + FB.name]) +
        kpi('Terbesar', '', esc(storeName(fr[0].r.st.id)), [rpS(fr[0].v) + ' · ' + pct(fr[0].v / tot) + ' dari ' + FB.name]) + '</div>';
      
      const ins = [];
      if (own.length) {
        ins.push('<b>' + own.length + ' toko ' + esc(FB.name) + '</b> menyumbang <b>' + pct(ownV / tot) + '</b> penjualan ' + esc(FB.name) + ' (' + rpS(ownV) + ' dari ' + rpS(tot) + ').');
        const dom = own.filter(x => x.r.tot && x.v / x.r.tot >= 0.5), weak = own.filter(x => x.r.tot && x.v / x.r.tot < 0.5);
        if (dom.length) ins.push(esc(FB.name) + ' dominan di ' + dom.map(x => '<b>' + esc(storeName(x.r.st.id)) + '</b> (' + pct(x.v / x.r.tot) + ' penjualan toko)').join(' dan ') + '.');
        if (weak.length) ins.push('Porsi ' + esc(FB.name) + ' masih di bawah 50% penjualan toko di ' + weak.map(x => '<b>' + esc(storeName(x.r.st.id)) + '</b> (' + pct(x.v / x.r.tot) + ')').join(' dan ') + '.');
        if (weak.some(x => fr[0] === x)) ins.push('Meski porsinya kecil, <b>' + esc(storeName(fr[0].r.st.id)) + '</b> tetap penjual ' + esc(FB.name) + ' terbesar dalam rupiah (' + rpS(fr[0].v) + ').');
        const oth = fr.filter(x => !x.own && x.v > 0).slice(0, 3);
        if (oth.length) ins.push('Toko lain terbesar: ' + oth.map(x => esc(storeName(x.r.st.id)) + ' ' + rpS(x.v)).join(', ') + '.');
      }
      let cum = 0;
      const tr = fr.map((x, i) => { cum += x.v; const sh = x.r.tot ? x.v / x.r.tot : 0;
        return '<tr' + (x.own ? ' class="hl-own"' : '') + '><td class="r muted">' + (i + 1) + '</td><td><button type="button" class="link" data-store-stay="' + esc(x.r.st.id) + '">' + esc(storeName(x.r.st.id)) + '</button>' + (x.own ? ' <span class="pill neutral">toko ' + esc(FB.name) + '</span>' : '') + '</td>' +
          '<td class="r"><b>' + rpS(x.v) + '</b></td>' +
          '<td class="r" style="min-width:150px"><div class="mini-bar"><i style="width:' + (sh * 100).toFixed(1) + '%;background:' + FB.color + '"></i></div>' + pct(sh) + '</td>' +
          '<td class="r" style="min-width:150px"><div class="mini-bar"><i style="width:' + (tot ? x.v / tot * 100 : 0).toFixed(1) + '%;background:' + FB.color + '"></i></div>' + pct(tot ? x.v / tot : 0) + '</td>' +
          '<td class="r muted">' + pct(tot ? cum / tot : 0) + '</td><td class="r">' + (x.ly ? rpS(x.ly) : '<span class="muted">—</span>') + '</td><td class="r">' + growth(x.v, x.ly) + '</td></tr>'; }).join('');
      const tf = (own.length ? '<tr class="tot"><td></td><td>' + own.length + ' toko ' + esc(FB.name) + '</td><td class="r">' + rpS(ownV) + '</td><td class="r">' + pct(own.reduce((a, x) => a + x.r.tot, 0) ? ownV / own.reduce((a, x) => a + x.r.tot, 0) : null) + '</td><td class="r">' + pct(ownV / tot) + '</td><td></td><td class="r">' + rpS(ownLy) + '</td><td class="r">' + growth(ownV, ownLy) + '</td></tr>' +
        '<tr class="tot"><td></td><td>Toko lain</td><td class="r">' + rpS(tot - ownV) + '</td><td></td><td class="r">' + pct((tot - ownV) / tot) + '</td><td></td><td class="r">' + rpS(totLy - ownLy) + '</td><td class="r">' + growth(tot - ownV, totLy - ownLy) + '</td></tr>' : '') +
        '<tr class="tot"><td></td><td>Semua toko</td><td class="r">' + rpS(tot) + '</td><td class="r">' + pct(gTot ? tot / gTot : null) + '</td><td class="r">100%</td><td></td><td class="r">' + rpS(totLy) + '</td><td class="r">' + growth(tot, totLy) + '</td></tr>';
      body2 = kp + (ins.length ? '<ul class="insight-l" style="margin:0 0 14px">' + ins.map(l => '<li>' + l + '</li>').join('') + '</ul>' : '') +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">#</th><th>Toko</th><th class="r">Penjualan ' + esc(FB.name) + '</th><th class="r">Porsi di toko</th><th class="r">Kontribusi ke total ' + esc(FB.name) + '</th><th class="r">Kumulatif</th><th class="r">Tahun lalu</th><th class="r">Pertumbuhan</th></tr></thead><tbody>' + tr + tf + '</tbody></table></div>';
    }
    html += card('Kontribusi toko untuk brand ' + FB.name + ' · ' + pl, '<b>Porsi di toko</b> = ' + esc(FB.name) + ' ÷ penjualan toko itu · <b>Kontribusi</b> = penjualan ' + esc(FB.name) + ' toko itu ÷ total ' + esc(FB.name) + ' semua toko · tahun lalu = tanggal yang sama', '1.7', seg + body2);
  }

  
  html += stockVsSalesCard(brands, cur, val, pl);

  
  const legend = '<div class="legend">' + brands.map(b => '<span><i class="box" style="background:' + b.color + '"></i>' + esc(b.name) + '</span>').join('') + '</div>';
  const bars = shown.filter(r => r.tot > 0).map(r => '<div class="st-row"><span class="name">' + esc(storeName(r.st.id)) + '</span><div class="stack" role="img" aria-label="Komposisi brand ' + esc(storeName(r.st.id)) + ': ' + brands.filter(b => r.v[b.id] > 0).map(b => b.name + ' ' + pct(r.v[b.id] / r.tot)).join(', ') + '">' +
    brands.filter(b => r.v[b.id] > 0).map(b => { const w = r.v[b.id] / r.tot * 100; return '<i style="width:' + w.toFixed(2) + '%;background:' + b.color + '" title="' + esc(b.name) + ': ' + pct(w / 100) + ' · ' + rpS(r.v[b.id]) + '">' + (w >= 9 ? nf0.format(w) + '%' : '') + '</i>'; }).join('') + '</div><span class="r">' + rpS(r.tot) + '</span></div>').join('');
  html += card('Komposisi brand per toko · ' + pl, 'Porsi penjualan bersih tiap brand di setiap toko', '', legend + '<div class="stacks">' + (bars || '<div class="empty">Belum ada penjualan.</div>') + '</div>');

  
  const gcell = (st, b) => {
    const c = val(cur, st.id, b.id), l = val(ly, st.id, b.id);
    if (!c && !l) return '<td class="r muted">—</td>';
    if (!(l > 0)) return '<td class="r"><div class="cell-st none">baru</div></td>';
    const g = c / l - 1, cls = g >= 0.05 ? 'good' : g <= -0.05 ? 'bad' : 'warn';
    return '<td class="r"><div class="cell-st ' + cls + '">' + (g > 0 ? '+' : g < 0 ? '−' : '') + nf1.format(Math.abs(g) * 100) + '%</div><span class="sub-v">' + (c - l >= 0 ? '+' : '') + rpS(c - l) + '</span></td>';
  };
   
  const hasLy = r => brands.some(b => val(ly, r.st.id, b.id) > 0);
  const lrows = shown.filter(r => lfl.has(r.st.id) || hasLy(r)).sort((a, b) => (lfl.has(b.st.id) ? 1 : 0) - (lfl.has(a.st.id) ? 1 : 0));
  const growTot = r => { const c = brands.reduce((a, b) => a + val(cur, r.st.id, b.id), 0), l = brands.reduce((a, b) => a + val(ly, r.st.id, b.id), 0); if (!(l > 0)) return '<td class="r muted">—</td>'; const g = c / l - 1, cls = g >= 0.05 ? 'good' : g <= -0.05 ? 'bad' : 'warn'; return '<td class="r"><div class="cell-st ' + cls + '">' + (g > 0 ? '+' : g < 0 ? '−' : '') + nf1.format(Math.abs(g) * 100) + '%</div><span class="sub-v">' + rpS(c) + ' vs ' + rpS(l) + '</span></td>'; };
  html += card('Pertumbuhan brand per toko vs tahun lalu · ' + pl, 'Penjualan bersih dibanding periode yang sama tahun lalu (' + fmtDate(LY.from) + (LY.from !== LY.to ? ' – ' + fmtDate(LY.to) : '') + '). Toko bertanda "belum LFL" belum buka sepanjang periode itu tahun lalu, jadi pertumbuhannya sebagian karena toko baru buka. Hijau ≥ +5%, kuning −5% s.d. +5%, merah ≤ −5%', '1.2',
    lrows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th>' + brands.map(b => '<th class="r">' + bLabel(b) + '</th>').join('') + '<th class="r">Total toko</th></tr></thead><tbody>' + lrows.map(r => '<tr><td class="name">' + esc(storeName(r.st.id)) + (lfl.has(r.st.id) ? '' : '<span class="sub-v">belum LFL · buka ' + fmtDate(r.st.open) + '</span>') + '</td>' + brands.map(b => gcell(r.st, b)).join('') + growTot(r) + '</tr>').join('') + '</tbody></table></div>' : '<div class="empty">Toko terpilih belum punya penjualan di periode yang sama tahun lalu.</div>');

  
  if (state.store === 'all') {
    if (state.brand === 'all') {
      const rk = brands.filter(b => grand[b.id] > 0).map(b => {
        const best = rows.filter(r => r.v[b.id] > 0).sort((x, y) => y.v[b.id] - x.v[b.id]);
        return '<tr><td>' + bLabel(b) + '</td>' + [0, 1, 2].map(i => best[i] ? '<td>' + esc(storeName(best[i].st.id)) + '<span class="sub-v">' + rpS(best[i].v[b.id]) + ' · ' + pct(best[i].v[b.id] / grand[b.id]) + ' dari ' + esc(b.name) + '</span></td>' : '<td class="muted">—</td>').join('') + '<td class="r">' + best.length + '</td><td class="r"><b>' + rpS(grand[b.id]) + '</b></td></tr>';
      }).join('');
      html += card('Di toko mana setiap brand paling laku · ' + pl, 'Tiga toko dengan penjualan terbesar per brand; pilih brand di filter untuk peringkat lengkap', '1.7', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th><th>Toko #1</th><th>Toko #2</th><th>Toko #3</th><th class="r">Toko menjual</th><th class="r">Total brand</th></tr></thead><tbody>' + rk + '</tbody></table></div>');
    } else {
      const b = brandOf(state.brand), tot = grand[state.brand] || 0;
      const rk = rows.filter(r => r.v[state.brand] > 0).sort((x, y) => y.v[state.brand] - x.v[state.brand]).map((r, i) => {
        const l = val(ly, r.st.id, state.brand);
        return '<tr><td class="muted">' + (i + 1) + '</td><td><button type="button" class="link" data-store-stay="' + esc(r.st.id) + '">' + esc(storeName(r.st.id)) + '</button></td><td class="r">' + rpS(r.v[state.brand]) + '</td><td class="r">' + pct(tot ? r.v[state.brand] / tot : null) + '</td><td class="r">' + pct(r.v[state.brand] / r.tot) + '</td><td class="r">' + (lfl.has(r.st.id) ? dlt(growth(r.v[state.brand], l)) : '<span class="muted">non-LFL</span>') + '</td></tr>';
      }).join('');
      html += card('Peringkat toko untuk ' + esc(b ? b.name : state.brand) + ' · ' + pl, 'Porsi dari brand = kontribusi toko ke total brand; porsi di toko = bagian brand ini di penjualan toko', '1.7', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Toko</th><th class="r">Bersih</th><th class="r">Porsi dari brand</th><th class="r">Porsi di toko</th><th class="r">vs tahun lalu</th></tr></thead><tbody>' + (rk || '<tr><td colspan="6" class="empty">Belum ada penjualan.</td></tr>') + '</tbody></table></div>');
    }
  } else {
    const r = rows.find(x => x.st.id === state.store);
    const list = brands.filter(b => r && r.v[b.id] > 0 && (state.brand === 'all' || b.id === state.brand)).sort((a, b) => r.v[b.id] - r.v[a.id]);
    const PR = DB.products && DB.products[state.period];
    html += '<div class="grid g-1-1">';
    list.forEach(b => {
      let cats = [];
      if (CONFIG.mode === 'moka') catAgg(WIN[state.period], { store: state.store, brand: b.id }).forEach((o, k) => cats.push({ c: k.split('|').slice(1).join('|'), net: o.net, pcs: o.pcs }));
      else groupSales(R, { store: state.store, brand: b.id }, x => x.cat).forEach((o, k) => cats.push({ c: k, net: o.net, pcs: o.pcs }));
      cats = cats.filter(x => x.net > 0).sort((x, y) => y.net - x.net).slice(0, 5);
      const prods = PR && PR['ob:' + state.store + '|' + b.id] ? PR['ob:' + state.store + '|' + b.id].slice(0, 5) : [];
      const t1 = !rangeReady() ? rangeWait() : '<table class="tbl"><thead><tr><th>Kategori teratas</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Porsi</th></tr></thead><tbody>' + (cats.map(x => '<tr><td class="name">' + esc(x.c) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + num(x.pcs) + '</td><td class="r">' + pct(x.net / r.v[b.id]) + '</td></tr>').join('') || '<tr><td colspan="4" class="empty">—</td></tr>') + '</tbody></table>';
      const t2 = prods.length ? '<table class="tbl" style="margin-top:10px"><thead><tr><th>Produk teratas</th><th class="r">Bersih</th><th class="r">Pcs</th></tr></thead><tbody>' + prods.map(x => '<tr><td class="name">' + esc(x[0]) + '</td><td class="r">' + rpS(x[4]) + '</td><td class="r">' + num(x[5]) + '</td></tr>').join('') + '</tbody></table>' : '';
      html += card(bLabel(b) + ' di ' + esc(storeName(state.store)), rpS(r.v[b.id]) + ' · ' + pct(r.v[b.id] / r.tot) + ' dari penjualan toko · ' + pl, '1.7 · 1.11', '<div class="tbl-wrap">' + t1 + t2 + '</div>');
    });
    html += '</div>';
    if (!list.length) html += card('Rincian toko', '', '', '<div class="empty">Belum ada penjualan brand ini di toko terpilih pada periode ini.</div>');
  }
  html += '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>Brand mengikuti produk yang dijual (sheet Kategori), bukan nama toko. Penjualan bersih negatif (refund lebih besar dari penjualan) dihitung nol di halaman ini.</span></div>';
  after.push(() => {
    document.querySelectorAll('[data-btsort]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.btsort;
      state.btSortDir = b.dataset.btdir ? +b.dataset.btdir : (state.btSort === k ? -(state.btSortDir || -1) : (k === 'store' ? 1 : -1));
      state.btSort = k; render();
    }));
    document.querySelectorAll('[data-btby]').forEach(b => b.addEventListener('click', () => { state.btSortBy = b.dataset.btby; state.btSortDir = -1; render(); }));
    document.querySelectorAll('[data-btfocus]').forEach(b => b.addEventListener('click', () => { state.btFocus = b.dataset.btfocus; render(); }));
    document.querySelectorAll('[data-svbrand]').forEach(b => b.addEventListener('click', () => { state.svBrand = b.dataset.svbrand; render(); }));
  });
  return html;
}

 
function stockVsSalesCard(brands, cur, val, pl){
  const S = DB.stock, title = 'Nilai stok vs penjualan per toko';
  if (CONFIG.mode !== 'moka' || !S || !S.ready) return card(title, '', '', '<div class="empty">Data stok Moka belum tersedia. Jalankan menu <b>Dashboard Moka → Tarik ringkasan stok sekarang</b> di Google Sheet.</div>');
  const FB = state.svBrand || 'all', hpp = S.hpp || {}, days = S.days || 30;
  const catB = c => DB.catBrand[c] || 'TK', isNon = c => !!DB.catNon[c];
  
  const price = {}; { const t = {}; ((DB.cat && (DB.cat.ytd || DB.cat.mtd)) || []).forEach(r => { const o = t[r[1]] || (t[r[1]] = { net: 0, pcs: 0 }); o.net += r[5]; o.pcs += r[7] - (r[8] || 0); }); Object.keys(t).forEach(c => { if (t[c].pcs > 0 && t[c].net > 0) price[c] = t[c].net / t[c].pcs; }); }
  const W = { from: S.from, to: S.to }, s30 = groupSales(W, { store: 'all', brand: 'all' }, x => x.store + '|' + x.brand);
  const ids = [...new Set(S.rows30.map(r => r[0]))];
  const rows = ids.map(id => {
    const o = { id, toko: DB.outletJenis[id] === 'Toko', pcs: 0, hpp: 0, retail: 0, jual: 0, sales: 0, sales30: 0, cogs30: 0 };
    S.rows30.forEach(r => { if (r[0] !== id || isNon(r[1]) || (FB !== 'all' && catB(r[1]) !== FB)) return; const q = Math.max(0, r[7]); o.pcs += q; o.hpp += q * (hpp[r[1]] || 0); o.retail += q * (price[r[1]] || 0); o.jual += r[4]; });
    (FB === 'all' ? brands : brands.filter(b => b.id === FB)).forEach(b => { o.sales += val(cur, id, b.id); const m = s30.get(id + '|' + b.id); if (m) { o.sales30 += Math.max(0, m.net); o.cogs30 += Math.max(0, m.cogs); } });
    return o;
  }).filter(o => o.pcs > 0 || o.sales > 0);
  const stores = rows.filter(o => o.toko).sort((a, b) => b.hpp - a.hpp), dcs = rows.filter(o => !o.toko);
  const sum = (L, k) => L.reduce((a, o) => a + o[k], 0);
  const T = { hpp: sum(stores, 'hpp'), retail: sum(stores, 'retail'), pcs: sum(stores, 'pcs'), sales: sum(stores, 'sales'), sales30: sum(stores, 'sales30'), cogs30: sum(stores, 'cogs30'), jual: sum(stores, 'jual') };
  const D = { hpp: sum(dcs, 'hpp'), retail: sum(dcs, 'retail'), pcs: sum(dcs, 'pcs') };
  const mon = o => o.sales30 > 0 ? o.retail / o.sales30 : null;              
  const dsi = o => o.cogs30 > 0 ? o.hpp / (o.cogs30 / days) : null;           
  const dsiCls = d => d == null ? 'none' : d > 120 ? 'bad' : d > 75 ? 'warn' : 'good';
  const seg = '<div class="sort-bar"><span class="muted">Brand:</span><div class="seg" role="group" aria-label="Pilih brand">' + [['all', 'Semua']].concat(brands.map(b => [b.id, b.name])).map(([k, n]) => '<button type="button" aria-pressed="' + (FB === k) + '" data-svbrand="' + esc(k) + '">' + esc(n) + '</button>').join('') + '</div></div>';
  const kp = '<div class="grid g-kpi" style="margin-bottom:14px">' +
    kpi('Nilai stok di toko', '', rpS(T.hpp), ['Harga pokok (HPP) · ' + num(T.pcs) + ' pcs', 'Harga jual ±' + rpS(T.retail)]) +
    kpi('Nilai stok di DC', '', rpS(D.hpp), ['HPP · ' + num(D.pcs) + ' pcs', 'Toko + DC ' + rpS(T.hpp + D.hpp)]) +
    kpi('Penjualan toko · ' + pl, '', rpS(T.sales), ['30 hari (periode stok) ' + rpS(T.sales30)]) +
    kpi('Stok toko cukup untuk', '', dsi(T) == null ? '—' : num(dsi(T)) + ' hari', ['Nilai stok HPP ÷ HPP terjual per hari (30 hari)', mon(T) == null ? '' : '≈ ' + nf1.format(mon(T)) + '× penjualan sebulan']) + '</div>';
  const maxP = Math.max(...stores.map(o => Math.max(T.hpp ? o.hpp / T.hpp : 0, T.sales30 ? o.sales30 / T.sales30 : 0)), 0.01);
  const bar = (v, c) => '<div class="mini-bar" style="width:60px"><i style="width:' + Math.min(100, v / maxP * 100).toFixed(1) + '%;background:' + c + '"></i></div>';
  const tr = stores.map((o, i) => {
    const ps = T.hpp ? o.hpp / T.hpp : 0, pj = T.sales30 ? o.sales30 / T.sales30 : 0, gap = ps - pj, d = dsi(o);
    return '<tr><td class="r muted">' + (i + 1) + '</td><td><button type="button" class="link" data-store-stay="' + esc(o.id) + '">' + esc(storeName(o.id)) + '</button></td>' +
      '<td class="r"><b>' + rpS(o.hpp) + '</b><span class="sub-v">' + num(o.pcs) + ' pcs · jual ±' + rpS(o.retail) + '</span></td>' +
      '<td class="r"><b>' + rpS(o.sales) + '</b><span class="sub-v">30 hari ' + rpS(o.sales30) + '</span></td>' +
      '<td class="r" style="min-width:130px;white-space:nowrap">' + bar(ps, 'var(--series-4)') + pct(ps) + '<br>' + bar(pj, 'var(--series-1)') + pct(pj) + '</td>' +
      '<td class="r">' + (Math.abs(gap) < 0.005 ? '<span class="muted">seimbang</span>' : (gap > 0 ? '<span class="pill warn" title="Porsi stok lebih besar dari porsi penjualan">stok +' + nf1.format(gap * 100) + '</span>' : '<span class="pill info" title="Porsi penjualan lebih besar dari porsi stok">jual +' + nf1.format(-gap * 100) + '</span>')) + '</td>' +
      '<td class="r">' + (mon(o) == null ? '<span class="muted">—</span>' : nf1.format(mon(o)) + '×') + '</td>' +
      '<td class="r">' + (d == null ? '<span class="muted">tidak terjual</span>' : '<div class="cell-st ' + dsiCls(d) + '">' + num(d) + ' hari</div>') + '</td></tr>';
  }).join('');
  const tf = '<tr class="tot"><td></td><td>Total toko</td><td class="r">' + rpS(T.hpp) + '<span class="sub-v">' + num(T.pcs) + ' pcs · jual ±' + rpS(T.retail) + '</span></td><td class="r">' + rpS(T.sales) + '<span class="sub-v">30 hari ' + rpS(T.sales30) + '</span></td><td class="r">100%</td><td></td><td class="r">' + (mon(T) == null ? '—' : nf1.format(mon(T)) + '×') + '</td><td class="r">' + (dsi(T) == null ? '—' : num(dsi(T)) + ' hari') + '</td></tr>' +
    dcs.map(o => '<tr class="sep"><td></td><td>' + esc(DB.outletNames[o.id] || storeName(o.id)) + ' <span class="pill neutral">gudang</span></td><td class="r">' + rpS(o.hpp) + '<span class="sub-v">' + num(o.pcs) + ' pcs · jual ±' + rpS(o.retail) + '</span></td><td class="r muted">—</td><td></td><td></td><td></td><td class="r muted">stok cadangan semua toko</td></tr>').join('') +
    (dcs.length ? '<tr class="tot"><td></td><td>Toko + DC</td><td class="r">' + rpS(T.hpp + D.hpp) + '<span class="sub-v">' + num(T.pcs + D.pcs) + ' pcs</span></td><td class="r">' + rpS(T.sales) + '</td><td></td><td></td><td class="r">' + (T.sales30 ? nf1.format((T.retail + D.retail) / T.sales30) + '×' : '—') + '</td><td class="r">' + (T.cogs30 ? num((T.hpp + D.hpp) / (T.cogs30 / days)) + ' hari' : '—') + '</td></tr>' : '');
  
  const ins = [], heavy = stores.filter(o => T.hpp && T.sales30 && o.hpp / T.hpp - o.sales30 / T.sales30 >= 0.03).sort((a, b) => (b.hpp / T.hpp - b.sales30 / T.sales30) - (a.hpp / T.hpp - a.sales30 / T.sales30));
  const light = stores.filter(o => T.hpp && T.sales30 && o.sales30 / T.sales30 - o.hpp / T.hpp >= 0.03).sort((a, b) => (b.sales30 / T.sales30 - b.hpp / T.hpp) - (a.sales30 / T.sales30 - a.hpp / T.hpp));
  if (stores.length) ins.push('Stok terbesar di <b>' + esc(storeName(stores[0].id)) + '</b> (' + rpS(stores[0].hpp) + ', ' + pct(T.hpp ? stores[0].hpp / T.hpp : 0) + ' nilai stok toko).');
  if (heavy.length) ins.push('Stok lebih besar dari porsi penjualannya: ' + heavy.slice(0, 3).map(o => '<b>' + esc(storeName(o.id)) + '</b> (stok ' + pct(o.hpp / T.hpp) + ' vs jual ' + pct(o.sales30 / T.sales30) + ')').join(', ') + ' — kandidat ditarik / dipindah ke toko lain.');
  if (light.length) ins.push('Penjualan lebih besar dari porsi stoknya: ' + light.slice(0, 3).map(o => '<b>' + esc(storeName(o.id)) + '</b> (jual ' + pct(o.sales30 / T.sales30) + ' vs stok ' + pct(o.hpp / T.hpp) + ')').join(', ') + ' — perlu stok lebih banyak.');
  const slow = stores.filter(o => dsi(o) != null && dsi(o) > 120); if (slow.length) ins.push('Perputaran lambat (> 120 hari): ' + slow.map(o => esc(storeName(o.id)) + ' ' + num(dsi(o)) + ' hari').join(', ') + '.');
  const body = seg + kp + (ins.length ? '<ul class="insight-l" style="margin:0 0 14px">' + ins.map(l => '<li>' + l + '</li>').join('') + '</ul>' : '') +
    '<div class="legend" style="margin-bottom:8px"><span><i class="box" style="background:var(--series-4)"></i>Porsi nilai stok</span><span><i class="box" style="background:var(--series-1)"></i>Porsi penjualan 30 hari</span></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">#</th><th>Toko</th><th class="r">Nilai stok (HPP)</th><th class="r">Penjualan · ' + esc(pl) + '</th><th class="r">Porsi stok / jual</th><th class="r">Selisih porsi (poin)</th><th class="r">Stok ÷ jual sebulan</th><th class="r">Cukup untuk</th></tr></thead><tbody>' + (tr || '<tr><td colspan="8" class="empty">Belum ada stok.</td></tr>') + tf + '</tbody></table></div>';
  return card(title + (FB !== 'all' ? ' · ' + esc(FB) : ''), 'Stok akhir Moka per ' + fmtDate(S.to) + ' × HPP rata-rata kategori 90 hari (estimasi). Porsi penjualan, stok ÷ jual, dan hari stok memakai penjualan ' + days + ' hari yang sama dengan data stok (' + fmtDate(S.from) + ' – ' + fmtDate(S.to) + '). Barang non-produk (plastik, jasa DTF, tinta) tidak dihitung', '', body);
}
 
function stockAgg(list, hpp){
  const a = { awal: 0, po: 0, jual: 0, tr: 0, adj: 0, akhir: 0, val: 0, ada: 0, hl: 0, tl: 0, minus: 0 };
  list.forEach(r => { a.awal += r[2]; a.po += r[3]; a.jual += r[4]; a.tr += r[5]; a.adj += r[6]; a.akhir += r[7]; a.val += Math.max(0, r[7]) * (hpp[r[1]] || 0); a.ada += r[8]; a.hl += r[9]; a.tl += r[10]; a.minus += r[11]; });
  return a;
}
function pageStokMoka(){
  const S = DB.stock;
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  if (!S || !S.ready) return info + 'Ringkasan stok diambil dari Moka (inventory item summaries) lewat Apps Script.</span></div>' + card('Ringkasan stok belum ditarik', '', '', '<div class="empty">Buka Google Sheet → menu <b>Dashboard Moka → Tarik ringkasan stok sekarang</b> (±2–4 menit), lalu muat ulang halaman ini. Setelah itu stok diperbarui otomatis setiap pagi dan histori bulanan terisi bertahap.</div>');
  const days = S.days || 30, hpp = S.hpp || {};
  const catB = c => DB.catBrand[c] || 'Belum dipetakan', isNon = c => !!DB.catNon[c];
  const passB = c => state.brand === 'all' || catB(c) === state.brand;
  const base = S.rows30.filter(r => !isNon(r[1]) && passB(r[1]));
  const isToko = id => DB.outletJenis[id] === 'Toko';
  const inScope = id => state.store === 'all' || id === state.store;      
  const allScope = state.store === 'all';
  const T = stockAgg(base.filter(r => inScope(r[0])), hpp);
  const Ts = stockAgg(base.filter(r => inScope(r[0]) && isToko(r[0])), hpp), Td = stockAgg(base.filter(r => inScope(r[0]) && !isToko(r[0])), hpp);
  const cover = a => (a.jual > 0 ? Math.max(0, a.akhir) / (a.jual / days) : null);
  const st = a => (a.jual + Math.max(0, a.akhir) > 0 ? a.jual / (a.jual + Math.max(0, a.akhir)) : null);
  const coverTxt = a => { const c = cover(a); return c == null ? (a.akhir > 0 ? '<span class="muted">tidak terjual</span>' : '—') : num(c) + ' hari'; };
  const per = fmtDate(S.from) + ' – ' + fmtDate(S.to);
  let html = info + 'Pergerakan stok ' + days + ' hari terakhir (' + per + ') dari Moka, ' + (allScope ? 'semua toko + DC' : esc(storeName(state.store))) + '. Gudang Defect, plastik kemasan, jasa DTF, dan item non_produk lain tidak dihitung.</span></div>';
  html += '<div class="grid g-kpi">';
  html += kpi(allScope ? 'Total stok (toko + DC)' : 'Stok', '', num(T.akhir) + ' pcs', ['Nilai estimasi ' + rpS(T.val), allScope ? 'Toko ' + num(Ts.akhir) + ' · DC ' + num(Td.akhir) + ' pcs' : 'Awal periode ' + num(T.awal) + ' pcs']);
  html += kpi('Terjual ' + days + ' hari', '', num(T.jual) + ' pcs', ['Rata-rata ' + num(T.jual / days) + ' pcs per hari']);
  html += kpi('Stok cukup untuk', '', cover(T) == null ? '—' : num(cover(T)) + ' hari', ['Pada kecepatan jual ' + days + ' hari terakhir']);
  html += kpi('Sell-through ' + days + ' hari', '', pct(st(T)), ['Terjual ÷ (terjual + stok akhir)']);
  html += '</div><div class="grid g-kpi">';
  html += allScope ? kpi('Barang masuk (PO ke DC)', '', num(T.po) + ' pcs', ['Dikirim DC ke toko: ' + num(Ts.tr) + ' pcs']) : kpi('Stok masuk', '', num(T.tr + T.po) + ' pcs', ['Transfer bersih ' + num(T.tr) + (T.po ? ' · PO ' + num(T.po) : '')]);
  html += kpi('Retur & penyesuaian', '', (T.adj >= 0 ? '+' : '') + num(T.adj) + ' pcs', ['Barang refund yang kembali ke stok dan stock opname']);
  html += kpi('Habis tapi masih laku', '', num(Ts.hl) + ' item', ['Di toko: stok akhir 0 atau minus, terjual dalam ' + days + ' hari', Ts.minus ? '<span class="pill warn">' + ICON.warn + num(Ts.minus) + ' item stok minus</span>' : '']);
  html += kpi('Tidak terjual ' + days + ' hari', '', num(Ts.tl) + ' item', ['Di toko: masih ada stok, nol penjualan']);
  html += '</div>';

  
  const ids = [...new Set(base.map(r => r[0]))].filter(inScope);
  const stores = ids.filter(isToko).map(id => ({ id, a: stockAgg(base.filter(r => r[0] === id), hpp) })).sort((x, y) => y.a.akhir - x.a.akhir);
  const gud = ids.filter(id => !isToko(id)).map(id => ({ id, a: stockAgg(base.filter(r => r[0] === id), hpp) })).sort((x, y) => y.a.akhir - x.a.akhir);
  const oName = id => esc(storeOf(id) ? storeName(id) : (DB.outletNames[id] || id));
  const row = (name, a) => '<tr><td class="name">' + name + '</td><td class="r">' + num(a.awal) + '</td><td class="r">' + num(a.tr + a.po) + '</td><td class="r">' + num(a.jual) + '</td><td class="r">' + (a.adj >= 0 ? '+' : '') + num(a.adj) + '</td><td class="r"><b>' + num(a.akhir) + '</b></td><td class="r">' + rpS(a.val) + '</td><td class="r">' + coverTxt(a) + '</td><td class="r">' + pct(st(a)) + '</td><td class="r">' + num(a.hl) + '</td><td class="r">' + num(a.tl) + '</td></tr>';
  const totRow = (label, a) => '<tr class="tot"><td>' + label + '</td><td class="r">' + num(a.awal) + '</td><td class="r">' + num(a.tr + a.po) + '</td><td class="r">' + num(a.jual) + '</td><td class="r">' + (a.adj >= 0 ? '+' : '') + num(a.adj) + '</td><td class="r">' + num(a.akhir) + '</td><td class="r">' + rpS(a.val) + '</td><td class="r">' + coverTxt(a) + '</td><td class="r">' + pct(st(a)) + '</td><td class="r">' + num(a.hl) + '</td><td class="r">' + num(a.tl) + '</td></tr>';
  let body = stores.map(x => row(storeOf(x.id) ? '<button type="button" class="link" data-store-stay="' + esc(x.id) + '">' + oName(x.id) + '</button>' : oName(x.id), x.a)).join('');
  if (stores.length > 1) body += totRow('Total toko', Ts);
  if (gud.length) {
    body += '<tr class="sep"><td colspan="11">Gudang distribusi</td></tr>';
    gud.forEach(x => {
      body += '<tr><td class="name">' + oName(x.id) + '</td><td class="r">' + num(x.a.awal) + '</td><td class="r">' + num(x.a.po) + ' PO<span class="sub-v">' + (x.a.tr >= 0 ? '+' : '') + num(x.a.tr) + ' transfer</span></td><td class="r">' + num(x.a.jual) + '</td><td class="r">' + (x.a.adj >= 0 ? '+' : '') + num(x.a.adj) + '</td><td class="r"><b>' + num(x.a.akhir) + '</b></td><td class="r">' + rpS(x.a.val) + '</td><td class="r muted" colspan="4">stok cadangan untuk dikirim ke toko</td></tr>';
    });
    if (stores.length) body += totRow('Total toko + DC', T);
  }
  html += card('Pergerakan stok per outlet · ' + days + ' hari', 'Awal + masuk − terjual ± retur/penyesuaian = akhir. Di total toko + DC, transfer DC → toko saling menghapus sehingga masuk = PO. Klik nama toko untuk memfilter', '', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Awal</th><th class="r">Masuk</th><th class="r">Terjual</th><th class="r">Retur/adj.</th><th class="r">Akhir</th><th class="r">Nilai est.</th><th class="r">Cukup untuk</th><th class="r">Sell-through</th><th class="r">Habis tapi laku</th><th class="r">Tidak terjual</th></tr></thead><tbody>' + body + '</tbody></table></div>');

  
  const scoped = base.filter(r => inScope(r[0]));
  const byKey = new Map();
  scoped.forEach(r => { const k = state.brand === 'all' ? catB(r[1]) : r[1]; (byKey.get(k) || byKey.set(k, []).get(k)).push(r); });
  const grp = [...byKey.entries()].map(([k, list]) => ({ k, a: stockAgg(list, hpp) })).filter(x => x.a.akhir > 0 || x.a.jual > 0).sort((x, y) => y.a.akhir - x.a.akhir).slice(0, state.brand === 'all' ? 20 : 25);
  const lab = k => { const b = brandOf(k); return state.brand === 'all' && b ? bLabel(b) : esc(k); };
  html += card('Stok per ' + (state.brand === 'all' ? 'brand' : 'kategori · ' + esc(state.brand)) + (allScope ? ' · toko + DC' : ' · ' + oName(state.store)), 'Diurutkan dari stok akhir terbesar; cukup untuk = stok akhir ÷ rata-rata terjual per hari', '',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + (state.brand === 'all' ? 'Brand' : 'Kategori') + '</th><th class="r">Akhir</th><th class="r">Porsi stok</th><th class="r">Nilai est.</th><th class="r">Terjual ' + days + ' hari</th><th class="r">Cukup untuk</th><th class="r">Sell-through</th></tr></thead><tbody>' +
    (grp.map(x => '<tr><td class="name">' + lab(x.k) + '</td><td class="r"><b>' + num(x.a.akhir) + '</b></td><td class="r">' + pct(T.akhir > 0 ? Math.max(0, x.a.akhir) / T.akhir : null) + '</td><td class="r">' + rpS(x.a.val) + '</td><td class="r">' + num(x.a.jual) + '</td><td class="r">' + coverTxt(x.a) + '</td><td class="r">' + pct(st(x.a)) + '</td></tr>').join('') || '<tr><td colspan="7" class="empty">Tidak ada stok.</td></tr>') + '</tbody></table></div>');

  
  const M = (S.rowsM || []).filter(r => inScope(r[1]) && (state.brand === 'all' || r[2] === state.brand));
  const months = [...new Set((S.rowsM || []).map(r => r[0]))].sort();
  if (months.length >= 2) {
    const sumM = (m, i) => M.filter(r => r[0] === m).reduce((a, r) => a + r[i], 0);
    const akhir = months.map(m => sumM(m, 8)), jual = months.map(m => sumM(m, 5));
    html += card('Stok akhir dan penjualan per bulan', 'Pcs, ' + (allScope ? 'toko + DC' : oName(state.store)) + (state.brand === 'all' ? '' : ' · ' + esc(state.brand)) + '. Stok akhir = posisi di hari terakhir bulan', '',
      '<div class="legend"><span><i style="background:var(--series-1)"></i>Stok akhir</span><span><i style="background:var(--series-2)"></i>Terjual</span></div><div class="chart" id="ch-stok-m"></div>');
    after.push(() => lineChart(document.getElementById('ch-stok-m'), { height: 240, labels: months, aria: 'Stok akhir dan penjualan per bulan', fmt: v => nf0.format(Math.round(v)) + ' pcs', xFmt: m => BULAN[+m.slice(5, 7) - 1] + ' ' + m.slice(2, 4), tipTitle: m => BULAN_PANJANG[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4), series: [
      { name: 'Stok akhir', values: akhir, color: 'var(--series-1)', width: 2.2, endpoint: true },
      { name: 'Terjual', values: jual, color: 'var(--series-2)', width: 2 }
    ] }));
  } else {
    html += card('Stok akhir dan penjualan per bulan', '', '', '<div class="empty">Histori stok bulanan sedang ditarik otomatis setiap jam (tersedia ' + months.length + ' bulan). Grafik muncul setelah ada minimal 2 bulan.</div>');
  }

  
  const items = (S.items || []).filter(x => inScope(x[1]) && isToko(x[1]) && passB(x[3]));
  const showStore = state.store === 'all';
  const lst = (jenis, sorter, cols) => items.filter(x => x[0] === jenis).sort(sorter).slice(0, 15);
  const th = c => '<th' + (c.r ? ' class="r"' : '') + '>' + c.h + '</th>';
  const tbl = (arr, cols) => '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + cols.map(th).join('') + '</tr></thead><tbody>' + (arr.map(x => '<tr>' + cols.map(c => '<td' + (c.r ? ' class="r"' : '') + '>' + c.v(x) + '</td>').join('') + '</tr>').join('') || '<tr><td colspan="' + cols.length + '" class="empty">Tidak ada.</td></tr>') + '</tbody></table></div>';
  const cItem = { h: 'Item', v: x => '<span class="name">' + esc(x[2]) + '</span><span class="sub-v">' + esc(x[3]) + '</span>' }, cStore = { h: 'Toko', v: x => esc(storeName(x[1])) };
  const withS = arr => (showStore ? [cItem, cStore] : [cItem]).concat(arr);
 
  if (CONFIG.mode === 'moka' && !TSD.loaded && !TSD.loading) loadTS();
  const posC = posCols(true).map(c => ({ h: c.h, r: c.r, v: x => c.v(stockPos(x[2], x[1])) }));
  html += card('Habis tapi masih laku', 'Stok akhir 0 atau minus padahal terjual dalam ' + days + ' hari: prioritas kirim ulang. WIP & OD dari TRACKING VENDOR, OH dari stok Moka', '', tbl(lst('habis_laku', (a, b) => b[5] - a[5]), withS([{ h: 'Terjual', r: 1, v: x => num(x[5]) }, { h: 'Stok', r: 1, v: x => num(x[4]) }].concat(CONFIG.mode === 'moka' ? posC : []))));
  html += '<div class="grid g-1-1">';
  html += card('Tidak terjual ' + days + ' hari', 'Masih ada stok tetapi nol penjualan: kandidat dipindah, didiskon, atau ditarik', '', tbl(lst('tidak_laku', (a, b) => b[4] - a[4]), withS([{ h: 'Stok', r: 1, v: x => num(x[4]) }])));
  html += card('Stok berlebih', 'Cukup untuk lebih dari ' + (S.overDays || 90) + ' hari pada kecepatan jual saat ini', '', tbl(lst('stok_lebih', (a, b) => b[4] - a[4]), withS([{ h: 'Stok', r: 1, v: x => num(x[4]) }, { h: 'Terjual', r: 1, v: x => num(x[5]) }, { h: 'Cukup', r: 1, v: x => num(x[6]) + ' hari' }])));
  html += '</div>';
 
  const unm = [...new Set(S.rows30.filter(r => !isNon(r[1]) && catB(r[1]) === 'Belum dipetakan' && r[7] > 0).map(r => r[1]))];
  html += info + 'Stok DC ikut dihitung; Gudang Defect tidak. Masuk = transfer bersih dari DC/toko lain + PO. Terjual = pcs keluar karena penjualan; barang refund kembali ke stok lewat kolom Retur/adj. Nilai = estimasi stok akhir × HPP rata-rata per pcs kategori 90 hari terakhir; kategori tanpa HPP (mis. REJECT) tidak dinilai. Daftar item dibatasi 25 item per toko per daftar.' + (unm.length ? ' Kategori stok yang belum punya brand (isi di sheet Kategori): ' + unm.map(esc).join(', ') + '.' : '') + '</span></div>';
  return html;
}
function cardMokaRecon(){
  const P = periods(), all = { store: 'all', brand: 'all' }, T = DB.today && DB.today.date === addDays(ASOF, 1) ? DB.today : null;
  const m = groupSales(P.mtd, all, x => x.store), y = groupSales(P.ytd, all, x => x.store);
  const tday = new Map(T ? T.rows.map(r => [r[0], r[4]]) : []);
  const rows = MASTER.stores.slice().sort((a, b) => ((y.get(b.id) || {}).net || 0) - ((y.get(a.id) || {}).net || 0));
  const tot = k => rows.reduce((a, s) => a + ((k.get(s.id) || {}).net || 0), 0);
  const tT = rows.reduce((a, s) => a + (tday.get(s.id) || 0), 0);
  const body = rows.map(s => '<tr><td class="name">' + esc(storeName(s.id)) + (s.nonToko ? ' <span class="pill neutral">Non-toko</span>' : '') + '</td><td class="r">' + rp((m.get(s.id) || {}).net || 0) + '</td><td class="r">' + rp((y.get(s.id) || {}).net || 0) + '</td><td class="r">' + (T ? rp(tday.get(s.id) || 0) : '—') + '</td></tr>').join('') +
    '<tr class="tot"><td>Semua outlet</td><td class="r">' + rp(tot(m)) + '</td><td class="r">' + rp(tot(y)) + '</td><td class="r">' + (T ? rp(tT) : '—') + '</td></tr>';
  const how = 'Penjualan bersih dashboard = penjualan kotor − diskon − refund dari laporan Moka, per outlet, <b>sampai kemarin</b>, termasuk DC. Untuk mencocokkan di Back Office Moka: pilih <b>semua outlet</b> dan tanggal <b>' + fmtDate(P.mtd.from) + ' – ' + fmtDate(ASOF) + '</b> (jangan sampai hari ini). Bila Moka memakai rentang sampai hari ini, tambahkan kolom Hari ini. Transaksi yang dibatalkan atau baru tersinkron dari kasir setelah jam pembaruan baru masuk di pembaruan berikutnya (koreksi otomatis 06.00, 12.00, 18.00 WITA). Pembaruan terakhir: ' + esc(DB.meta.generatedAt || '—') + '.';
  return card('Cocokkan dengan Moka', 'Penjualan bersih per outlet, rupiah penuh', '', '<div class="kpi-s" style="display:block;margin-bottom:10px">' + how + '</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Outlet</th><th class="r">MTD s.d. ' + fmtDateShort(ASOF) + '</th><th class="r">YTD s.d. ' + fmtDateShort(ASOF) + '</th><th class="r">Hari ini' + (T ? ' s.d. ' + esc(T.time) : '') + '</th></tr></thead><tbody>' + body + '</tbody></table></div>');
}
function cardStockStatus(){
  const S = DB.stock;
  if (!S || !S.ready) return card('Stok', 'Moka inventory item summaries', '', '<div class="kpi-s"><span class="pill neutral">Belum ditarik</span> Jalankan menu <b>Tarik ringkasan stok sekarang</b> di Google Sheet.</div>');
  const months = [...new Set((S.rowsM || []).map(r => r[0]))].sort();
  return card('Stok', 'Moka inventory item summaries, diperbarui otomatis tiap pagi', '', '<div class="kpi-s"><span class="pill good">' + ICON.good + 'Tersedia</span> Ringkasan ' + fmtDate(S.from) + ' – ' + fmtDate(S.to) + ' · histori bulanan ' + months.length + ' bulan' + (months.length ? ' (' + months[0] + ' s.d. ' + months[months.length - 1] + ')' : '') + '.</div>');
}

 
function cardPeriodSummary(f){
  const R = periodRange(state.period), C = compareRange(state.period), Y1 = lyRange(state.period), Y2 = { from: shiftYear(R.from, -2), to: shiftYear(R.to, -2) };
  const s = sumSales(R, f), c = sumSales(C, f), y1 = sumSales(Y1, f), y2 = sumSales(Y2, f), brandAll = f.brand === 'all';
  const t = brandAll ? sumTx(R, f) : null, tc = brandAll ? sumTx(C, f) : null, tg = sumTarget(R, f);
  const old = dataOldest(), yl = d => d.slice(0, 4), part = r => (old > r.from ? ' <span class="pill warn">' + ICON.warn + 'data mulai ' + fmtDate(old) + '</span>' : '');
  const head = '<div class="kpi-s" style="display:block;margin:-4px 0 10px">' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + ' · ' + rangeDays(R) + ' hari · ' + (state.store === 'all' ? 'semua toko' : esc(storeName(state.store))) + (brandAll ? '' : ' · brand ' + esc(state.brand)) + '</div>';
  let k = '<div class="grid g-kpi">';
  k += kpi('Penjualan bersih', '1.1', rpS(s.net), [dlt(growth(s.net, c.net)) + ' ' + compareLabel(state.period), dlt(growth(s.net, y1.net)) + ' vs ' + yl(Y1.from) + ' (' + rpS(y1.net) + ')' + part(Y1), dlt(growth(s.net, y2.net)) + ' vs ' + yl(Y2.from) + ' (' + rpS(y2.net) + ')' + part(Y2)]);
  k += kpi('Target periode ini', '1.3', tg ? pct(s.net / tg) : '—', tg ? ['Target ' + rpS(tg), pill(s.net / tg)] : ['Target belum diisi untuk periode ini']);
  k += kpi('Nota & rata-rata per nota', '1.9', brandAll ? num(t.nota) : '—', brandAll ? ['Rata-rata ' + rpS(t.nota ? s.net / t.nota : null) + ' per nota', dlt(growth(t.nota, tc.nota)) + ' nota ' + compareLabel(state.period)] : ['Pilih "Semua brand": nota tercatat per toko']);
  k += kpi('Pcs & laba kotor', '1.7', num(s.pcs) + ' pcs', ['Laba kotor ' + rpS(s.gp) + ' · margin ' + pct(s.net ? s.gp / s.net : null), 'Kotor ' + rpS(s.gross) + ' · diskon ' + pct(s.gross ? s.disc / s.gross : null) + ' · refund ' + pct(s.gross ? s.refund / s.gross : null)]);
  k += '</div>';
  return '<div class="sec-h"><h2>Ringkasan ' + esc(periodLabel(state.period)) + '</h2>' + head + '</div>' + k;
}
 
function cardThreeYears(f){
  const R = periodRange(state.period), Y1 = lyRange(state.period), Y2 = { from: shiftYear(R.from, -2), to: shiftYear(R.to, -2) };
  const ys = [R.to.slice(0, 4), Y1.to.slice(0, 4), Y2.to.slice(0, 4)];
  const old = dataOldest();
  const grp = keyFn => [R, Y1, Y2].map(r => groupSales(r, f, keyFn));
  const row = (label, v, extra) => '<tr' + (extra || '') + '><td class="name">' + label + '</td>' + v.map(x => '<td class="r">' + (x ? rpS(x) : '—') + '</td>').join('') + '<td class="r">' + (v[1] ? dlt(growth(v[0], v[1])) : '<span class="muted">—</span>') + '</td><td class="r">' + (v[2] ? dlt(growth(v[0], v[2])) : '<span class="muted">—</span>') + '</td></tr>';
  const tot = [R, Y1, Y2].map(r => sumSales(r, f).net);
  let body = row('<b>Total</b>', tot, ' class="em"');
  if (f.brand === 'all') {
    const g = grp(x => x.brand);
    activeBrands().filter(b => CONFIG_BRANDS.indexOf(b.id) >= 0 || CONFIG.mode !== 'moka').forEach(b => { body += row(swb(b) + ' ' + esc(b.name), g.map(m => (m.get(b.id) || { net: 0 }).net)); });
  }
  const gs = grp(x => x.store);
  const st = storesForBrand(state.brand).filter(x => state.store === 'all' || x.id === state.store).map(x => ({ x, v: gs.map(m => (m.get(x.id) || { net: 0 }).net) })).filter(r => r.v.some(Boolean)).sort((a, b) => b.v[0] - a.v[0]);
  if (st.length > 1 || state.store !== 'all') body += '<tr><td colspan="6" class="sub-h">Per toko</td></tr>' + st.map(r => row(esc(storeName(r.x.id)) + (typeof akaOf === 'function' ? akaOf(r.x.id) : ''), r.v)).join('');
  const note = old > Y2.from ? '<div class="kpi-s" style="display:block;margin-top:8px">Data tersimpan mulai ' + fmtDate(old) + ', jadi ' + ys[2] + (old > Y1.from ? ' dan ' + ys[1] : '') + ' belum lengkap.</div>' : '';
  return card('Penjualan ' + ys.join(' vs ') + ' · ' + periodLabel(state.period), 'Tanggal yang sama tiap tahun: ' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + ' vs ' + fmtDate(Y1.from) + (Y1.from !== Y1.to ? ' – ' + fmtDate(Y1.to) : '') + ' vs ' + fmtDate(Y2.from) + (Y2.from !== Y2.to ? ' – ' + fmtDate(Y2.to) : '') + '. Toko yang belum buka di tahun pembanding ditandai —', '1.2 · 1.4',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th class="r">' + ys[0] + '</th><th class="r">' + ys[1] + '</th><th class="r">' + ys[2] + '</th><th class="r">vs ' + ys[1] + '</th><th class="r">vs ' + ys[2] + '</th></tr></thead><tbody>' + body + '</tbody></table></div>' + note);
}
 
 
function stWin(){
  const p = state.period;
  return { w: p === 'custom' ? 'custom' : p === 'kemarin' ? 'day' : p === 'ytd' ? 'ytd' : 'mtd', cw: p === 'custom' ? 'customP' : p === 'kemarin' ? 'day7' : p === 'ytd' ? 'lyYtd' : 'lm' };
}
/* ===================== MENU SALES TYPE =====================
   Data: DB.stype.win[w] = baris [toko, brand, sales type, bersih, nota] (ditarik bersama data pelanggan dari Moka).
   - Kartu ringkas (KPI) mengikuti filter brand + toko.
   - "Semua sales type": setiap sales type tampil satu baris (tanpa digabung "Lainnya"); klik baris untuk rincian per toko & brand.
   - "Sales type × toko": semua sales type × semua toko; toko yang dipilih di filter utama ditebalkan. */
function stpAgg_(rows, brand){
  const byT = new Map();
  (rows || []).forEach(r => {
    if (brand !== 'all' && r[1] !== brand) return;
    const t = r[2], s = String(r[0]);
    const o = byT.get(t) || { net: 0, nota: 0, st: new Map(), br: new Map() };
    o.net += r[3]; o.nota += r[4];
    const so = o.st.get(s) || { net: 0, nota: 0 }; so.net += r[3]; so.nota += r[4]; o.st.set(s, so);
    o.br.set(r[1], (o.br.get(r[1]) || 0) + r[3]);
    byT.set(t, o);
  });
  return byT;
}
function stpSub_(o, store){ if (!o) return { net: 0, nota: 0 }; if (store === 'all') return { net: o.net, nota: o.nota }; return o.st.get(String(store)) || { net: 0, nota: 0 }; }
function pageSalesType(){
  const ttl = 'Sales type · ' + periodLabel(state.period);
  if (CONFIG.mode !== 'moka') return card(ttl, '', '', '<div class="empty">Menu ini membutuhkan koneksi Moka (sales type per nota).</div>');
  const T = DB.stype;
  if (!T || !T.ready) return card(ttl, 'Sales type per baris nota di Moka', '1.8', '<div class="empty">Belum ada. Data ini ikut ditarik bersama data pelanggan: di Google Sheet jalankan menu <b>Dashboard Moka → Tarik data pelanggan sekarang</b>, lalu muat ulang halaman ini.</div>');
  if (!rangeReady()) return card(ttl, 'Sales type per baris nota di Moka', '1.8', rangeWait());
  const f = filt(), { w, cw } = stWin(), okC = !!T.ok[cw], sel = f.store !== 'all' ? String(f.store) : '';
  const cur = stpAgg_(T.win[w], f.brand), cmp = stpAgg_(T.win[cw], f.brand);
  const cmpLbl = compareLabel(state.period);
  // daftar sales type (termasuk yang berjalan di pembanding tetapi tidak di periode ini)
  const names = new Set([...cur.keys()].concat(okC ? [...cmp.keys()] : []));
  const list = [...names].map(t => {
    const c = cur.get(t), p = cmp.get(t), a = stpSub_(c, f.store), b = stpSub_(p, f.store);
    const nToko = c ? [...c.st.values()].filter(v => v.net || v.nota).length : 0;
    return { t, net: a.net, nota: a.nota, pNet: b.net, nToko, c, p };
  }).filter(x => x.net || x.nota || x.pNet).sort((a, b) => b.net - a.net || b.pNet - a.pNet);
  const tot = list.reduce((s, x) => s + x.net, 0), totN = list.reduce((s, x) => s + x.nota, 0), totP = list.reduce((s, x) => s + x.pNet, 0);
  const run = list.filter(x => x.net || x.nota), baru = okC ? run.filter(x => !x.pNet) : [], stop = okC ? list.filter(x => !x.net && !x.nota && x.pNet) : [];
  const top = run[0];
  const scope = (sel ? esc(storeName(sel)) : 'semua toko') + (f.brand !== 'all' ? ' · brand ' + esc(f.brand) : '');
 
  const notes = [];
  if (!T.ok[w]) notes.push('<span class="pill warn">' + ICON.warn + 'Belum lengkap</span> transaksi periode ini masih ditarik (tersedia sejak ' + fmtDate(T.oldest) + ')');
  if (!okC) notes.push('pembanding ' + cmpLbl.replace('vs ', '') + ' belum lengkap: pertumbuhan, status Baru dan Tidak berjalan belum ditampilkan');
  const sales = sumSales(periodRange(state.period), f).net;
  if (T.ok[w] && sales && Math.abs(tot - sales) > Math.max(1000, sales * 0.001)) notes.push('total sales type ' + rpS(tot) + ' vs penjualan ' + rpS(sales) + ' (selisih dari nota retur / item tanpa sales type)');
 
  let html = notes.length ? '<div class="note"><span>' + notes.join(' · ') + '</span></div>' : '';
 
  // ---------- KPI ----------
  html += '<div class="grid g-kpi">';
  html += kpi('Penjualan semua sales type', '1.8', rpS(tot), [okC ? dlt(growth(tot, totP), cmpLbl) : '<span class="muted">pembanding belum lengkap</span>', scope]);
  html += kpi('Sales type berjalan', '', num(run.length) + ' <span class="muted" style="font-size:15px;font-weight:600">program</span>', [okC ? num(baru.length) + ' baru · ' + num(stop.length) + ' tidak berjalan lagi (' + esc(cmpLbl) + ')' : '—']);
  html += kpi('Sales type terbesar', '', top ? '<span style="font-size:18px">' + esc(top.t) + '</span>' : '—', top ? [rpS(top.net) + ' · ' + pct(tot ? top.net / tot : null) + ' dari total'] : []);
  html += kpi('Nota & rata-rata per nota', '', num(totN) + ' <span class="muted" style="font-size:15px;font-weight:600">nota</span>', ['AOV ' + (totN ? rpS(tot / totN) : '—') + ' · satu nota bisa memuat lebih dari satu sales type']);
  html += '</div>';
 
  // ---------- Semua sales type ----------
  const open = state.stOpen || (state.stOpen = {});
  const mx = Math.max(1, ...run.map(x => x.net));
  const stat = x => !okC ? '' : (!x.net && !x.nota) ? '<span class="pill bad">Tidak berjalan</span>' : !x.pNet ? '<span class="pill info">Baru</span>' : '';
  const detail = x => {
    const rows = x.c ? [...x.c.st.entries()].filter(([, v]) => v.net || v.nota).sort((a, b) => b[1].net - a[1].net) : [];
    const pSt = x.p ? x.p.st : new Map();
    const stopSt = okC && x.p ? [...pSt.entries()].filter(([s, v]) => v.net && !(x.c && x.c.st.get(s) && x.c.st.get(s).net)).map(([s]) => esc(storeName(s))) : [];
    const brs = x.c ? [...x.c.br.entries()].filter(([, v]) => v).sort((a, b) => b[1] - a[1]) : [];
    const progTot = x.c ? x.c.net : 0;
    const t = rows.map(([s, v]) => { const pv = (pSt.get(s) || {}).net; return '<tr' + (s === sel ? ' class="st-sel"' : '') + '><td class="name">' + esc(storeName(s)) + '</td><td class="r">' + rpS(v.net) + '</td><td class="r">' + pct(progTot ? v.net / progTot : null) + '</td><td class="r">' + num(v.nota) + '</td><td class="r">' + (v.nota ? rpS(v.net / v.nota) : '—') + '</td><td class="r">' + (okC ? dlt(growth(v.net, pv)) : '—') + '</td></tr>'; }).join('');
    return '<tr class="stp-det"><td colspan="9"><div class="stp-in">' +
      '<div class="kpi-s" style="margin-bottom:6px"><b>' + esc(x.t) + '</b> berjalan di ' + num(rows.length) + ' toko' + (brs.length ? ' · brand: ' + brs.map(([b, v]) => esc(b) + ' ' + pct(progTot ? v / progTot : null)).join(', ') : '') + (stopSt.length ? ' · tidak berjalan lagi di: ' + stopSt.join(', ') : '') + (sel ? ' · toko filter ditebalkan' : '') + '</div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Bersih</th><th class="r">Porsi program</th><th class="r">Nota</th><th class="r">Rata-rata/nota</th><th class="r">' + esc(cmpLbl) + '</th></tr></thead><tbody>' + t + '</tbody></table></div>' : '<div class="empty">Tidak ada transaksi di periode ini.</div>') +
      '</div></td></tr>';
  };
  const rowsHtml = list.map(x => {
    const isOpen = !!open[x.t];
    return '<tr class="stp-row" data-stp="' + esc(x.t) + '" data-n="' + esc(x.t.toUpperCase()) + '" tabindex="0" aria-expanded="' + isOpen + '"><td class="name"><span class="stp-car">' + (isOpen ? '▾' : '▸') + '</span>' + esc(x.t) + '<div class="track-s"><i style="width:' + (Math.max(0, x.net) / mx * 100).toFixed(1) + '%"></i></div></td>' +
      '<td class="r">' + rpS(x.net) + '</td><td class="r">' + pct(tot ? x.net / tot : null) + '</td><td class="r">' + num(x.nota) + '</td><td class="r">' + (x.nota ? rpS(x.net / x.nota) : '—') + '</td><td class="r">' + num(x.nToko) + '</td>' +
      '<td class="r">' + (okC ? rpS(x.pNet) : '<span class="muted">—</span>') + '</td><td class="r">' + (okC ? dlt(growth(x.net, x.pNet)) : '<span class="muted">—</span>') + '</td><td>' + stat(x) + '</td></tr>' + (isOpen ? detail(x) : '');
  }).join('');
  html += card('Semua sales type · ' + periodLabel(state.period), 'Setiap program tampil satu baris (' + num(list.length) + ' sales type) · ' + scope + ' · klik baris untuk rincian per toko dan brand', '1.8',
    '<input id="stp-q" type="search" autocomplete="off" placeholder="Cari sales type, mis. FLASH, >12 PCS, DEFECT" value="' + esc(state.stQ || '') + '" aria-label="Cari sales type" class="ps-inp" style="margin-bottom:10px">' +
    '<div class="tbl-wrap"><table class="tbl st-tbl stp-tbl"><thead><tr><th>Sales type</th><th class="r">Bersih</th><th class="r">Porsi</th><th class="r">Nota</th><th class="r">Rata-rata/nota</th><th class="r">Toko</th><th class="r">' + esc(cmpLbl.replace('vs ', '')) + '</th><th class="r">Tumbuh</th><th>Status</th></tr></thead><tbody>' +
    (rowsHtml || '<tr><td colspan="9" class="empty">Belum ada transaksi.</td></tr>') +
    '<tr class="tot"><td>Total</td><td class="r">' + rpS(tot) + '</td><td class="r">100%</td><td class="r">' + num(totN) + '</td><td class="r">' + (totN ? rpS(tot / totN) : '—') + '</td><td></td><td class="r">' + (okC ? rpS(totP) : '') + '</td><td class="r">' + (okC ? dlt(growth(tot, totP)) : '') + '</td><td></td></tr></tbody></table></div>');
 
  // ---------- Matriks sales type × toko ----------
  const stTot = new Map();
  cur.forEach(o => o.st.forEach((v, s) => stTot.set(s, (stTot.get(s) || 0) + v.net)));
  const stores = [...stTot.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const allTot = [...stTot.values()].reduce((a, v) => a + v, 0);
  const types = [...cur.entries()].filter(([, o]) => o.net || o.nota).sort((a, b) => b[1].net - a[1].net);
  const cls = s => s === sel ? ' class="r st-col"' : ' class="r"';
  const mRows = types.map(([t, o]) => '<tr data-n="' + esc(t.toUpperCase()) + '"><td class="name">' + esc(t) + '</td>' + stores.map(s => { const v = o.st.get(s); return '<td' + cls(s) + '>' + (v && (v.net || v.nota) ? rpS(v.net) + '<span class="sub-v">' + num(v.nota) + ' nota</span>' : '<span class="muted">—</span>') + '</td>'; }).join('') +
    '<td class="r"><b>' + rpS(o.net) + '</b><span class="sub-v">' + pct(allTot ? o.net / allTot : null) + '</span></td></tr>').join('');
  html += card('Sales type × toko · ' + periodLabel(state.period), (sel ? 'Filter toko: <b>' + esc(storeName(sel)) + '</b> (kolom ditebalkan) · ' : 'Semua toko · ') + 'nilai bersih dan jumlah nota setiap program di setiap toko' + (f.brand !== 'all' ? ' · brand ' + esc(f.brand) : ''), '1.8',
    stores.length ? '<div class="tbl-wrap"><table class="tbl st-store stp-mx"><thead><tr><th>Sales type</th>' + stores.map(s => '<th' + cls(s) + '>' + esc(storeName(s)) + (s === sel ? ' <span class="pill st-pill">filter</span>' : '') + '</th>').join('') + '<th class="r">Total</th></tr></thead><tbody>' + mRows +
    '<tr class="tot"><td>Total</td>' + stores.map(s => '<td' + cls(s) + '>' + rpS(stTot.get(s)) + '</td>').join('') + '<td class="r">' + rpS(allTot) + '</td></tr></tbody></table></div>' : '<div class="empty">Belum ada transaksi.</div>');
 
  after.push(() => {
    const q = document.getElementById('stp-q');
    const apply = () => { const v = String(state.stQ || '').trim().toUpperCase(); document.querySelectorAll('.stp-tbl tr[data-n], .stp-mx tr[data-n]').forEach(tr => { const hide = v && tr.dataset.n.indexOf(v) < 0; tr.style.display = hide ? 'none' : ''; const nx = tr.nextElementSibling; if (nx && nx.classList.contains('stp-det')) nx.style.display = hide ? 'none' : ''; }); };
    if (q) { q.addEventListener('input', () => { state.stQ = q.value; apply(); }); apply(); }
    const tog = tr => { const k = tr.dataset.stp; if (open[k]) delete open[k]; else open[k] = 1; render(); };
    document.querySelectorAll('.stp-row').forEach(tr => { tr.addEventListener('click', () => tog(tr)); tr.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tog(tr); } }); });
  });
  return html;
}
 
 
const ymOf = d => d.slice(0, 7);
function monthsOfYear(y){ return BULAN.map((_, i) => y + '-' + String(i + 1).padStart(2, '0')); }
function pageTarget(){
  const Y = +ASOF_END.slice(0, 4), months = monthsOfYear(Y), curM = ymOf(ASOF_END), f = { store: state.store, brand: 'all' };
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  if (!DB.targets.some(t => t.d.slice(0, 4) === String(Y))) return info + 'Target ' + Y + ' belum diisi. Buka Google Sheet → menu <b>Dashboard Moka → Isi target toko ' + Y + '</b>, lalu muat ulang halaman ini.</span></div>';
  const tg = new Map(), act = new Map();
  DB.targets.forEach(t => { if (t.d.slice(0, 4) !== String(Y) || !passStore(t, f)) return; const k = t.store + '|' + ymOf(t.d); tg.set(k, (tg.get(k) || 0) + t.target); });
  groupSales({ from: Y + '-01-01', to: ASOF_END }, f, x => x.store + '|' + ymOf(x.d)).forEach((v, k) => act.set(k, v.net));
  const inScope = MASTER.stores.filter(st => state.store === 'all' || st.id === state.store).map(st => st.id);
  const ids = inScope.filter(id => months.some(m => tg.get(id + '|' + m)));
  const noTarget = inScope.filter(id => ids.indexOf(id) < 0 && months.some(m => act.get(id + '|' + m)));
  const get = (map, id, m) => map.get(id + '|' + m) || 0;
  const tYTD = id => months.filter(m => m < curM).reduce((a, m) => a + get(tg, id, m), 0) + sumTarget({ from: curM + '-01', to: ASOF_END }, { store: id, brand: 'all' });
  const aYTD = id => months.filter(m => m <= curM).reduce((a, m) => a + get(act, id, m), 0);
  const tYear = id => months.reduce((a, m) => a + get(tg, id, m), 0);
  const tot = fn => ids.reduce((a, id) => a + fn(id), 0);
  const TY = tot(tYear), TT = tot(tYTD), TA = tot(aYTD), TM = ids.reduce((a, id) => a + get(tg, id, curM), 0), AM = ids.reduce((a, id) => a + get(act, id, curM), 0);
  const tMtd = sumTarget({ from: curM + '-01', to: ASOF_END }, f);
  let html = '<div class="grid g-kpi">';
  html += kpi('Target ' + Y, '', rpS(TY), ['Realisasi s.d. ' + fmtDateShort(ASOF_END) + ': ' + rpS(TA), progress(TY ? TA / TY : null, 'var(--accent)'), pct(TY ? TA / TY : null) + ' dari target setahun']);
  html += kpi('Pencapaian YTD', '1.3', pct(TT ? TA / TT : null), ['Target s.d. ' + fmtDateShort(ASOF_END) + ': ' + rpS(TT), pill(TT ? TA / TT : null)]);
  html += kpi('Pencapaian ' + BULAN_PANJANG[+curM.slice(5) - 1], '1.1', pct(tMtd ? AM / tMtd : null), ['Realisasi ' + rpS(AM) + ' dari target s.d. kemarin ' + rpS(tMtd), 'Target sebulan penuh ' + rpS(TM)]);
  const P = periods(), need = P.remDays > 0 ? Math.max(0, TM - AM) / P.remDays : null;
  html += kpi('Sisa kebutuhan per hari', '1.5', need == null ? '—' : rpS(need), [P.remDays + ' hari tersisa bulan ini', 'Rata-rata 30 hari: ' + rpS(sumSales(P.last30, f).net / 30)]);
  html += '</div>';

  
  html += card('Target vs realisasi per bulan, ' + Y, (state.store === 'all' ? 'Semua toko dengan target' : esc(storeName(state.store))) + '; ' + BULAN_PANJANG[+curM.slice(5) - 1] + ' belum digambar karena masih berjalan (lihat kartu Pencapaian ' + BULAN_PANJANG[+curM.slice(5) - 1] + ')', '1.1 · 1.3', '<div class="legend"><span><i class="dash"></i>Target</span><span><i style="background:var(--accent)"></i>Realisasi</span></div><div class="chart" id="ch-target"></div>');
  const tSer = months.map(m => ids.reduce((a, id) => a + get(tg, id, m), 0)), aSer = months.map(m => (m >= curM ? null : ids.reduce((a, id) => a + get(act, id, m), 0)));
  after.push(() => lineChart(document.getElementById('ch-target'), { labels: months.map((_, i) => i), height: 260, aria: 'Target dan realisasi per bulan', xFmt: i => BULAN[i], tipTitle: i => BULAN_PANJANG[i] + ' ' + Y, series: [
    { name: 'Target', values: tSer, color: 'var(--target)', dash: true, width: 1.6 },
    { name: 'Realisasi', values: aSer, color: 'var(--accent)', width: 2.4, area: true, endpoint: true }
  ] }));

  
  const oldest = CONFIG.mode === 'moka' ? (DB.meta.oldest || '') : '', noHist = m => !!(oldest && monthEnd(m + '-01') < oldest);
  const cellOf = (id, m) => {
    const t = get(tg, id, m), a = get(act, id, m);
    if (noHist(m)) return '<td class="r muted" title="Histori penjualan bulan ini belum ditarik">—</td>';
    if (m > curM) return '<td class="r muted">' + (t ? rpS(t) : '—') + '</td>';
    const base = m === curM ? sumTarget({ from: curM + '-01', to: ASOF_END }, { store: id, brand: 'all' }) : t;
    if (!base) return '<td class="r">' + (a ? rpS(a) : '—') + '</td>';
    const p = a / base;
    return '<td class="r" title="Realisasi ' + rp(a) + ' · target ' + rp(base) + (m === curM ? ' (s.d. kemarin)' : '') + '"><div class="cell-st ' + status(p) + '">' + nf0.format(p * 100) + '%</div><span class="sub-v">' + rpS(a) + '</span></td>';
  };
  const rows = ids.map(id => ({ id, y: tYear(id), t: tYTD(id), a: aYTD(id) })).sort((a, b) => b.y - a.y);
  const body = rows.map(r => '<tr><td class="name">' + esc(storeName(r.id)) + akaOf(r.id) + '</td>' + months.map(m => cellOf(r.id, m)).join('') + '<td class="r"><b>' + rpS(r.y) + '</b></td><td class="r">' + rpS(r.a) + '</td><td class="r"><div class="cell-st ' + status(r.t ? r.a / r.t : null) + '">' + pct(r.t ? r.a / r.t : null) + '</div></td><td class="r">' + rpS(Math.max(0, r.y - r.a)) + '</td></tr>').join('');
  const footCells = months.map(m => { const t = ids.reduce((a, id) => a + get(tg, id, m), 0), a = ids.reduce((x, id) => x + get(act, id, m), 0); if (m > curM) return '<td class="r muted">' + rpS(t) + '</td>'; const base = m === curM ? tMtd : t; return '<td class="r"><b>' + (base ? nf0.format(a / base * 100) + '%' : '—') + '</b><span class="sub-v">' + rpS(a) + '</span></td>'; }).join('');
  html += card('Pencapaian per toko per bulan, ' + Y, 'Persen = realisasi ÷ target (bulan berjalan: ÷ target s.d. kemarin). Hijau ≥ ' + CONFIG.thresholds.green + '%, kuning ≥ ' + CONFIG.thresholds.yellow + '%, merah di bawahnya. Bulan yang belum berjalan menampilkan targetnya', '1.1 · 1.3',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th>' + months.map(m => '<th class="r">' + BULAN[+m.slice(5) - 1] + '</th>').join('') + '<th class="r">Target ' + Y + '</th><th class="r">Realisasi YTD</th><th class="r">Capai YTD</th><th class="r">Sisa target</th></tr></thead><tbody>' + body +
    '<tr class="tot"><td>Total</td>' + footCells + '<td class="r">' + rpS(TY) + '</td><td class="r">' + rpS(TA) + '</td><td class="r">' + pct(TT ? TA / TT : null) + '</td><td class="r">' + rpS(Math.max(0, TY - TA)) + '</td></tr></tbody></table></div>');
  const skip = DB.targetSkipped || [];
  if (oldest && oldest > Y + '-01-01') html += '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>Histori penjualan baru tersedia sejak ' + fmtDate(oldest) + ', jadi realisasi dan pencapaian YTD masih kurang. Angka lengkap setelah histori selesai ditarik.</span></div>';
  const akaIds = ids.filter(id => akaOf(id));
  html += info + 'Target diambil dari sheet Target (per toko, semua brand).' + akaIds.map(id => ' ' + esc(storeName(id)) + ' memakai akun Moka yang sama dengan ' + akaOf(id).replace(/<[^>]+>/g, '').replace(/[()]/g, '').replace('eks ', '').trim() + ', jadi target dan penjualannya digabung.').join('') + ' Target bulan berjalan dipecah per hari mengikuti pola penjualan tanggal yang sama tahun lalu.' + (noTarget.length ? ' Outlet tanpa target tidak ikut dihitung: ' + noTarget.map(id => esc(storeName(id))).join(', ') + '.' : '') + (skip.length ? ' Target tanpa outlet Moka tidak dihitung: ' + skip.map(x => esc(x[0]) + ' (' + rpS(x[1]) + ')').join(', ') + '.' : '') + '</span></div>';
  return html;
}

 
function pagePelangganMoka(){
  const C = DB.cust;
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  if (!C || !C.ready) return info + 'Data pelanggan diambil dari transaksi Moka (ID pelanggan per nota) dan daftar pelanggan Moka.</span></div>' + card('Data pelanggan belum ditarik', '', '', '<div class="empty">Buka Google Sheet → menu <b>Dashboard Moka → Tarik data pelanggan sekarang</b>. Satu kali jalan ±3–4 menit; jalankan beberapa kali atau biarkan jadwal otomatis melanjutkan sampai histori 13 bulan lengkap, lalu muat ulang halaman ini.</div>');
  const so = state.store === 'all' ? '*' : state.store;
  const A = (C.act || []).filter(r => r[1] === so);
  const win = (w, j) => (j ? (C.win[w + '|' + so + '|' + j] || 0) : ['Member', 'Retail', 'Lainnya'].reduce((a, x) => a + (C.win[w + '|' + so + '|' + x] || 0), 0));
  const regw = (w, j) => C.regW[w + '|' + so + '|' + j] || 0;
  const mon = m => C.months.indexOf(m) >= 0;
  const mName = m => BULAN[+m.slice(5) - 1] + ' ' + m.slice(2, 4);
  const cutTxt = '1–' + C.day + ' ' + BULAN[+C.cur.slice(5) - 1];
  const gTxt = (a, b) => dlt(growth(a, b));
  const covd = C.covered || C.months, has = m => covd.indexOf(m) >= 0;
  const WR = C.winReady || {}, hasLm = WR.lm != null ? WR.lm : has(C.lm), hasLy = WR.ly != null ? WR.ly : has(C.ly);
  const curAct = win('cur'), lmAct = win('lm'), lyAct = win('ly');
  const covTxt = covd.length ? 'Histori transaksi lengkap: ' + covd.map(mName).join(', ') + ' (' + covd.length + ' dari ' + C.months.length + ' bulan).' : 'Histori transaksi belum ada bulan yang lengkap.';
  const bk = (C.backM || []).filter(r => r[0] === C.cur), bkN = bk.reduce((a, r) => a + r[2], 0), bkV = bk.reduce((a, r) => a + r[3], 0);
  const drops = (C.drop || []).filter(d => so === '*' || d[3] === so);
  const stopN = drops.filter(d => d[8] === 'Berhenti').length, decN = drops.length - stopN, lost = drops.reduce((a, d) => a + d[9], 0);
  let html = info + 'Sumber: transaksi Moka per nota (ID pelanggan) dan daftar pelanggan Moka. Nama berawalan MK = member (B2B), RT = retail. Telepon dan email tidak ditarik. Pelanggan aktif = pelanggan yang belanja minimal sekali di periode itu.' + ' ' + covTxt + (C.pending ? ' <b>Histori masih ditarik: ±' + num(C.pendingTx || 0) + ' transaksi lagi (±' + nf1.format((C.pendingTx || 0) / 15 / 3600) + ' jam tarik)</b>, angka pembanding bisa berubah. Percepat: di Google Sheet jalankan menu <b>Dashboard Moka → Tarik data pelanggan sekarang</b> berulang (±3.000 transaksi per kali, tidak memakai kuota jadwal).' : '') + '</span></div>';
  html += '<div class="grid g-kpi">';
  html += kpi('Pelanggan aktif ' + cutTxt, '3.1', num(curAct), ['Member ' + num(win('cur', 'Member')) + ' · retail ' + num(win('cur', 'Retail')), hasLm ? gTxt(curAct, lmAct) + ' vs bulan lalu (' + num(lmAct) + ')' : 'Bulan lalu belum lengkap', hasLy ? gTxt(curAct, lyAct) + ' vs tahun lalu (' + num(lyAct) + ')' : 'Tahun lalu belum tersedia']);
  html += kpi('Member baru ' + cutTxt, '3.2', num(regw('cur', 'Member')), ['Retail baru ' + num(regw('cur', 'Retail')), gTxt(regw('cur', 'Member'), regw('lm', 'Member')) + ' vs bulan lalu (' + num(regw('lm', 'Member')) + ')', gTxt(regw('cur', 'Member'), regw('ly', 'Member')) + ' vs tahun lalu (' + num(regw('ly', 'Member')) + ')']);
  const backOk = (C.backMonths || []).indexOf(C.cur) >= 0;
  html += kpi('Ditarik kembali bulan ini', '3.7', backOk ? num(bkN) : '—', backOk ? ['Belanja ' + rpS(bkV), 'Kembali belanja setelah ' + C.rules.gap + '+ bulan tidak belanja'] : ['Butuh ' + (C.rules.gap + 2) + ' bulan histori lengkap']);
  html += kpi('Member mengecil / berhenti', '3.6', C.dropReady ? num(drops.length) : '—', C.dropReady ? ['Berhenti ' + num(stopN) + ' · mengecil ' + num(decN), 'Belanja hilang ±' + rpS(lost) + ' per bulan'] : ['Butuh 9 bulan histori lengkap (tersedia ' + covd.length + ')']);
  html += '</div>';

  
  const months = C.months, val = (m, j, i) => A.filter(r => r[0] === m && (!j || r[2] === j)).reduce((a, r) => a + r[i], 0);
  html += card('Pelanggan aktif per bulan', (so === '*' ? 'Semua toko' : esc(storeName(so))) + '; bulan berjalan s.d. kemarin', '3.1', '<div class="legend"><span><i style="background:var(--series-1)"></i>Member (MK)</span><span><i style="background:var(--series-2)"></i>Retail (RT)</span></div><div class="chart" id="ch-cust"></div>');
  after.push(() => lineChart(document.getElementById('ch-cust'), { labels: months, height: 240, aria: 'Pelanggan aktif per bulan', fmt: v => nf0.format(Math.round(v)), xFmt: m => mName(m), tipTitle: m => BULAN_PANJANG[+m.slice(5) - 1] + ' ' + m.slice(0, 4), series: [
    { name: 'Member', values: months.map(m => (has(m) ? val(m, 'Member', 3) : null)), color: 'var(--series-1)', width: 2.2, endpoint: true },
    { name: 'Retail', values: months.map(m => (has(m) ? val(m, 'Retail', 3) : null)), color: 'var(--series-2)', width: 2 }
  ] }));

  
  if (so === '*') {
    const rowsT = MASTER.stores.map(st => {
      const w = (k, j) => C.win[k + '|' + st.id + '|' + j] || 0, sumW = k => w(k, 'Member') + w(k, 'Retail') + w(k, 'Lainnya');
      const dr = (C.drop || []).filter(d => d[3] === st.id);
      return { st, cur: sumW('cur'), mem: w('cur', 'Member'), ret: w('cur', 'Retail'), lm: sumW('lm'), ly: sumW('ly'), reg: (C.regW['cur|' + st.id + '|Member'] || 0), stop: dr.filter(d => d[8] === 'Berhenti').length, dec: dr.filter(d => d[8] === 'Mengecil').length, lost: dr.reduce((a, d) => a + d[9], 0) };
    }).filter(r => r.cur || r.lm || r.stop || r.dec).sort((a, b) => b.cur - a.cur);
    html += card('Pelanggan per toko · ' + cutTxt, 'Aktif = belanja minimal sekali; pembanding memakai tanggal yang sama bulan lalu dan tahun lalu', '3.1 · 3.2 · 3.6',
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Aktif</th><th class="r">Member</th><th class="r">Retail</th><th class="r">vs bulan lalu</th><th class="r">vs tahun lalu</th><th class="r">Member baru</th><th class="r">Member berhenti</th><th class="r">Member mengecil</th><th class="r">Belanja hilang/bulan</th></tr></thead><tbody>' +
      rowsT.map(r => '<tr><td><button type="button" class="link" data-store-stay="' + esc(r.st.id) + '">' + esc(storeName(r.st.id)) + '</button></td><td class="r"><b>' + num(r.cur) + '</b></td><td class="r">' + num(r.mem) + '</td><td class="r">' + num(r.ret) + '</td><td class="r">' + (hasLm ? gTxt(r.cur, r.lm) : '<span class="muted">—</span>') + '</td><td class="r">' + (hasLy && r.ly ? gTxt(r.cur, r.ly) : '<span class="muted">—</span>') + '</td><td class="r">' + num(r.reg) + '</td><td class="r">' + (C.dropReady ? num(r.stop) : '—') + '</td><td class="r">' + (C.dropReady ? num(r.dec) : '—') + '</td><td class="r">' + (C.dropReady ? rpS(r.lost) : '—') + '</td></tr>').join('') + '</tbody></table></div>');
  }

  
  const brands = activeBrands().filter(b => CONFIG_BRANDS.indexOf(b.id) >= 0);
  html += card('Pelanggan aktif per brand · bulan berjalan', 'Satu pelanggan bisa membeli lebih dari satu brand', '3.1', '<div class="hbars">' + brands.map(b => { const n = C.brandAct[so + '|' + b.id] || 0, mx = Math.max(1, ...brands.map(x => C.brandAct[so + '|' + x.id] || 0)); return '<div class="hb-row"><span class="lbl">' + swb(b) + esc(b.name) + '</span><span class="val">' + num(n) + ' pelanggan</span><div class="track"><i style="width:' + (n / mx * 100).toFixed(1) + '%;background:' + b.color + '"></i></div></div>'; }).join('') + '</div>');

  html += cardTopMembers(C, so) + cardRepeat(C, so) + cardStoreFlows(C, so);

  
  const top = (C.top || []).filter(t => so === '*' || t[3] === so).slice(0, 50);
  html += card('50 pelanggan B2B (member) terbesar', 'Diurutkan dari belanja 12 bulan penuh terakhir (s.d. ' + (C.lastFull ? mName(C.lastFull) : '—') + '). ' + (!C.n12 ? '<b>Histori bulan penuh belum ada</b>: urutan sementara dari data yang sudah ditarik' : 'Rata-rata = belanja ÷ ' + C.n12 + ' bulan' + (C.n12 < 12 ? ' yang sudah ditarik (histori belum 12 bulan)' : '')), '3.4',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Pelanggan</th><th>Kode</th><th>Toko utama</th><th class="r">Belanja ' + (!C.n12 ? 'tersedia' : (C.n12 < 12 ? C.n12 : 12) + ' bln') + '</th><th class="r">Rata-rata/bln</th><th class="r">3 bln terakhir/bln</th><th class="r">MTD</th><th class="r">' + mName(C.ly) + '</th><th>Terakhir belanja</th></tr></thead><tbody>' +
    (top.map((t, i) => { const tr = C.n12 && t[5] ? t[8] / t[5] - 1 : null; return '<tr><td class="muted">' + (i + 1) + '</td><td class="name">' + esc(t[1]) + '</td><td class="mono">' + esc(t[2]) + '</td><td>' + esc(storeName(t[3])) + '</td><td class="r"><b>' + rpS(t[4]) + '</b></td><td class="r">' + (C.n12 ? rpS(t[5]) : '—') + '</td><td class="r">' + (C.n12 ? rpS(t[8]) : '—') + '<span class="sub-v">' + dlt(tr) + '</span></td><td class="r">' + rpS(t[6]) + '</td><td class="r">' + (t[7] == null ? '<span class="muted">belum ada</span>' : t[7] ? rpS(t[7]) : '—') + '</td><td>' + (t[9] ? fmtDate(t[9]) : '—') + '</td></tr>'; }).join('') || '<tr><td colspan="10" class="empty">Belum ada data member.</td></tr>') + '</tbody></table></div>');

  
  const R = C.rules;
  const aggBy = t => (C.dropAgg || []).filter(a => a[0] === t);
  const kodeRows = {}; aggBy('k').forEach(a => { const k = a[1] || '(tanpa kode)'; const o = kodeRows[k] || (kodeRows[k] = { stop: 0, dec: 0, lost: 0 }); if (a[2] === 'Berhenti') o.stop += a[3]; else o.dec += a[3]; o.lost += a[4]; });
  const kodeTbl = Object.keys(kodeRows).sort((a, b) => kodeRows[b].lost - kodeRows[a].lost).slice(0, 12).map(k => '<tr><td class="mono">' + esc(k) + '</td><td class="r">' + num(kodeRows[k].stop) + '</td><td class="r">' + num(kodeRows[k].dec) + '</td><td class="r">' + rpS(kodeRows[k].lost) + '</td></tr>').join('');
  html += '<div class="grid g-2-1">';
  html += card('Member yang belanjanya mengecil atau berhenti', 'Dipantau bila rata-rata belanja 6 bulan sebelumnya ≥ ' + rpS(R.minBase) + '/bulan. Berhenti = tidak belanja ' + R.stopDays + '+ hari; mengecil = rata-rata 3 bulan terakhir < ' + nf0.format(R.drop * 100) + '% dari 6 bulan sebelumnya', '3.6',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pelanggan</th><th>Toko</th><th>Status</th><th class="r">Dulu/bln</th><th class="r">Sekarang/bln</th><th class="r">Hilang/bln</th><th>Terakhir belanja</th></tr></thead><tbody>' +
    (!C.dropReady ? '<tr><td colspan="7" class="empty">Perlu 9 bulan histori transaksi lengkap (6 bulan dasar + 3 bulan terakhir); tersedia ' + covd.length + ' bulan. Terisi otomatis setelah histori selesai ditarik.</td></tr>' : drops.slice(0, 40).map(d => '<tr><td class="name">' + esc(d[1]) + '<span class="sub-v mono">' + esc(d[2]) + '</span></td><td>' + esc(storeName(d[3])) + '</td><td><span class="pill ' + (d[8] === 'Berhenti' ? 'bad' : 'warn') + '">' + d[8] + '</span></td><td class="r">' + rpS(d[4]) + '</td><td class="r">' + rpS(d[5]) + '</td><td class="r"><b>' + rpS(d[9]) + '</b></td><td>' + (d[7] ? fmtDate(d[7]) : '—') + '</td></tr>').join('') || '<tr><td colspan="7" class="empty">Tidak ada member yang memenuhi kriteria.</td></tr>') + '</tbody></table></div>' + (drops.length > 40 ? '<div class="kpi-s" style="margin-top:8px">Menampilkan 40 dari ' + num(drops.length) + ' member, diurutkan dari belanja hilang terbesar.</div>' : ''));
  html += card('Per kode member', 'Kode = kata pertama nama pelanggan di Moka (mis. MK01.11). Bila akhiran kode adalah kode sales, tabel ini = per sales', '3.6',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kode</th><th class="r">Berhenti</th><th class="r">Mengecil</th><th class="r">Hilang/bln</th></tr></thead><tbody>' + (kodeTbl || '<tr><td colspan="4" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += '</div>';

  
  const bm = (C.backMonths || []).slice(-6);
  const bv = (m, j, i) => (C.backM || []).filter(r => r[0] === m && (!j || r[1] === j)).reduce((a, r) => a + r[i], 0);
  const backList = (C.backList || []).filter(b => so === '*' || b[4] === so).slice(0, 30);
  html += '<div class="grid g-1-1">';
  html += card('Pelanggan yang berhasil ditarik kembali', 'Belanja lagi setelah ' + R.gap + ' bulan penuh tidak belanja (semua toko)', '3.7',
    (bm.length ? '' : '<div class="empty">Perlu ' + (C.rules.gap + 2) + ' bulan histori lengkap berturut-turut; tersedia ' + covd.length + '.</div>') + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bulan</th><th class="r">Member</th><th class="r">Retail</th><th class="r">Belanja</th></tr></thead><tbody>' + bm.map(m => '<tr><td>' + mName(m) + (m === C.cur ? ' <span class="muted">(s.d. kemarin)</span>' : '') + '</td><td class="r">' + num(bv(m, 'Member', 2)) + '</td><td class="r">' + num(bv(m, 'Retail', 2)) + '</td><td class="r">' + rpS(bv(m, null, 3)) + '</td></tr>').join('') + '</tbody></table></div>');
  html += card('Member yang kembali, bulan ini dan bulan lalu', 'Diurutkan dari belanja terbesar', '3.7',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pelanggan</th><th>Toko</th><th>Bulan kembali</th><th class="r">Belanja</th><th>Terakhir sebelumnya</th></tr></thead><tbody>' +
    (backList.map(b => '<tr><td class="name">' + esc(b[2]) + '<span class="sub-v mono">' + esc(b[3]) + '</span></td><td>' + esc(storeName(b[4])) + '</td><td>' + mName(b[0]) + '</td><td class="r"><b>' + rpS(b[5]) + '</b></td><td>' + (b[6] ? mName(b[6]) : '—') + '</td></tr>').join('') || '<tr><td colspan="5" class="empty">Belum ada.</td></tr>') + '</tbody></table></div>');
  html += '</div>';

  
  const regs = months.map(m => (C.reg || []).filter(r => r[0] === m && r[1] === so));
  html += card('Pendaftar baru per bulan', 'Dari tanggal daftar di Moka; "sudah belanja" = belanja di bulan daftarnya', '3.2',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bulan</th><th class="r">Member baru</th><th class="r">Member sudah belanja</th><th class="r">Retail baru</th></tr></thead><tbody>' +
    months.map((m, i) => { const g = j => regs[i].filter(r => r[2] === j); return '<tr><td>' + mName(m) + '</td><td class="r">' + num(g('Member').reduce((a, r) => a + r[3], 0)) + '</td><td class="r">' + num(g('Member').reduce((a, r) => a + r[4], 0)) + '</td><td class="r">' + num(g('Retail').reduce((a, r) => a + r[3], 0)) + '</td></tr>'; }).reverse().join('') + '</tbody></table></div>');
  const cv = C.coverage && C.coverage[C.cur];
  html += info + 'Nota dengan data pelanggan bulan ini: ' + (cv && cv[1] ? pct(cv[0] / cv[1]) : '—') + '. Sumber pelanggan baru (toko, iklan, sales) dan program penarikan kembali belum tercatat di Moka, jadi belum bisa dirinci.</span></div>';
  return html;
}

 
function cardTopMembers(C, so){
  const T = C.topMem;
  if (!T) return '';
  const PER = [['wk', 'Minggu ini'], ['lwk', 'Minggu lalu'], ['mtd', 'Bulan ini'], ['lm', 'Bulan lalu']];
  const k = T.periods[state.memPer] ? state.memPer : 'mtd', P = T.periods[k];
  const rng = (a, b) => (a === b ? HARI[dow(a)] + ' ' + fmtDateShort(a) : fmtDateShort(a) + ' – ' + fmtDate(b));
  const seg = '<div class="seg" role="group" aria-label="Periode member terbesar" style="margin-bottom:10px">' + PER.map(([id, l]) => '<button type="button" data-memper="' + id + '" aria-pressed="' + (id === k) + '">' + l + '</button>').join('') + '</div>';
  const rows = ((T.rows[k] || {})[so] || []).slice(0, so === '*' ? 25 : 15);
  const tot = so === '*' ? P.net : rows.reduce((a, r) => a + r[3], 0);
  const top = rows.reduce((a, r) => a + r[3], 0);
  const notes = [rng(P.from, P.to) + ' · dibanding ' + rng(P.pFrom, P.pTo)];
  if (!P.ok) notes.push('<span class="pill warn">' + ICON.warn + 'Belum lengkap</span> transaksi periode ini masih ditarik');
  if (!P.okP) notes.push('periode pembanding belum lengkap');
  if (P.approx) notes.push('sebagian histori lama dihitung rata per hari (perkiraan)');
  const head = '<div class="kpi-s" style="display:block;margin-bottom:8px">' + notes.join(' · ') + '</div>' +
    (so === '*' ? '<div class="kpi-s" style="display:block;margin-bottom:10px"><b>' + num(P.n) + ' member</b> belanja, total <b>' + rpS(P.net) + '</b>. ' + rows.length + ' teratas = ' + pct(tot ? top / tot : null) + ' dari belanja member.</div>' : '');
  const body = rows.map((r, i) => '<tr><td class="muted">' + (i + 1) + '</td><td class="name">' + esc(r[1]) + '</td><td class="mono">' + esc(r[2]) + '</td><td>' + esc(anyOutletName(r[6])) + (r[5] > 1 ? ' <span class="muted">+' + (r[5] - 1) + ' toko</span>' : '') + '</td><td class="r"><b>' + rpS(r[3]) + '</b></td><td class="r">' + num(r[4]) + '</td><td class="r">' + rpS(r[3] / Math.max(1, r[4])) + '</td><td class="r">' + (r[7] ? rpS(r[7]) : '<span class="muted">—</span>') + '</td><td class="r">' + (P.okP ? (r[7] ? dlt(growth(r[3], r[7])) : '<span class="pill neutral">baru/kembali</span>') : '<span class="muted">—</span>') + '</td></tr>').join('');
  return card('Member dengan transaksi terbesar', (so === '*' ? 'Semua toko' : 'Belanja di ' + esc(anyOutletName(so))) + '. Minggu = Senin–Minggu, s.d. kemarin. Belanja = penjualan bersih setelah refund', '3.4',
    seg + head + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Member</th><th>Kode</th><th>Toko utama</th><th class="r">Belanja</th><th class="r">Nota</th><th class="r">Per nota</th><th class="r">Sebelumnya</th><th class="r">Perubahan</th></tr></thead><tbody>' +
    (body || '<tr><td colspan="9" class="empty">Belum ada transaksi member di periode ini.</td></tr>') + '</tbody></table></div>');
}
 
function cardRepeat(C, so){
  const mName = m => BULAN[+m.slice(5) - 1] + ' ' + m.slice(2, 4);
  const rows = C.rep || [];
  if (!rows.length) return card('Repeat order', '', '3.3', '<div class="empty">Perlu minimal 2 bulan histori transaksi lengkap (bulan ini + bulan sebelumnya). Tersedia: ' + ((C.covered || []).map(mName).join(', ') || 'belum ada') + '. Lihat cara mempercepat tarik data di catatan halaman ini.</div>');
  const by = {}; rows.forEach(r => { if (r[1] === 'Tanpa data') return; const a = by[r[0]] || (by[r[0]] = { act: 0, rep: 0, repNet: 0, first: 0, firstNet: 0, multi: 0, multiNet: 0, net: 0, mem: [0, 0], ret: [0, 0] }); a.act += r[2]; a.rep += r[3]; a.repNet += r[4]; a.first += r[5]; a.firstNet += r[6]; a.multi += r[7]; a.multiNet += r[8]; a.net += r[9]; if (r[1] === 'Member') { a.mem[0] += r[2]; a.mem[1] += r[3]; } if (r[1] === 'Retail') { a.ret[0] += r[2]; a.ret[1] += r[3]; } });
  const ms = Object.keys(by).sort().reverse(), m0 = ms[0], x = by[m0], look = (C.repLook || {})[m0] || 0;
  const isCur = m0 === C.cur, lbl = isCur ? '1–' + C.day + ' ' + BULAN[+C.cur.slice(5) - 1] : mName(m0);
  let k = '<div class="grid g-kpi" style="margin-bottom:12px">';
  k += kpi('Pelanggan repeat · ' + lbl, '3.3', num(x.rep), [pct(x.act ? x.rep / x.act : null) + ' dari ' + num(x.act) + ' pelanggan aktif', 'Member ' + pct(x.mem[0] ? x.mem[1] / x.mem[0] : null) + ' · retail ' + pct(x.ret[0] ? x.ret[1] / x.ret[0] : null) + ' repeat']);
  k += kpi('Revenue dari pelanggan repeat', '3.3', rpS(x.repNet), [pct(x.net ? x.repNet / x.net : null) + ' dari belanja pelanggan bernama', 'Rata-rata ' + rpS(x.rep ? x.repNet / x.rep : null) + ' per pelanggan']);
  k += kpi('Belanja ≥2 kali bulan ini', '3.3', num(x.multi), ['Revenue ' + rpS(x.multiNet), pct(x.act ? x.multi / x.act : null) + ' dari pelanggan aktif']);
  k += kpi('Pembeli pertama', '3.2', num(x.first), ['Revenue ' + rpS(x.firstNet), 'Belum pernah belanja dalam ' + look + ' bulan histori']);
  k += '</div>';
  const tb = ms.slice(0, 8).map(m => { const a = by[m]; return '<tr><td>' + mName(m) + (m === C.cur ? ' <span class="muted">(1–' + C.day + ')</span>' : '') + '</td><td class="r">' + num(a.act) + '</td><td class="r"><b>' + num(a.rep) + '</b></td><td class="r">' + pct(a.act ? a.rep / a.act : null) + '</td><td class="r">' + rpS(a.repNet) + '</td><td class="r">' + pct(a.net ? a.repNet / a.net : null) + '</td><td class="r">' + num(a.multi) + '</td><td class="r">' + rpS(a.multiNet) + '</td><td class="r muted">' + ((C.repLook || {})[m] || 0) + ' bln</td></tr>'; }).join('');
  let html = k + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bulan</th><th class="r">Aktif</th><th class="r">Repeat</th><th class="r">% repeat</th><th class="r">Revenue repeat</th><th class="r">% revenue</th><th class="r">Belanja ≥2×</th><th class="r">Revenue ≥2×</th><th class="r">Histori dicek</th></tr></thead><tbody>' + tb + '</tbody></table></div>';
  const ro = {}; (C.repO || []).forEach(r => { if (r[1] === 'Tanpa data') return; const a = ro[r[0]] || (ro[r[0]] = [0, 0, 0, 0, 0, 0]); for (let i = 0; i < 6; i++) a[i] += r[i + 2]; });
  const ids = Object.keys(ro).filter(o => so === '*' || o === so).sort((a, b) => ro[b][5] - ro[a][5]);
  if (ids.length && isCur) html += '<h3 class="sub">Per toko · ' + lbl + '</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Aktif</th><th class="r">Repeat (di toko mana pun)</th><th class="r">Revenue repeat</th><th class="r">% revenue</th><th class="r">Repeat di toko ini</th><th class="r">Revenue</th></tr></thead><tbody>' +
    ids.map(o => { const a = ro[o]; return '<tr><td class="name">' + esc(anyOutletName(o)) + '</td><td class="r">' + num(a[0]) + '</td><td class="r"><b>' + num(a[1]) + '</b> <span class="muted">' + pct(a[0] ? a[1] / a[0] : null) + '</span></td><td class="r">' + rpS(a[2]) + '</td><td class="r">' + pct(a[5] ? a[2] / a[5] : null) + '</td><td class="r">' + num(a[3]) + ' <span class="muted">' + pct(a[0] ? a[3] / a[0] : null) + '</span></td><td class="r">' + rpS(a[4]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  return card('Repeat order & revenue yang kembali', 'Repeat = pelanggan aktif yang sudah pernah belanja di bulan-bulan sebelumnya (dicek sejauh histori yang sudah ditarik, maks. 12 bulan). Revenue repeat = belanja mereka di bulan itu. Nota tanpa nama pelanggan tidak dihitung', '3.3', html);
}
 
function cardStoreFlows(C, so){
  const mName = m => BULAN[+m.slice(5) - 1] + ' ' + m.slice(2, 4);
  const F = C.flowInfo, S = C.flowSum;
  if (!F) return card('Pelanggan belanja di toko mana saja', '', '3.5', '<div class="empty">Perlu minimal 2 bulan penuh histori transaksi yang lengkap. Tersedia: ' + ((C.covered || []).map(mName).join(', ') || 'belum ada') + '.</div>');
  const per = (a, b) => (a === b ? mName(a) : mName(a) + '–' + mName(b));
  const bTxt = per(F.base[0], F.base[1]), rTxt = per(F.recent[0], F.recent[1]);
  const flows = (C.flows || []).filter(f => so === '*' || f[0] === so || f[1] === so);
  const inOut = {}; (C.flows || []).forEach(f => { const a = inOut[f[0]] || (inOut[f[0]] = { in: 0, out: 0, rin: 0, rout: 0 }), b = inOut[f[1]] || (inOut[f[1]] = { in: 0, out: 0, rin: 0, rout: 0 }); a.out += f[2]; a.rout += Math.max(0, f[3] - f[4]); b.in += f[2]; b.rin += Math.max(0, f[6] - f[5]); });
  let k = '<div class="grid g-kpi" style="margin-bottom:12px">';
  k += kpi('Pelanggan aktif · ' + rTxt, '3.5', num(S.cust), ['Belanja ' + rpS(S.net)]);
  k += kpi('Belanja di lebih dari 1 toko', '3.5', num(S.multi), [pct(S.cust ? S.multi / S.cust : null) + ' pelanggan · revenue ' + rpS(S.netMulti), pct(S.net ? S.netMulti / S.net : null) + ' dari belanja pelanggan bernama']);
  k += kpi('Pindah toko utama', '3.5', num(S.move), ['Toko belanja terbesar berubah dari ' + bTxt + ' ke ' + rTxt]);
  k += '</div>';
  const ftb = flows.slice(0, 20).map(f => '<tr><td class="name">' + esc(anyOutletName(f[0])) + ' → ' + esc(anyOutletName(f[1])) + '</td><td class="r"><b>' + num(f[2]) + '</b>' + (f[7] ? ' <span class="muted">(' + num(f[7]) + ' member)</span>' : '') + '</td><td class="r">' + rpS(f[3]) + ' → ' + rpS(f[4]) + '</td><td class="r">' + rpS(f[5]) + ' → ' + rpS(f[6]) + '</td><td class="r"><b>' + rpS(Math.min(Math.max(0, f[3] - f[4]), Math.max(0, f[6] - f[5]))) + '</b></td></tr>').join('');
  let html = k + '<h3 class="sub">Perpindahan toko utama · ' + bTxt + ' → ' + rTxt + '</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dari → ke</th><th class="r">Pelanggan</th><th class="r">Belanja di toko lama</th><th class="r">Belanja di toko baru</th><th class="r">Revenue berpindah ±</th></tr></thead><tbody>' + (ftb || '<tr><td colspan="5" class="empty">Tidak ada perpindahan.</td></tr>') + '</tbody></table></div>';
  const io = Object.keys(inOut).filter(o => so === '*' || o === so).sort((a, b) => (inOut[b].in - inOut[b].out) - (inOut[a].in - inOut[a].out));
  html += '<h3 class="sub">Saldo pelanggan per toko</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Pelanggan masuk</th><th class="r">Pelanggan keluar</th><th class="r">Bersih</th><th class="r">Revenue masuk</th><th class="r">Revenue keluar</th></tr></thead><tbody>' +
    io.map(o => { const x = inOut[o], n = x.in - x.out; return '<tr><td class="name">' + esc(anyOutletName(o)) + '</td><td class="r">' + num(x.in) + '</td><td class="r">' + num(x.out) + '</td><td class="r"><b class="' + (n > 0 ? 'd-up' : n < 0 ? 'd-down' : '') + '">' + (n > 0 ? '+' : '') + num(n) + '</b></td><td class="r">' + rpS(x.rin) + '</td><td class="r">' + rpS(x.rout) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  const mix = (C.mix || []).filter(r => so === '*' || r[0] === so).sort((a, b) => b[1] - a[1]);
  html += '<h3 class="sub">Pelanggan toko yang juga belanja di toko lain · ' + rTxt + '</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Pelanggan</th><th class="r">Juga di toko lain</th><th class="r">Belanja mereka di toko ini</th><th class="r">… di toko lain</th><th>Toko lain terbesar</th></tr></thead><tbody>' +
    mix.map(r => '<tr><td class="name">' + esc(anyOutletName(r[0])) + '</td><td class="r">' + num(r[1]) + '</td><td class="r">' + num(r[2]) + ' <span class="muted">' + pct(r[1] ? r[2] / r[1] : null) + '</span></td><td class="r">' + rpS(r[3]) + '</td><td class="r">' + rpS(r[4]) + '</td><td>' + (r[5] ? esc(anyOutletName(r[5])) + ' <span class="muted">' + rpS(r[6]) + '</span>' : '—') + '</td></tr>').join('') + '</tbody></table></div>';
  const ml = (C.multiList || []).filter(x => so === '*' || x[5].some(y => y[0] === so)).slice(0, 20);
  if (ml.length) html += '<h3 class="sub">Member yang belanja di beberapa toko · ' + rTxt + '</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Member</th><th class="r">Toko</th><th class="r">Total</th><th>Rincian per toko</th></tr></thead><tbody>' +
    ml.map(x => '<tr><td class="name">' + esc(x[1]) + '<span class="sub-v mono">' + esc(x[2]) + '</span></td><td class="r">' + x[3] + '</td><td class="r"><b>' + rpS(x[4]) + '</b></td><td>' + x[5].map(y => esc(anyOutletName(y[0])) + ' <span class="muted">' + rpS(y[1]) + '</span>').join(' · ') + '</td></tr>').join('') + '</tbody></table></div>';
  return card('Pelanggan belanja di toko mana saja & perpindahan antar toko', 'Toko utama = toko dengan belanja terbesar per pelanggan. Dibandingkan ' + bTxt + ' (dasar) dengan ' + rTxt + ' (terakhir). Revenue berpindah ± = yang lebih kecil dari penurunan di toko lama dan kenaikan di toko baru', '3.5', html);
}

 
function pageProduk(){
  if (CONFIG.mode === 'moka') return pageProdukMoka();
  const f = filt(), R = periodRange(state.period), C = compareRange(state.period);
  const cat = groupSales(R, f, x => x.cat), catC = groupSales(C, f, x => x.cat);
  const items = [];
  for (const c of MASTER.categories) {
    const ps = DB.products.filter(p => p.cat === c.id); if (!ps.length || !cat.has(c.id)) continue;
    const wN = ps.reduce((a, p) => a + p.w * (1 + p.trend), 0), wO = ps.reduce((a, p) => a + p.w, 0);
    const a = cat.get(c.id), o = catC.get(c.id);
    ps.forEach(p => { const sh = p.w * (1 + p.trend) / wN; const net = a.net * sh; items.push({ p, net, pcs: a.pcs * sh, gp: a.gp * sh, g: o ? growth(net, o.net * p.w / wO) : null }); });
  }
  const tot = items.reduce((a, b) => a + b.net, 0);
  items.sort((a, b) => b.net - a.net);
  const row = (x, i) => '<tr><td class="muted">' + (i + 1) + '</td><td class="mono">' + esc(x.p.sku) + '</td><td class="name">' + esc(x.p.name) + '</td><td>' + esc(x.p.cat) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + num(x.pcs) + '</td><td class="r">' + pct(tot ? x.net / tot : null) + '</td><td class="r">' + dlt(x.g) + '</td></tr>';
  const head = '<thead><tr><th>#</th><th>SKU</th><th>Nama item</th><th>Kategori</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Porsi</th><th class="r">' + (state.period === 'ytd' ? 'vs LY' : state.period === 'kemarin' ? 'vs minggu lalu' : 'vs LM') + '</th></tr></thead>';
  let html = card('10 SKU terlaris · ' + periodLabel(state.period), 'Urut menurut penjualan bersih', '1.7 · 1.11', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + items.slice(0, 10).map(row).join('') + '</tbody></table></div>');
  const bottom = items.filter(x => x.net > 0).slice(-10).reverse();
  html += card('10 SKU paling lambat · ' + periodLabel(state.period), 'SKU aktif dengan penjualan bersih terendah', '1.7 · 1.11', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + bottom.map((x, i) => row(x, items.length - bottom.length + (bottom.length - 1 - i))).join('') + '</tbody></table></div>');
  const growthUp = items.filter(x => x.g != null).sort((a, b) => b.g - a.g);
  html += '<div class="grid g-1-1">';
  html += card('Naik paling tajam', compareLabel(state.period), '', '<div class="tbl-wrap"><table class="tbl"><tbody>' + growthUp.slice(0, 5).map(x => '<tr><td class="name">' + esc(x.p.name) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + dlt(x.g) + '</td></tr>').join('') + '</tbody></table></div>');
  html += card('Turun paling tajam', compareLabel(state.period), '', '<div class="tbl-wrap"><table class="tbl"><tbody>' + growthUp.slice(-5).reverse().map(x => '<tr><td class="name">' + esc(x.p.name) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + dlt(x.g) + '</td></tr>').join('') + '</tbody></table></div>');
  html += '</div>';
  html += '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>Item non-produk seperti PLASTIK OPP dan item berharga Rp0 tidak masuk peringkat dan pcs terjual. Daftarnya ditandai di master SKU.</span></div>';
  return html;
}

function pageProdukMoka(){
  const f = filt(), R = periodRange(state.period);
  if (!rangeReady()) return cardProductSearch() + card('Produk · ' + periodLabel(state.period), '', '1.7 · 1.11', rangeWait());
  const P = DB.products && DB.products[state.period];
  if (!P) return card('Produk', '', '', '<div class="empty">Data produk belum tersedia. Jalankan menu Dashboard Moka → Bangun ulang data dashboard.</div>');
  const sb = 'ob:' + state.store + '|' + state.brand, hasSb = state.store !== 'all' && state.brand !== 'all' && P[sb];
  const scope = hasSb ? sb : state.store !== 'all' ? 'o:' + state.store : state.brand !== 'all' ? 'b:' + state.brand : 'all';
  const approx = state.store !== 'all' && state.brand !== 'all' && !hasSb;
  let list = (P[scope] || []).map(r => ({ n: r[0], s: r[1], c: r[2], b: r[3], net: r[4], pcs: r[5], cNet: r[6], t: r[7] || 0 }));
  const isDefect = x => x.t === 1 || /\b(DEFECT|REJECT|RIJEK|CACAT)\b/i.test(x.n) || /^(REJECT|BUNDLE_PACKAGE|DEFECT)/i.test(x.c);
  if (approx) list = list.filter(x => x.b === state.brand);
  const total = sumSales(R, f).net, nAll = (P._n || {})[scope] || list.length;
  const g = x => (x.cNet > 0 ? x.net / x.cNet - 1 : null);
  const cmpH = state.period === 'custom' ? 'vs periode sblm' : state.period === 'ytd' ? 'vs LY' : state.period === 'kemarin' ? 'vs minggu lalu' : 'vs LM';
  const head = '<thead><tr><th>#</th><th>SKU</th><th>Nama item</th><th>Kategori</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Porsi</th><th class="r">' + cmpH + '</th></tr></thead>';
  const row = (x, i) => '<tr><td class="muted">' + (i + 1) + '</td><td class="mono">' + esc(x.s || '—') + '</td><td class="name">' + esc(x.n) + '</td><td>' + esc(x.c) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + num(x.pcs) + '</td><td class="r">' + pct(total ? x.net / total : null) + '</td><td class="r">' + dlt(g(x)) + '</td></tr>';
  const top = list.slice().sort((a, b) => b.net - a.net).slice(0, 10);
  const bottom = list.filter(x => x.net > 0 && !isDefect(x)).sort((a, b) => a.net - b.net).slice(0, 10);
  let html = cardProductSearch();
  html += card('10 produk terlaris · ' + periodLabel(state.period), 'Dari ' + num(nAll) + ' produk yang terjual' + (approx ? '; disaring per brand dari daftar teratas toko ini' : ''), '1.7 · 1.11', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + (top.map(row).join('') || '<tr><td colspan="8" class="empty">Belum ada penjualan.</td></tr>') + '</tbody></table></div>');
  html += card('10 produk paling lambat · ' + periodLabel(state.period), 'Finish good saja (produk defect/reject tidak ditampilkan), urut dari penjualan bersih terendah di atas Rp0. Produk yang tidak muncul di sini bisa dicari di kotak Cari produk', '1.7 · 1.11', '<div class="tbl-wrap"><table class="tbl">' + head + '<tbody>' + bottom.map(row).join('') + '</tbody></table></div>');
  const gl = list.filter(x => g(x) != null && x.net > 0 && !isDefect(x)).sort((a, b) => g(b) - g(a));
  const mini = arr => '<div class="tbl-wrap"><table class="tbl"><tbody>' + (arr.map(x => '<tr><td class="name">' + esc(x.n) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + dlt(g(x)) + '</td></tr>').join('') || '<tr><td class="empty">Belum ada pembanding.</td></tr>') + '</tbody></table></div>';
  html += '<div class="grid g-1-1">' + card('Naik paling tajam', compareLabel(state.period) + ', finish good di antara produk terlaris', '', mini(gl.slice(0, 5))) + card('Turun paling tajam', compareLabel(state.period) + ', finish good di antara produk terlaris', '', mini(gl.slice(-5).reverse())) + '</div>';
  html += '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>Kategori yang ditandai non_produk di sheet Kategori (mis. PLASTIK) tidak masuk peringkat dan pcs terjual. Kode SKU bisa kosong untuk sebagian item, mengikuti data Moka.</span></div>';
  return html;
}

 
let PIDX = null, PIDX_LOADING = false, PIDX_ERR = '';
const anyOutletName = id => (storeOf(id) ? storeName(id) : ((DB.outletNames || {})[id] || id).replace('TIGALAPANKAOS', 'TK'));
const PRANK = {};   
function cardProductSearch(){
  const body = '<div class="ps-box"><input id="ps-q" type="search" autocomplete="off" placeholder="Ketik nama atau SKU, mis. HITAM 24S PDK L" value="' + esc(state.pq || '') + '" aria-label="Cari produk"></div><div id="ps-res" class="ps-res"></div>';
  after.push(setupProductSearch);
  return card('Cari produk · ' + periodLabel(state.period), 'Semua produk yang terjual, lengkap dengan peringkatnya di ' + (state.store === 'all' ? 'semua toko' : esc(storeName(state.store))) + (state.brand === 'all' ? '' : ', brand ' + esc(state.brand)) + '. Klik baris untuk melihat penjualan per toko', '1.7 · 1.11', body);
}
function setupProductSearch(){
  const q = document.getElementById('ps-q'); if (!q) return;
  let tmr = null;
  q.addEventListener('input', () => { state.pq = q.value; clearTimeout(tmr); tmr = setTimeout(runProductSearch, 200); });
  document.getElementById('ps-res').addEventListener('click', ev => {
    const tr = ev.target.closest('tr[data-pi]'); if (!tr) return;
    const nx = tr.nextElementSibling;
    if (nx && nx.classList.contains('ps-det')) { nx.remove(); tr.setAttribute('aria-expanded', 'false'); return; }
    tr.insertAdjacentHTML('afterend', productDetailRow(+tr.dataset.pi)); tr.setAttribute('aria-expanded', 'true');
  });
  document.getElementById('ps-res').addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('tr[data-pi]')) ev.target.click(); });
  if ((state.pq || '').trim()) runProductSearch();
}
function loadProductIndex(cb){
  if (PIDX || PIDX_LOADING) return;
  if (CONFIG.mode !== 'moka') { PIDX_ERR = 'Pencarian produk lengkap tersedia saat dashboard dibuka lewat web app (data Moka).'; cb(); return; }
  PIDX_LOADING = true;
  RUN().withSuccessHandler(txt => { PIDX_LOADING = false; try { PIDX = txt ? JSON.parse(txt) : null; } catch (e) { PIDX = null; } if (!PIDX) PIDX_ERR = 'Daftar produk lengkap belum dibuat. Jalankan menu Dashboard Moka → Bangun ulang data dashboard (±2 menit), lalu muat ulang halaman ini.'; cb(); })
    .withFailureHandler(e => { PIDX_LOADING = false; PIDX_ERR = 'Gagal memuat daftar produk: ' + (e && e.message ? e.message : e); cb(); }).getProductIndex();
}
 
const curIdx = () => (state.period === 'custom' ? PIDX_C : PIDX);
const pkey = () => (state.period === 'custom' ? 'custom:' + rangeKey() : state.period);
function productRanking(){
  const IX = curIdx(); if (!IX) return null;
  const per = IX.periods[state.period]; if (!per) return null;
  const key = pkey() + '|' + state.store + '|' + state.brand;
  if (PRANK[key]) return PRANK[key];
  const outs = IX.outlets, items = IX.items, m = new Map();
  per.rows.forEach(r => {
    const o = outs[r[1]], it = items[r[0]];
    if ((state.store !== 'all' && o !== state.store) || (state.brand !== 'all' && it[3] !== state.brand)) return;
    const a = m.get(r[0]) || { i: r[0], net: 0, pcs: 0, cNet: 0, top: null, topNet: -Infinity };
    a.net += r[2]; a.pcs += r[3]; a.cNet += r[4];
    if (r[2] > a.topNet) { a.topNet = r[2]; a.top = o; }
    m.set(r[0], a);
  });
  const all = [...m.values()];
  const ranked = all.filter(a => items[a.i][4] !== 2 && a.net > 0).sort((a, b) => b.net - a.net);
  ranked.forEach((a, k) => { a.rank = k + 1; });
  const total = ranked.reduce((x, a) => x + a.net, 0);
  return (PRANK[key] = { all, n: ranked.length, total, per });
}
function runProductSearch(){
  const box = document.getElementById('ps-res'); if (!box) return;
  const qv = (state.pq || '').trim().toUpperCase();
  if (!qv) { box.innerHTML = ''; return; }
  if (state.period === 'custom' && CONFIG.mode === 'moka') {
    if (!rangeReady() || !PIDX_C) { box.innerHTML = rangeWait() || '<div class="empty">Daftar produk rentang ini belum tersedia.</div>'; return; }
  } else if (!PIDX) {
    if (PIDX_ERR) { box.innerHTML = '<div class="empty">' + PIDX_ERR + '</div>'; return; }
    box.innerHTML = '<div class="empty">Memuat daftar produk lengkap…</div>';
    loadProductIndex(runProductSearch); return;
  }
  const IX = curIdx(), RK = productRanking();
  if (!RK) { box.innerHTML = '<div class="empty">Daftar produk ' + periodLabel(state.period) + ' belum tersedia (dibuat saat sinkron pagi). Coba periode lain.</div>'; return; }
  const toks = qv.split(/\s+/).filter(Boolean), items = IX.items;
  const hit = RK.all.filter(a => { const it = items[a.i], hay = (it[0] + ' ' + it[1]).toUpperCase(); return toks.every(t => hay.indexOf(t) >= 0); }).sort((a, b) => b.net - a.net);
  const cmpH = compareLabel(state.period);
  const JEN = ['<span class="pill good">Finish good</span>', '<span class="pill warn">Defect</span>', '<span class="pill neutral">Non-produk</span>'];
  const rows = hit.slice(0, 50).map(a => { const it = items[a.i];
    return '<tr data-pi="' + a.i + '" tabindex="0" aria-expanded="false" class="ps-row"><td class="r"><b>' + (a.rank ? '#' + num(a.rank) : '—') + '</b><span class="sub-v">' + (a.rank ? 'dari ' + num(RK.n) : it[4] === 2 ? 'tidak diperingkat' : 'tidak terjual') + '</span></td><td class="mono">' + esc(it[1] || '—') + '</td><td class="name">' + esc(it[0]) + '</td><td>' + esc(it[2]) + '</td><td>' + esc(it[3]) + '</td><td>' + JEN[it[4]] + '</td><td class="r">' + rpS(a.net) + '</td><td class="r">' + num(a.pcs) + '</td><td class="r">' + pct(RK.total && it[4] !== 2 ? a.net / RK.total : null) + '</td><td class="r">' + dlt(a.cNet > 0 ? a.net / a.cNet - 1 : null) + '</td><td>' + (a.top && state.store === 'all' ? esc(anyOutletName(a.top)) : '—') + '</td></tr>'; }).join('');
  box.innerHTML = '<div class="kpi-s" style="display:block;margin:4px 0 8px">' + (hit.length ? num(hit.length) + ' produk cocok' + (hit.length > 50 ? ', menampilkan 50 dengan penjualan terbesar' : '') + ' · ' + fmtDate(RK.per.from) + (RK.per.from !== RK.per.to ? ' – ' + fmtDate(RK.per.to) : '') + ' · data per ' + fmtDate(IX.asOf) : 'Tidak ada produk yang cocok dengan "' + esc(state.pq) + '" di periode dan filter ini.') + '</div>' +
    (hit.length ? '<div class="tbl-wrap"><table class="tbl ps-tbl"><thead><tr><th class="r">Peringkat</th><th>SKU</th><th>Nama item</th><th>Kategori</th><th>Brand</th><th>Jenis</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Porsi</th><th class="r">' + cmpH + '</th><th>Toko terlaris</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '');
}
 
function productDetailRow(ii){
  const IX = curIdx(), per = IX.periods[state.period], outs = IX.outlets, items = IX.items, it = items[ii];
  const key = 'store|' + pkey() + '|' + state.brand;
  if (!PRANK[key]) {   
    const by = {};
    per.rows.forEach(r => { const x = items[r[0]]; if (x[4] === 2 || (state.brand !== 'all' && x[3] !== state.brand) || !(r[2] > 0)) return; (by[r[1]] = by[r[1]] || []).push(r); });
    const rk = {}; Object.keys(by).forEach(o => { by[o].sort((a, b) => b[2] - a[2]).forEach((r, k) => { rk[r[0] + '|' + o] = [k + 1, by[o].length]; }); });
    PRANK[key] = rk;
  }
  const rk = PRANK[key];
  const rows = per.rows.filter(r => r[0] === ii && (state.store === 'all' || outs[r[1]] === state.store)).sort((a, b) => b[2] - a[2]);
  const tb = rows.map(r => { const x = rk[ii + '|' + r[1]]; return '<tr><td>' + esc(anyOutletName(outs[r[1]])) + '</td><td class="r">' + rpS(r[2]) + '</td><td class="r">' + num(r[3]) + '</td><td class="r">' + (r[4] ? rpS(r[4]) : '—') + '</td><td class="r">' + dlt(r[4] > 0 ? r[2] / r[4] - 1 : null) + '</td><td class="r">' + (x ? '#' + num(x[0]) + ' <span class="muted">dari ' + num(x[1]) + '</span>' : '—') + '</td></tr>'; }).join('');
  return '<tr class="ps-det"><td colspan="11"><div class="ps-det-in"><b>' + esc(it[0]) + '</b> per toko · ' + periodLabel(state.period) + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Bersih</th><th class="r">Pcs</th><th class="r">Pembanding</th><th class="r">' + compareLabel(state.period) + '</th><th class="r">Peringkat di toko</th></tr></thead><tbody>' + (tb || '<tr><td colspan="6" class="empty">Tidak ada penjualan.</td></tr>') + '</tbody></table></div></div></td></tr>';
}

 
function pageTahunan(){
  const f = filt(), Y = +ASOF_END.slice(0, 4), years = [Y - 2, Y - 1, Y];
  const md = ASOF_END.slice(5), curM = ASOF_END.slice(0, 7);
  const sameTo = y => (md === '02-29' && y % 4 ? y + '-02-28' : y + '-' + md);
  const full = state.h2h === 'full';
  const R = years.map(y => (full && y < Y ? { from: y + '-01-01', to: y + '-12-31' } : { from: y + '-01-01', to: sameTo(y) }));
  const same = years.map(y => ({ from: y + '-01-01', to: sameTo(y) }));
  const brandAll = state.brand === 'all';
  const oldest = CONFIG.mode === 'moka' ? (DB.meta.oldest || ASOF) : null;
  const partial = y => !!(oldest && oldest > y + '-01-01');
  const COL = ['var(--lm)', 'var(--target)', 'var(--accent)'];
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  const rangeTxt = i => (full && years[i] < Y ? 'setahun penuh' : '1 Jan – ' + fmtDateShort(R[i].to));
  let html = '';
  if (years.some(partial)) html += info + 'Histori masih ditarik: data tersedia sejak ' + fmtDate(oldest) + '. Tahun yang ditandai "belum lengkap" bertambah sendiri sampai histori selesai.</span></div>';

  html += '<div class="seg" role="group" aria-label="Rentang perbandingan" style="margin-bottom:14px"><button type="button" data-h2h="same" aria-pressed="' + !full + '">Periode sama · 1 Jan – ' + fmtDateShort(ASOF_END) + '</button><button type="button" data-h2h="full" aria-pressed="' + full + '">Setahun penuh</button></div>';

  const S = R.map(r => sumSales(r, f)), T = R.map(r => sumTx(r, f));
  const actN = R.map(r => { let n = 0; groupSales(r, f, x => x.store).forEach(v => { if (v.net > 0) n++; }); return n; });
  html += '<div class="grid g-3">' + years.map((y, i) => kpi(String(y), '', rpS(S[i].net), [
    rangeTxt(i) + (full && y === Y ? ' (berjalan)' : '') + (partial(y) ? ' <span class="pill warn">' + ICON.warn + 'belum lengkap</span>' : ''),
    i ? (full && y === Y ? pct(S[i - 1].net ? S[i].net / S[i - 1].net : null) + ' dari ' + years[i - 1] + ' setahun' : dlt(growth(S[i].net, S[i - 1].net), 'vs ' + years[i - 1])) : 'Tahun pembanding awal',
    (brandAll ? num(T[i].nota) + ' nota · ' : '') + num(S[i].pcs) + ' pcs · margin ' + pct(S[i].net ? S[i].gp / S[i].net : null)
  ])).join('') + '</div>';

  
  const div = (a, b) => (b ? a / b : null);
  const M = [
    ['Penjualan bersih', S.map(x => x.net), 'rp', 1, true],
    ['Penjualan kotor', S.map(x => x.gross), 'rp', 1],
    ['Diskon', S.map(x => x.disc), 'rp', -1],
    ['Diskon % dari kotor', S.map(x => div(x.disc, x.gross)), 'pct', -1],
    ['Refund / retur', S.map(x => x.refund), 'rp', -1],
    ['Refund % dari kotor', S.map(x => div(x.refund, x.gross)), 'pct', -1],
    ['HPP', S.map(x => x.cogs), 'rp', 0],
    ['Laba kotor', S.map(x => x.gp), 'rp', 1, true],
    ['Margin kotor', S.map(x => div(x.gp, x.net)), 'pct', 1]
  ];
  if (brandAll) M.push(['Jumlah nota', T.map(x => x.nota), 'n', 1], ['Rata-rata per nota', S.map((x, i) => div(x.net, T[i].nota)), 'rp', 1], ['Pcs per nota', S.map((x, i) => div(x.pcs, T[i].nota)), 'x', 1]);
  M.push(['Pcs terjual', S.map(x => x.pcs), 'n', 1], ['Harga rata-rata per pcs', S.map(x => div(x.net, x.pcs)), 'rp', 1], ['Outlet yang berjualan', actN, 'n', 0], ['Rata-rata per outlet', S.map((x, i) => div(x.net, actN[i])), 'rp', 1]);
  const fmtV = (v, k) => (v == null ? '—' : k === 'rp' ? (Math.abs(v) >= 1e6 ? rpS(v) : rp(v)) : k === 'pct' ? pct(v) : k === 'x' ? nf1.format(v) : num(v));
  const pp = (a, b) => { if (a == null || b == null) return '<span class="d-flat">—</span>'; const d = (a - b) * 100; return '<span class="' + (d > 0.05 ? 'd-up' : d < -0.05 ? 'd-down' : 'd-flat') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + nf1.format(Math.abs(d)) + ' poin</span>'; };
  const gcell = (row, i, j) => (row[2] === 'pct' ? pp(row[1][i], row[1][j]) : dlt(growth(row[1][i], row[1][j])));
  const cmp = full ? [0, 1] : [0, 1, 2];   
  const bestIdx = row => { if (!row[3]) return -1; let bi = -1; cmp.forEach(i => { const v = row[1][i]; if (v == null || partial(years[i])) return; if (bi < 0 || (row[3] > 0 ? v > row[1][bi] : v < row[1][bi])) bi = i; }); return bi; };
  const body = M.map(row => { const bi = bestIdx(row); return '<tr' + (row[4] ? ' class="em"' : '') + '><td class="name">' + row[0] + '</td>' + row[1].map((v, i) => '<td class="r' + (i === bi ? ' best' : '') + '">' + fmtV(v, row[2]) + '</td>').join('') +
    '<td class="r">' + gcell(row, 1, 0) + '</td><td class="r">' + (full ? (row[2] === 'pct' || row[2] === 'x' || row[0].indexOf('Rata-rata') === 0 || row[0].indexOf('Harga') === 0 || row[0].indexOf('Outlet') === 0 ? '<span class="muted">—</span>' : pct(div(row[1][2], row[1][1]))) : gcell(row, 2, 1)) + '</td></tr>'; }).join('');
  const yc = DB.yearCheck, redNote = yc ? years.map(y => [y, yc.rows.filter(r => r[1] === y && r[8] === 200).reduce((a, r) => a + (r[6] || 0), 0)]).filter(x => x[1] > 0) : [];
  html += card('Head to head ' + years.join(' · '), (full ? 'Setahun penuh; ' + Y + ' s.d. ' + fmtDateShort(ASOF_END) + ' (berjalan)' : 'Periode yang sama tiap tahun: 1 Jan – ' + fmtDateShort(ASOF_END)) + '. Sel berlatar = tahun terbaik untuk baris itu', '1.2 · 1.4',
    '<div class="tbl-wrap"><table class="tbl h2h"><thead><tr><th>Ukuran</th>' + years.map(y => '<th class="r">' + y + (full && y === Y ? ' <span class="muted">YTD</span>' : '') + '</th>').join('') + '<th class="r">' + years[1] + ' vs ' + years[0] + '</th><th class="r">' + (full ? Y + ' YTD ÷ ' + years[1] : years[2] + ' vs ' + years[1]) + '</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
    (redNote.length ? '<div class="kpi-s" style="margin-top:8px">Diskon ' + redNote.map(x => x[0] + ' termasuk penukaran poin pelanggan ' + rpS(x[1])).join('; ') + ' (di Ringkasan Penjualan Moka dicatat terpisah sebagai "redemption").</div>' : ''));

  
  const byM = groupSales({ from: years[0] + '-01-01', to: ASOF_END }, f, x => x.d.slice(0, 7));
  const series = years.map((y, i) => ({
    name: String(y), color: COL[i], width: i === 2 ? 2.4 : 1.8, dash: i === 1, area: i === 2, endpoint: i === 2,
    values: BULAN.map((_, m) => { const k = y + '-' + String(m + 1).padStart(2, '0'); if (k >= curM) return y === Y || k > curM ? null : (byM.get(k) || { net: 0 }).net; const v = byM.get(k); return v ? v.net : (partial(y) ? null : 0); })
  }));
  html += card('Penjualan bersih per bulan, ' + years.join(' vs '), BULAN_PANJANG[+ASOF_END.slice(5, 7) - 1] + ' ' + Y + ' belum digambar karena bulannya masih berjalan', '1.2',
    '<div class="legend">' + years.map((y, i) => '<span><i ' + (i === 1 ? 'class="dash"' : 'style="background:' + COL[i] + '"') + '></i>' + y + '</span>').join('') + '</div><div class="chart" id="ch-years"></div>');
  after.push(() => lineChart(document.getElementById('ch-years'), { labels: BULAN.map((_, i) => i), height: 280, aria: 'Penjualan bersih per bulan tiga tahun', xFmt: i => BULAN[i], tipTitle: i => BULAN_PANJANG[i], series }));

  
  const day = +ASOF_END.slice(8), byD = groupSales({ from: years[0] + '-01-01', to: ASOF_END }, f, x => x.d.slice(0, 7) + (+x.d.slice(8) <= day ? '|a' : '|b'));
  const mv = (y, mi) => { const k = y + '-' + String(mi + 1).padStart(2, '0'), cur = k.slice(5) === curM.slice(5); if (y === Y && k > curM) return null; const a = (byD.get(k + '|a') || { net: 0 }).net; return cur ? a : a + (byD.get(k + '|b') || { net: 0 }).net; };
  const mrows = BULAN.map((b, mi) => { const v = years.map(y => mv(y, mi)), cur = String(mi + 1).padStart(2, '0') === curM.slice(5); return '<tr><td class="name">' + BULAN_PANJANG[mi] + (cur ? ' <span class="muted">(1–' + day + ')</span>' : '') + '</td>' + v.map((x, i) => '<td class="r">' + (x == null ? '—' : partial(years[i]) && !x ? '<span class="muted">belum ada</span>' : rpS(x)) + '</td>').join('') + '<td class="r">' + dlt(growth(v[1], v[0])) + '</td><td class="r">' + (v[2] == null ? '<span class="muted">—</span>' : dlt(growth(v[2], v[1]))) + '</td></tr>'; }).join('');
  const sameTot = same.map(r => sumSales(r, f).net), fullTot = years.map(y => (y < Y ? sumSales({ from: y + '-01-01', to: y + '-12-31' }, f).net : null));
  html += card('Head to head per bulan', 'Bulan berjalan dibandingkan pada tanggal yang sama (1–' + day + ') tiap tahun', '1.2',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bulan</th>' + years.map(y => '<th class="r">' + y + '</th>').join('') + '<th class="r">' + years[1] + ' vs ' + years[0] + '</th><th class="r">' + years[2] + ' vs ' + years[1] + '</th></tr></thead><tbody>' + mrows +
    '<tr class="tot"><td>1 Jan – ' + fmtDateShort(ASOF_END) + '</td>' + sameTot.map(v => '<td class="r">' + rpS(v) + '</td>').join('') + '<td class="r">' + dlt(growth(sameTot[1], sameTot[0])) + '</td><td class="r">' + dlt(growth(sameTot[2], sameTot[1])) + '</td></tr>' +
    '<tr class="tot"><td>Setahun penuh</td>' + fullTot.map(v => '<td class="r">' + (v == null ? '<span class="muted">berjalan</span>' : rpS(v)) + '</td>').join('') + '<td class="r">' + dlt(growth(fullTot[1], fullTot[0])) + '</td><td class="r"><span class="muted">—</span></td></tr></tbody></table></div>');

  
  const lastG = (v, i) => (full ? pct(div(v[2], v[1])) : dlt(growth(v[2], v[1])));
  const gHead = full ? Y + ' YTD ÷ ' + years[1] : years[2] + ' vs ' + years[1];
  if (brandAll) {
    const bm = R.map(r => groupSales(r, { store: state.store, brand: 'all' }, x => x.brand));
    const brs = activeBrands().filter(b => CONFIG_BRANDS.indexOf(b.id) >= 0);
    const tots = [0, 1, 2].map(i => brs.reduce((a, b) => a + ((bm[i].get(b.id) || {}).net || 0), 0));
    html += card('Head to head per brand', rangeTxt(0) + ' tiap tahun' + (full ? '; ' + Y + ' s.d. ' + fmtDateShort(ASOF_END) : ''), '1.2 · 1.4',
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th>' + years.map(y => '<th class="r">' + y + '</th><th class="r">Porsi</th>').join('') + '<th class="r">' + years[1] + ' vs ' + years[0] + '</th><th class="r">' + gHead + '</th></tr></thead><tbody>' +
      brs.map(b => { const v = [0, 1, 2].map(i => (bm[i].get(b.id) || {}).net || 0); return '<tr><td class="name">' + swb(b) + esc(b.name) + '</td>' + v.map((x, i) => '<td class="r">' + rpS(x) + '</td><td class="r muted">' + pct(div(x, tots[i])) + '</td>').join('') + '<td class="r">' + dlt(growth(v[1], v[0])) + '</td><td class="r">' + lastG(v) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  }

  
  const maps = R.map(r => groupSales(r, f, x => x.store));
  const lflA = lflStores(R[1].from), lflB = lflStores(R[0].from);
  const stores = storesForBrand(state.brand).filter(s => state.store === 'all' || s.id === state.store);
  const rows = stores.map(s => {
    const v = maps.map(m => (m.get(s.id) || { net: 0 }).net);
    return { s, v, g1: lflB.has(s.id) ? growth(v[1], v[0]) : null, g2: lflA.has(s.id) ? growth(v[2], v[1]) : null, new1: !lflB.has(s.id), new2: !lflA.has(s.id) };
  }).filter(r => r.v.some(x => x)).sort((a, b) => b.v[2] - a.v[2]);
  const cell = (g, isNew) => (isNew ? '<span class="muted">toko baru</span>' : dlt(g));
  const sum = (arr, i) => arr.reduce((a, r) => a + r.v[i], 0);
  const L2 = rows.filter(r => !r.new2), L1 = rows.filter(r => !r.new1);
  const body2 = rows.map(r => '<tr><td class="name">' + esc(storeName(r.s.id)) + akaOf(r.s.id) + (r.s.nonToko ? ' <span class="pill neutral">Non-toko</span>' : '') + '</td>' + r.v.map(x => '<td class="r">' + (x ? rpS(x) : '—') + '</td>').join('') + '<td class="r">' + cell(r.g1, r.new1) + '</td><td class="r">' + (full ? pct(div(r.v[2], r.v[1])) : cell(r.g2, r.new2)) + '</td></tr>').join('');
  const foot = '<tr class="tot"><td>Total</td>' + [0, 1, 2].map(i => '<td class="r">' + rpS(sum(rows, i)) + '</td>').join('') + '<td class="r">' + dlt(growth(sum(rows, 1), sum(rows, 0))) + '</td><td class="r">' + (full ? pct(div(sum(rows, 2), sum(rows, 1))) : dlt(growth(sum(rows, 2), sum(rows, 1)))) + '</td></tr>' +
    '<tr><td class="name">Toko lama (LFL)</td><td class="r muted" colspan="3">' + L2.length + ' toko buka penuh sejak ' + years[1] + ', ' + L1.length + ' sejak ' + years[0] + '</td><td class="r">' + dlt(growth(sum(L1, 1), sum(L1, 0))) + '</td><td class="r">' + (full ? '' : dlt(growth(sum(L2, 2), sum(L2, 1)))) + '</td></tr>';
  html += card('Head to head per toko', rangeTxt(0) + ' tiap tahun' + (full ? '; ' + Y + ' s.d. ' + fmtDateShort(ASOF_END) : '') + '. Pertumbuhan hanya untuk toko yang sudah buka penuh di tahun pembanding', '1.2 · 1.4',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th>' + years.map(y => '<th class="r">' + y + '</th>').join('') + '<th class="r">' + years[1] + ' vs ' + years[0] + '</th><th class="r">' + gHead + '</th></tr></thead><tbody>' + body2 + foot + '</tbody></table></div>');

  html += cardYearCheck(years);
  return html;
}

 
function cardYearCheck(years){
  const yc = DB.yearCheck, Y = years[2];
  if (CONFIG.mode !== 'moka') return '';
  if (!yc) return card('Cocokkan angka per tahun dengan Moka', '', '', '<div class="empty">Belum ada. Di Google Sheet jalankan menu <b>Dashboard Moka → Cocokkan angka per tahun dengan Moka</b> (±30 detik), lalu muat ulang halaman ini. Setelah itu diperbarui otomatis sekali sehari.</div>');
  const all = { store: 'all', brand: 'all' }, nm = new Map((yc.outlets || []).map(o => [o[0], o[1]]));
  const to = y => (y === Y ? yc.to : y + '-12-31');
  const dash = years.map(y => groupSales({ from: y + '-01-01', to: to(y) }, all, x => x.store));
  const failed = [...new Set(yc.rows.filter(r => r[8] !== 200).map(r => r[0]))];
  const rows = years.map((y, i) => { const ok = yc.rows.filter(r => r[1] === y && r[8] === 200); const m = ok.reduce((a, r) => a + r[2], 0); let d = 0; dash[i].forEach(v => { d += v.net; }); return { y, m, d, nota: ok.reduce((a, r) => a + r[7], 0) }; });
  const diffOut = [];
  years.forEach((y, i) => yc.rows.filter(r => r[1] === y && r[8] === 200).forEach(r => { const d = (dash[i].get(r[0]) || { net: 0 }).net; if (Math.abs(d - r[2]) >= 1000) diffOut.push([y, r[0], d, r[2]]); }));
  const st = d => (Math.abs(d) < 1000 ? '<span class="pill good">' + ICON.good + 'Sama</span>' : '<span class="pill warn">' + ICON.warn + 'Beda</span>');
  let body = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tahun</th><th>Rentang</th><th class="r">Dashboard</th><th class="r">Ringkasan Penjualan Moka</th><th class="r">Selisih</th><th class="r">Nota Moka</th><th></th></tr></thead><tbody>' +
    rows.map(r => '<tr><td class="name">' + r.y + '</td><td>' + (r.y === Y ? '1 Jan – ' + fmtDateShort(yc.to) : 'setahun penuh') + '</td><td class="r">' + rp(r.d) + '</td><td class="r">' + rp(r.m) + '</td><td class="r">' + rp(r.d - r.m) + '</td><td class="r">' + num(r.nota) + '</td><td>' + st(r.d - r.m) + '</td></tr>').join('') + '</tbody></table></div>';
  if (diffOut.length) body += '<div class="kpi-s" style="margin-top:10px;display:block"><b>Outlet yang berbeda:</b> ' + diffOut.slice(0, 12).map(x => x[0] + ' ' + esc(nm.get(x[1]) || storeName(x[1])) + ' (dashboard ' + rpS(x[2]) + ', Moka ' + rpS(x[3]) + ')').join('; ') + '. Jalankan <b>Sinkron harian sekarang</b> atau tarik ulang histori outlet tersebut.</div>';
  if (failed.length) body += '<div class="kpi-s" style="margin-top:10px;display:block"><b>Tidak bisa dibaca API Moka:</b> ' + failed.map(id => esc(nm.get(id) || id) + ' (HTTP ' + yc.rows.find(r => r[0] === id && r[8] !== 200)[8] + ')').join(', ') + '. Outlet ini tidak masuk dashboard maupun cek ini. HTTP 403 biasanya berarti langganan outlet di Moka sudah berakhir; angkanya hanya bisa dilihat di Back Office Moka.</div>';
  return card('Cocokkan angka per tahun dengan Moka', 'Penjualan bersih semua outlet & brand, rupiah penuh. Sumber pembanding: Ringkasan Penjualan Moka per outlet, ditarik ' + fmtDate(yc.date), '', '<div class="kpi-s" style="display:block;margin-bottom:10px">Dashboard dihitung dari Laporan Penjualan Item Moka (per kategori). Bila angka di sini <b>Sama</b> tetapi berbeda dengan catatan lain, perbedaannya berasal dari luar Moka (mis. penjualan marketplace, invoice B2B manual) atau dari outlet yang tidak bisa dibaca API.</div>' + body);
}

 
const PSD = { cache: {}, loading: '', err: {}, upg: {} };   
const PS_COV = { under: 14, over: 90, target: 30 };   
const PS_PER = [['30d', '30 hari terakhir'], ['mtd', 'MTD'], ['lm', 'Bulan lalu'], ['ytd', 'YTD'], ['custom', 'Pilih tanggal']];
function psKey(){ const p = state.psPer || '30d'; return p === 'custom' ? 'custom:' + (state.psFrom || '') + '_' + (state.psTo || '') : p; }
function loadPS(force){
  if (CONFIG.mode !== 'moka') return;
  const key = psKey(), per = state.psPer || '30d';
  if (PSD.loading === key) return;
  if (per === 'custom' && !(state.psFrom && state.psTo)) return;
  PSD.loading = key; delete PSD.err[key];
  RUN().withSuccessHandler(txt => {
    if (PSD.loading === key) PSD.loading = '';
    try {
      const d = JSON.parse(txt);
      if (d.data && per !== '30d' && d.per !== per) PSD.err[key] = 'Server Apps Script masih versi lama, jadi yang terkirim tetap data 30 hari. Ganti isi file PerformaStok.gs dengan versi terbaru, lalu Deploy → Manage deployments → Edit → New version → Deploy.';
      else { if (d.data) PSD.cache[key] = { data: d.data, prep: null }; PSD.err[key] = d.err || (d.data ? '' : 'Data performa stok belum tersedia.'); if (d.data && d.data.quick) loadPSFull(key, per); }
    }
    catch (e) { PSD.err[key] = 'Data performa stok tidak terbaca.'; }
    if (psKey() === key && ['#performa-stok', '#ringkas-scm'].indexOf(location.hash) >= 0) render(); else if (key === '30d') lapor();
  }).withFailureHandler(e => { if (PSD.loading === key) PSD.loading = ''; PSD.err[key] = 'Gagal memuat data performa stok: ' + (e && e.message ? e.message : e); if (psKey() === key) render(); })
    .getStockPerformance(!!force, per, per === 'custom' ? state.psFrom : '', per === 'custom' ? state.psTo : '');
}
 
function loadPSFull(key, per){
  if (PSD.upg[key]) return;
  PSD.upg[key] = 1;
  const f = per === 'custom' ? state.psFrom : '', t = per === 'custom' ? state.psTo : '';
  RUN().withSuccessHandler(txt => {
    PSD.upg[key] = 0;
    try { const d = JSON.parse(txt); if (d.data && !d.data.quick) { PSD.cache[key] = { data: d.data, prep: null }; if (psKey() === key && ['#performa-stok', '#ringkas-scm'].indexOf(location.hash) >= 0) render(); else if (key === '30d') lapor(); } else setTimeout(() => loadPSFull(key, per), 60000); } catch (e) {   }
  }).withFailureHandler(() => { PSD.upg[key] = 0; }).getStockPerformance(false, per, f, t, true);
}
function psPerBar(J){
  const cur = state.psPer || '30d', y = (J && J.to) || addDays(todayWita(), -1);
  const seg = '<div class="seg" role="group" aria-label="Periode performa stok">' + PS_PER.map(([k, l]) => '<button type="button" data-psper="' + k + '" aria-pressed="' + (k === cur) + '">' + l + '</button>').join('') + '</div>';
  const rng = cur === 'custom' ? '<span class="ps-range"><label class="field">Dari <input type="date" id="ps-from" min="2024-01-01" max="' + y + '" value="' + esc(state.psFrom || '') + '"></label><label class="field">s.d. <input type="date" id="ps-to" min="2024-01-01" max="' + y + '" value="' + esc(state.psTo || '') + '"></label><button type="button" class="btn-sm" data-psapply="1">Tampilkan</button></span>' : '';
  return '<div class="sort-bar ps-per"><span class="muted">Periode:</span>' + seg + rng + '</div>';
}
function psWire(){
  document.querySelectorAll('[data-psper]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.psper; state.psPer = k; state.psNU = state.psNO = 30;
    if (k === 'custom' && !state.psFrom) { const y = (PSD.cache['30d'] && PSD.cache['30d'].data.to) || addDays(todayWita(), -1); state.psFrom = y.slice(0, 8) + '01'; state.psTo = y; }
    saveState(); render();
  }));
  const ap = document.querySelector('[data-psapply]');
  if (ap) ap.addEventListener('click', () => { const f = document.getElementById('ps-from').value, t = document.getElementById('ps-to').value; if (!f || !t) return; state.psFrom = f <= t ? f : t; state.psTo = f <= t ? t : f; state.psNU = state.psNO = 30; saveState(); render(); });
  document.querySelectorAll('[data-psreload]').forEach(b => b.addEventListener('click', () => { loadPS(true); b.textContent = 'Memuat…'; b.disabled = true; }));
}
 
function psPrep(J){
  const hppCat = (DB.stock && DB.stock.hpp) || {}, days = J.days || 30;
  const outs = J.outlets.map(o => ({ id: String(o[0]), name: o[1], toko: DB.outletJenis && DB.outletJenis[o[0]] ? DB.outletJenis[o[0]] === 'Toko' : !!o[2], salesOk: !!o[3] }));
  const items = J.items.map(it => ({ n: it[0], sku: it[1], c: it[2], b: (DB.catBrand && DB.catBrand[it[2]]) || it[3] || 'TK', def: it[4] === 1, non: it[4] === 2 || !!(DB.catNon && DB.catNon[it[2]]), u: it[5] || hppCat[it[2]] || 0, uSrc: it[5] ? it[6] : hppCat[it[2]] ? 3 : 0, inv: !!it[7], rows: [] }));
  const rows = [];
  J.rows.forEach(r => {
    const it = items[r[0]], o = outs[r[1]];
    if (!it || !o || it.non) return;
    const q = o.salesOk ? r[7] : r[4], e = Math.max(0, r[3]), rate = Math.max(0, q) / days;
    const x = { it, o, b: J.quick ? e : Math.max(0, r[2]), e, q, net: r[5], cogs: r[6], v: e * it.u, vb: (J.quick ? e : Math.max(0, r[2])) * it.u, rate, cov: rate > 0 ? e / rate : (e > 0 ? Infinity : null), neg: r[3] < 0 };
    rows.push(x); it.rows.push(x);
  });
  items.forEach(it => { it.dc = it.rows.filter(x => !x.o.toko).reduce((a, x) => a + x.e, 0); });
  return { J, days, outs, items, rows, noCost: items.filter(it => !it.u && it.rows.some(x => x.e > 0)).length };
}
function psAgg(list, days){
  const a = { v: 0, vb: 0, net: 0, cogs: 0, pcs: 0, q: 0, n: list.length };
  list.forEach(x => { a.v += x.v; a.vb += x.vb; a.net += x.net; a.cogs += x.cogs; a.pcs += x.e; a.q += Math.max(0, x.q); });
  const avg = (a.v + a.vb) / 2, yr = 365 / days;
  a.gp = a.net - a.cogs; a.margin = a.net > 0 ? a.gp / a.net : null;
  a.dsi = a.cogs > 0 ? a.v / (a.cogs / days) : null;          
  a.to = avg > 0 && a.cogs > 0 ? a.cogs * yr / avg : null;      
  a.gmroi = avg > 0 ? a.gp * yr / avg : null;                   
  return a;
}
const psLvl = a => a.dsi == null ? (a.v > 0 ? 'bad' : 'neutral') : a.dsi <= 75 ? 'good' : a.dsi <= 120 ? 'warn' : 'bad';
const psStatus = a => ({ good: 'Produktif', warn: 'Perlu dipantau', bad: a.dsi == null ? 'Tidak ada penjualan' : 'Stok menumpuk', neutral: '—' })[psLvl(a)];
const psCovTxt = c => c == null ? '—' : c === Infinity ? 'tidak terjual' : c < 1 ? '< 1 hari' : num(c) + ' hari';
const psX = v => v == null || !isFinite(v) ? '—' : nf1.format(v) + '×';
function psShort(n){ return String(n || '').replace('TIGALAPANKAOS', 'TK'); }

function pagePerfStok(){
  const title = 'Performa Stok';
  if (CONFIG.mode !== 'moka') return card(title, '', '', '<div class="empty">Halaman ini membutuhkan koneksi Moka (data stok dan penjualan per item).</div>');
  const key = psKey(), E = PSD.cache[key], err = PSD.err[key] || '';
  if (!E) {
    if (!err && PSD.loading !== key) loadPS();
    after.push(psWire);
    const per = state.psPer || '30d', heavy = per !== '30d';
    return psPerBar(null) + card(title, '', '', '<div class="empty">' + (err ? esc(err) + (per === '30d' ? ' Data ini disalin dari Dashboard Direksi lama. Admin bisa menyalin ulang di menu Status Data.' : '') + ' <button type="button" class="btn-sm reload" data-psreload="1">Coba lagi</button>' :
      per === 'custom' && !(state.psFrom && state.psTo) ? 'Pilih tanggal lalu klik Tampilkan.' :
      'Memuat data stok dan penjualan per item' + (heavy ? ' untuk periode ini… (biasanya ±5–20 detik; periode yang sudah lewat seperti Bulan lalu ±1–2 menit saat pertama dibuka, berikutnya langsung terbuka)' : '… (±10–30 detik)')) + '</div>');
  }
  const P = E.prep || (E.prep = psPrep(E.data)), J = P.J, days = P.days;
  const hist = J.to < addDays(todayWita(), -1);   
  const perName = ({ '30d': days + ' hari terakhir', mtd: 'MTD', lm: 'Bulan lalu', ytd: 'YTD', custom: 'Rentang pilihan' })[state.psPer || '30d'];
  const dLbl = (state.psPer || '30d') === '30d' ? days + ' hari' : perName;
  const FB = state.brand, FS = state.store;
  const okB = x => FB === 'all' || x.it.b === FB;
  const scope = (FS === 'all' ? 'semua toko' : esc(storeName(FS))) + (FB === 'all' ? '' : ' · brand ' + esc(FB));
  const per = fmtDate(J.from) + ' – ' + fmtDate(J.to);

  
  const sRows = P.outs.map(o => ({ o, a: psAgg(P.rows.filter(x => x.o === o && okB(x)), days) }));
  const stores = sRows.filter(s => s.o.toko && (s.a.v > 0 || s.a.net > 0)), dcs = sRows.filter(s => !s.o.toko && s.a.v > 0);
  const T = psAgg(P.rows.filter(x => x.o.toko && okB(x)), days), Dc = psAgg(P.rows.filter(x => !x.o.toko && okB(x)), days);
  const sel = FS === 'all' ? null : stores.find(s => s.o.id === String(FS));
  const K = sel ? sel.a : T;
  const SK = state.psSort || 'gmroi', SD = state.psDir || -1;
  const val = (s, k) => k === 'name' ? psShort(s.o.name) : k === 'share' ? (T.v ? s.a.v / T.v : 0) - (T.net ? s.a.net / T.net : 0) : s.a[k] == null ? (SD < 0 ? -Infinity : Infinity) : s.a[k];
  stores.sort((a, b) => { const x = val(a, SK), y = val(b, SK); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * SD; });
  const arrow = k => SK === k ? (SD < 0 ? ' ↓' : ' ↑') : '';
  const sth = (k, label, r, tip) => '<th' + (r ? ' class="r"' : '') + ' aria-sort="' + (SK === k ? (SD < 0 ? 'descending' : 'ascending') : 'none') + '"><button type="button" class="th-sort' + (SK === k ? ' on' : '') + '" data-pssort="' + k + '"' + (tip ? ' title="' + esc(tip) + '"' : ' title="Urutkan"') + '>' + label + arrow(k) + '</button></th>';
  const maxSh = Math.max(0.01, ...stores.map(s => Math.max(T.v ? s.a.v / T.v : 0, T.net ? s.a.net / T.net : 0)));
  const bar = (v, c) => '<div class="mini-bar" style="width:56px"><i style="width:' + Math.min(100, v / maxSh * 100).toFixed(1) + '%;background:' + c + '"></i></div>';

  let html = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>' +
    'Sumber: Moka — stok per item (stok awal ' + fmtDate(J.from) + ', stok akhir ' + fmtDate(J.to) + ') dan laporan penjualan per item ' + per + ' (' + days + ' hari). ' +
    '<b>Nilai stok</b> = stok akhir × HPP per pcs item itu (rata-rata HPP penjualan periode ini; item yang belum terjual memakai rata-rata kategorinya). <b>Revenue</b> = penjualan bersih (setelah diskon & refund). <b>HPP</b> = harga pokok barang yang terjual. ' +
    '<b>Stok cukup</b> = nilai stok ÷ rata-rata HPP terjual per hari selama periode. Laju jual SKU = rata-rata pcs per hari selama periode. <b>Perputaran</b> = HPP terjual setahun ÷ rata-rata nilai stok. <b>GMROI</b> = laba kotor setahun ÷ rata-rata nilai stok (berapa rupiah laba kotor dari setiap Rp1 stok). ' +
    'Status toko: Produktif ≤ 75 hari, Perlu dipantau 76–120 hari, Stok menumpuk > 120 hari. Barang non-produk (plastik, bahan DTF, dll.) tidak dihitung; brand mengikuti sheet Kategori. Data 30 hari, MTD dan YTD disiapkan otomatis tiap hari; periode lain ditarik saat pertama dibuka lalu disimpan (dibuat ' + esc(J.built || '') + ').' +
    (P.noCost ? ' ' + num(P.noCost) + ' item belum punya HPP sehingga nilai stoknya 0.' : '') +
    (err ? ' <b>Pembaruan terakhir gagal</b> (' + esc(err) + '), yang tampil data sebelumnya.' : '') +
    ' <button type="button" class="link" data-psreload="1">' + (PSD.loading === key ? 'Memuat…' : 'Muat ulang') + '</button></span></div>';

  html += psPerBar(J) + (hist ? '<div class="note" style="background:var(--warn-soft);color:var(--warn-ink);margin-bottom:12px"><span>Periode ini berakhir ' + fmtDate(J.to) + ': stok yang tampil adalah <b>posisi akhir periode</b>, bukan stok saat ini. Daftar SKU di bawah dipakai untuk evaluasi, bukan untuk kiriman hari ini.</span></div>' : '') + '<div class="sec-h"><h2>Performa stok · ' + esc(perName) + '</h2><div class="kpi-s" style="display:block;margin:-4px 0 10px">' + per + ' · ' + scope + (J.quick ? ' · <span class="pill info">' + (PSD.upg[key] ? '<span class="ps-spin"></span>' : '') + 'Versi cepat: perputaran & GMROI sementara dihitung dari stok akhir. Versi lengkap sedang disiapkan, halaman diperbarui otomatis.</span>' : '') + '</div></div><div class="grid g-kpi">';
  html += kpi('Total nilai stok' + (sel ? '' : ' di toko'), '', rpS(K.v), ['HPP · ' + num(K.pcs) + ' pcs · posisi ' + fmtDateShort(J.to), sel ? 'Porsi ' + pct(T.v ? K.v / T.v : null) + ' dari stok semua toko' : 'Di DC ' + rpS(Dc.v) + ' · toko + DC ' + rpS(T.v + Dc.v)]);
  html += kpi('Revenue ' + dLbl, '', rpS(K.net), [num(K.q) + ' pcs terjual', sel ? 'Porsi ' + pct(T.net ? K.net / T.net : null) + ' dari revenue semua toko' : 'Rata-rata ' + rpS(K.net / days) + ' per hari']);
  html += kpi('HPP dari revenue', '', rpS(K.cogs), ['Laba kotor ' + rpS(K.gp) + ' · margin ' + pct(K.margin), 'HPP ' + pct(K.net ? K.cogs / K.net : null) + ' dari revenue']);
  html += kpi('Produktivitas stok', '', '<span class="pill ' + psLvl(K) + '" style="font-size:inherit;padding:2px 10px">' + (K.dsi == null ? '—' : num(K.dsi) + ' hari') + '</span>', ['Stok cukup untuk ' + (K.dsi == null ? '—' : num(K.dsi) + ' hari') + ' penjualan · ' + psStatus(K), 'Perputaran ' + psX(K.to) + '/tahun · GMROI ' + psX(K.gmroi)]);
  html += '</div>';

  
  const tr = stores.map((s, i) => {
    const a = s.a, own = sel && s === sel, shV = T.v ? a.v / T.v : 0, shN = T.net ? a.net / T.net : 0;
    return '<tr' + (own ? ' class="hl-own"' : '') + '><td class="r muted">' + (i + 1) + '</td><td class="name"><button type="button" class="link" data-store-stay="' + esc(s.o.id) + '">' + esc(psShort(s.o.name)) + '</button></td>' +
      '<td class="r">' + rpS(a.v) + '<span class="sub-v">' + num(a.pcs) + ' pcs</span></td><td class="r">' + rpS(a.net) + '</td><td class="r">' + rpS(a.cogs) + '</td>' +
      '<td class="r">' + rpS(a.gp) + '<span class="sub-v">margin ' + pct(a.margin) + '</span></td>' +
      '<td>' + bar(shV, 'var(--series-1)') + '<span class="kpi-s" style="display:inline">' + pct(shV) + '</span><br>' + bar(shN, 'var(--series-2)') + '<span class="kpi-s" style="display:inline">' + pct(shN) + '</span></td>' +
      '<td class="r"><span class="pill ' + psLvl(a) + '">' + (a.dsi == null ? '—' : num(a.dsi) + ' hari') + '</span></td><td class="r">' + psX(a.to) + '</td><td class="r"><b>' + psX(a.gmroi) + '</b></td><td>' + psStatus(a) + '</td></tr>';
  }).join('');
  const totRow = '<tr class="tot"><td></td><td>TOTAL TOKO</td><td class="r">' + rpS(T.v) + '</td><td class="r">' + rpS(T.net) + '</td><td class="r">' + rpS(T.cogs) + '</td><td class="r">' + rpS(T.gp) + '<span class="sub-v">margin ' + pct(T.margin) + '</span></td><td></td><td class="r"><span class="pill ' + psLvl(T) + '">' + (T.dsi == null ? '—' : num(T.dsi) + ' hari') + '</span></td><td class="r">' + psX(T.to) + '</td><td class="r">' + psX(T.gmroi) + '</td><td>' + psStatus(T) + '</td></tr>';
  const dcRow = dcs.map(s => '<tr><td></td><td>' + esc(psShort(s.o.name)) + ' <span class="pill neutral">gudang</span></td><td class="r">' + rpS(s.a.v) + '<span class="sub-v">' + num(s.a.pcs) + ' pcs</span></td><td class="r muted" colspan="8">stok cadangan untuk semua toko (cukup ±' + (T.cogs > 0 ? num(s.a.v / (T.cogs / days)) + ' hari penjualan toko' : '—') + ')</td></tr>').join('');
  html += card('Produktivitas kelola stok per toko', 'Klik judul kolom untuk mengurutkan · ' + (FB === 'all' ? 'semua brand' : 'brand ' + esc(FB)) + ' · ' + esc(perName) + ' · ' + per,
    '', '<div class="legend"><span><i style="background:var(--series-1);height:6px"></i>Porsi nilai stok</span><span><i style="background:var(--series-2);height:6px"></i>Porsi revenue</span><span class="muted">porsi stok jauh di atas porsi revenue = stok kurang produktif</span></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">#</th>' + sth('name', 'Toko') + sth('v', 'Nilai stok', 1) + sth('net', 'Revenue', 1) + sth('cogs', 'HPP terjual', 1) + sth('gp', 'Laba kotor', 1) + sth('share', 'Porsi stok / revenue', 0, 'Urutkan: selisih porsi stok dan porsi revenue') + sth('dsi', 'Stok cukup', 1) + sth('to', 'Perputaran /thn', 1) + sth('gmroi', 'GMROI', 1) + '<th>Status</th></tr></thead><tbody>' +
    (tr || '<tr><td colspan="11" class="empty">Belum ada data toko.</td></tr>') + totRow + dcRow + '</tbody></table></div>');

  
  const inScope = x => x.o.toko && okB(x) && (FS === 'all' || x.o.id === String(FS)) && x.it.inv;
  const minQ = Math.max(3, Math.round(5 * days / 30));   
  const covU = [7, 14, 30].indexOf(+state.psCov) >= 0 ? +state.psCov : PS_COV.under;
  const under = P.rows.filter(x => inScope(x) && !x.it.def && x.q >= minQ && x.cov != null && x.cov < covU).sort((a, b) => b.q - a.q);
  const over = P.rows.filter(x => inScope(x) && x.e > 0 && x.cov != null && x.cov > PS_COV.over).sort((a, b) => b.v - a.v);
  const dead = over.filter(x => !(x.q > 0));
  const sumK = (L, f) => L.reduce((a, x) => a + f(x), 0);
  const needOf = x => Math.max(0, Math.ceil(x.rate * PS_COV.target - x.e));
  const price = x => x.q > 0 && x.net > 0 ? x.net / x.q : 0;
  const gapRev = sumK(under, x => Math.max(0, x.rate * covU - x.e) * price(x));   
  
  const otherOver = x => x.it.rows.filter(y => y !== x && y.o.toko && y.e > 0 && (y.cov === Infinity || y.cov > PS_COV.over)).sort((a, b) => b.e - a.e)[0];
  const otherNeed = x => x.it.rows.filter(y => y !== x && y.o.toko && y.q >= 3 && y.cov != null && y.cov < PS_COV.target).sort((a, b) => b.rate - a.rate)[0];
  const moveRows = over.filter(x => otherNeed(x)), moveVal = sumK(moveRows, x => { const y = otherNeed(x); return Math.min(x.e, Math.max(0, Math.ceil(y.rate * PS_COV.target - y.e))) * x.it.u; });
  const dcCover = under.filter(x => x.it.dc >= Math.max(1, needOf(x))).length;

  
  const byG = stores.filter(s => s.a.gmroi != null).slice().sort((a, b) => b.a.gmroi - a.a.gmroi);
  const best = byG.slice(0, 3), worst = byG.slice(-3).reverse().filter(s => best.indexOf(s) < 0);
  const heavy = stores.filter(s => T.v && T.net && s.a.v / T.v - s.a.net / T.net > 0.03).sort((a, b) => (b.a.v / T.v - b.a.net / T.net) - (a.a.v / T.v - a.a.net / T.net));
  const nm = s => '<b>' + esc(psShort(s.o.name)) + '</b>';
  const catOver = {}; over.forEach(x => { const c = catOver[x.it.c] || (catOver[x.it.c] = { v: 0, n: 0 }); c.v += x.v; c.n++; });
  const catTop = Object.keys(catOver).sort((a, b) => catOver[b].v - catOver[a].v).slice(0, 3);
  const baseV = sel ? sel.a.v : T.v;
  const pts = [];
  pts.push('Stok ' + (sel ? 'toko ini' : 'semua toko') + ' bernilai <b>' + rpS(K.v) + '</b> (HPP) dan menghasilkan revenue <b>' + rpS(K.net) + '</b> dengan HPP <b>' + rpS(K.cogs) + '</b> dalam ' + days + ' hari. Artinya stok ' + (hist ? 'akhir periode' : 'saat ini') + ' cukup untuk ±<b>' + (K.dsi == null ? '—' : num(K.dsi)) + ' hari</b> penjualan, berputar ' + psX(K.to) + ' setahun, dan setiap Rp1 stok menghasilkan ±Rp' + (K.gmroi == null ? '—' : nf2.format(K.gmroi)) + ' laba kotor per tahun.');
  if (!sel && best.length) pts.push('Toko paling produktif mengelola stok: ' + best.map(s => nm(s) + ' (GMROI ' + psX(s.a.gmroi) + ', stok ' + num(s.a.dsi) + ' hari)').join(', ') + '. Stoknya cepat berputar menjadi penjualan.');
  if (!sel && worst.length) pts.push('Paling kurang produktif: ' + worst.map(s => nm(s) + ' (GMROI ' + psX(s.a.gmroi) + ', stok ' + (s.a.dsi == null ? '—' : num(s.a.dsi) + ' hari') + ')').join(', ') + '. Modal tertahan di stok yang lambat terjual.');
  if (!sel && heavy.length) pts.push('Porsi stok lebih besar dari porsi revenue di ' + heavy.slice(0, 4).map(s => nm(s) + ' (stok ' + pct(s.a.v / T.v) + ' vs revenue ' + pct(s.a.net / T.net) + ')').join(', ') + ' — kandidat pengurangan kiriman atau pemindahan stok ke toko yang lebih laku.');
  if (sel) pts.push(nm(sel) + ' memegang ' + pct(T.v ? sel.a.v / T.v : null) + ' nilai stok toko dan menghasilkan ' + pct(T.net ? sel.a.net / T.net : null) + ' revenue toko; peringkat GMROI ke-' + (byG.indexOf(sel) + 1) + ' dari ' + byG.length + ' toko. Status: <b>' + psStatus(sel.a) + '</b>.');
  pts.push('<b>' + num(under.length) + ' SKU laku tetapi stoknya kurang</b> (terjual ≥ ' + minQ + ' pcs dalam ' + days + ' hari, stok < ' + covU + ' hari' + (under.filter(x => x.e === 0).length ? ', ' + num(under.filter(x => x.e === 0).length) + ' di antaranya sudah kosong' : '') + '). Bila tidak diisi, potensi revenue yang hilang ±<b>' + rpS(gapRev) + '</b> dalam ' + covU + ' hari ke depan. ' + num(dcCover) + ' di antaranya bisa langsung dipenuhi dari stok DC.');
  pts.push('<b>Stok lambat ' + rpS(sumK(over, x => x.v)) + '</b> (' + pct(baseV ? sumK(over, x => x.v) / baseV : null) + ' dari nilai stok) cukup untuk lebih dari ' + PS_COV.over + ' hari, termasuk <b>' + rpS(sumK(dead, x => x.v)) + '</b> yang tidak terjual sama sekali dalam ' + days + ' hari' + (catTop.length ? '. Terbesar di kategori ' + catTop.map(c => '<b>' + esc(c) + '</b> ' + rpS(catOver[c].v)).join(', ') : '') + '.');
  if (moveRows.length) pts.push(num(moveRows.length) + ' SKU yang menumpuk di satu toko justru laku dan stoknya tipis di toko lain — pemindahan antar toko senilai ±<b>' + rpS(moveVal) + '</b> bisa mengurangi stok lambat sekaligus menutup kekurangan tanpa produksi baru.');
  const recs = [];
  if (under.length) recs.push('Prioritaskan pengiriman/produksi untuk daftar <b>Laku tapi stok kurang</b> (urut dari yang paling laku), mulai dari yang stok DC-nya tersedia.');
  if (moveRows.length) recs.push('Jalankan transfer antar toko sesuai kolom <b>Saran</b> di daftar stok lambat sebelum menambah kiriman baru.');
  if (dead.length) recs.push('Untuk stok yang tidak terjual ' + days + ' hari: tahan kiriman, tarik ke DC atau jadikan promo/bundling.');
  if (!sel && worst.length) recs.push('Tinjau pola kiriman ke ' + worst.map(s => esc(psShort(s.o.name))).join(', ') + ' — sesuaikan jumlah kiriman dengan laju jual per SKU.');
  html += card('Analisis', esc(perName) + ' · ' + scope + ' · ' + per, '', '<ul class="ps-ana">' + pts.map(p => '<li>' + p + '</li>').join('') + '</ul>' + (recs.length ? '<div class="ps-rec"><b>Langkah yang disarankan</b><ol>' + recs.map(r => '<li>' + r + '</li>').join('') + '</ol></div>' : ''));

  
  const nU = state.psNU || 30, nO = state.psNO || 30;
  const itemCell = x => '<td class="name"><button type="button" class="link" data-pstrack="' + esc(x.it.n) + '" title="Lacak SKU ini">' + esc(x.it.n) + '</button><span class="sub-v">' + esc([x.it.sku, x.it.c, x.it.b].filter(Boolean).join(' · ')) + '</span></td>';
  const storeCell = x => '<td>' + esc(psShort(x.o.name)) + '</td>';
  const covPill = (x, lv) => '<span class="pill ' + lv + '">' + psCovTxt(x.cov) + '</span>';
  const segC = '<div class="sort-bar"><span class="muted">Stok kurang dari:</span><div class="seg" role="group" aria-label="Batas hari stok">' + [7, 14, 30].map(d => '<button type="button" data-pscov="' + d + '" aria-pressed="' + (d === covU) + '">' + d + ' hari</button>').join('') + '</div></div>';
  const uT = under.slice(0, nU).map((x, i) => {
    const need = needOf(x), oo = otherOver(x), src = x.it.dc > 0 ? 'DC ' + num(Math.min(x.it.dc, need)) + ' pcs' + (x.it.dc < need ? ' (kurang ' + num(need - x.it.dc) + ')' : '') : oo ? 'dari ' + esc(psShort(oo.o.name)) + ' (stok ' + num(oo.e) + ')' : '<span class="pill bad">DC kosong — produksi</span>';
    return '<tr><td class="r muted">' + (i + 1) + '</td>' + itemCell(x) + storeCell(x) + '<td class="r"><b>' + num(x.q) + '</b><span class="sub-v">' + nf1.format(x.rate) + '/hari</span></td><td class="r">' + num(x.e) + '</td><td class="r">' + covPill(x, x.e === 0 ? 'bad' : 'warn') + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + num(x.it.dc) + '</td><td class="r"><b>' + num(need) + '</b> pcs</td><td>' + src + '</td></tr>';
  }).join('');
  html += card('SKU paling laku tapi stok kurang', num(under.length) + ' SKU-toko · terjual ≥ ' + minQ + ' pcs dalam ' + days + ' hari dan stok tinggal < ' + covU + ' hari · urut dari yang paling laku · saran kirim = cukup untuk ' + PS_COV.target + ' hari', '',
    segC + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">#</th><th>SKU / item</th><th>Toko</th><th class="r">Terjual ' + esc(dLbl) + '</th><th class="r">Stok</th><th class="r">Cukup</th><th class="r">Revenue ' + esc(dLbl) + '</th><th class="r">Stok DC</th><th class="r">Saran kirim</th><th>Sumber</th></tr></thead><tbody>' +
    (uT || '<tr><td colspan="10" class="empty">Tidak ada SKU laku yang kekurangan stok.</td></tr>') + '</tbody></table></div>' +
    (under.length > nU ? '<div class="tbl-bar"><button type="button" class="btn-tbl" data-psmore="u">Tampilkan 30 lagi (' + num(under.length - nU) + ' tersisa)</button></div>' : ''));

  const oT = over.slice(0, nO).map((x, i) => {
    const y = otherNeed(x), mv = y ? Math.min(x.e, Math.max(1, Math.ceil(y.rate * PS_COV.target - y.e))) : 0;
    const sug = y ? 'Pindah ' + num(mv) + ' pcs ke <b>' + esc(psShort(y.o.name)) + '</b> (laku ' + num(y.q) + ' pcs, stok ' + num(y.e) + ')' : x.q > 0 ? 'Kurangi kiriman · promo' : 'Tarik ke DC / promo / bundling';
    return '<tr><td class="r muted">' + (i + 1) + '</td>' + itemCell(x) + storeCell(x) + '<td class="r">' + num(x.e) + '</td><td class="r"><b>' + rpS(x.v) + '</b></td><td class="r">' + num(Math.max(0, x.q)) + '</td><td class="r">' + covPill(x, x.q > 0 ? 'warn' : 'bad') + '</td><td>' + sug + '</td></tr>';
  }).join('');
  html += card('SKU stok banyak tapi kurang laku', num(over.length) + ' SKU-toko · stok cukup > ' + PS_COV.over + ' hari atau tidak terjual dalam ' + days + ' hari · nilai ' + rpS(sumK(over, x => x.v)) + ' · urut dari nilai stok terbesar', '',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">#</th><th>SKU / item</th><th>Toko</th><th class="r">Stok</th><th class="r">Nilai stok</th><th class="r">Terjual ' + esc(dLbl) + '</th><th class="r">Cukup</th><th>Saran</th></tr></thead><tbody>' +
    (oT || '<tr><td colspan="8" class="empty">Tidak ada stok berlebih.</td></tr>') + '</tbody></table></div>' +
    (over.length > nO ? '<div class="tbl-bar"><button type="button" class="btn-tbl" data-psmore="o">Tampilkan 30 lagi (' + num(over.length - nO) + ' tersisa)</button></div>' : ''));
 
 
  html += psPipeCard();
  html += card('Lacak per SKU', 'Ketik nama item atau SKU untuk melihat stok, penjualan, dan hari stok di setiap toko', '',
    '<input id="ps-q" type="search" autocomplete="off" placeholder="mis. HITAM 24S PDK L atau kode SKU" value="' + esc(state.psQ || '') + '" aria-label="Cari SKU" class="ps-inp"><div id="ps-res" style="margin-top:12px">' + psTrackHtml(P) + '</div>', 'ps-track');
 
  after.push(() => {
    document.querySelectorAll('[data-pssort]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.pssort; if (state.psSort === k || (!state.psSort && k === 'gmroi')) state.psDir = -(state.psDir || -1); else { state.psSort = k; state.psDir = k === 'name' ? 1 : -1; } render(); }));
    document.querySelectorAll('[data-pscov]').forEach(b => b.addEventListener('click', () => { state.psCov = +b.dataset.pscov; state.psNU = 30; render(); }));
    document.querySelectorAll('[data-psmore]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.psmore === 'u' ? 'psNU' : 'psNO'; state[k] = (state[k] || 30) + 30; render(); }));
    psWire();
    document.querySelectorAll('[data-pstrack]').forEach(b => b.addEventListener('click', () => { state.psQ = b.dataset.pstrack; const q = document.getElementById('ps-q'), box = document.getElementById('ps-res'); if (q) { q.value = state.psQ; box.innerHTML = psTrackHtml(P); q.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }));
    const q = document.getElementById('ps-q'), box = document.getElementById('ps-res');
    if (q) { let t = null; q.addEventListener('input', () => { state.psQ = q.value; clearTimeout(t); t = setTimeout(() => { box.innerHTML = psTrackHtml(P); }, 220); }); }
  });
  return html;
}
function tvLinkHtml(PP){ if (!PP) return ''; const nm = esc(PP.file || 'TRACKING VENDOR.xlsx'); return (PP.link ? '<a href="' + esc(PP.link) + '" target="_blank" rel="noopener" title="Buka TRACKING VENDOR di SharePoint">' + nm + ' ↗</a>' : nm) + (PP.via ? ' <span class="muted">via ' + esc(PP.via) + '</span>' : ''); }
function psPipeTxt(n){
  const PP = TSD.ppic;
  if (!PP) { if (!TSD.loaded && !TSD.loading) loadTS(); return ''; }
  const p = PP.items && PP.items[String(n).toUpperCase().replace(/\s+/g, ' ').trim()];
  if (!p) return '<div class="kpi-s" style="margin-bottom:6px">Pipeline vendor (' + tvLinkHtml(PP) + '): tidak ada WIP, on delivery atau intransit.</div>';
  const det = p[4] || [], etas = det.filter(d => d[0] === 'OD' && /^\d{4}-/.test(d[5] || '')).map(d => d[5]).sort(), vs = {};
  det.forEach(d => { vs[d[2]] = (vs[d[2]] || 0) + (+d[3] || 0); });
  const vt = Object.entries(vs).sort((a, b) => b[1] - a[1]).slice(0, 3).map(v => esc(v[0])).join(', ');
  return '<div class="kpi-s" style="margin-bottom:6px">Pipeline vendor (' + tvLinkHtml(PP) + (PP.dataUpdate ? ', data ' + esc(PP.dataUpdate) : '') + '): WIP <b>' + num(p[1]) + '</b> · on delivery <b>' + num(p[2]) + '</b>' + (etas[0] ? ' (tiba ±' + fmtDate(etas[0]) + ')' : '') + ' · intransit DC <b>' + num(p[3]) + '</b> · total pipeline <b>' + num(p[1] + p[2] + p[3]) + ' pcs</b>' + (vt ? ' · vendor: ' + vt : '') + '</div>';
}
function psPipeCard(){
  const ttl = 'Pipeline vendor (TRACKING VENDOR)', PP = TSD.ppic;
  if (!PP) { if (!TSD.loaded && !TSD.loading) loadTS(); return card(ttl, '', '', '<div class="empty">' + (TSD.loading || !TSD.loaded ? 'Memuat data WIP dan on delivery…' : 'Data TRACKING VENDOR belum ditarik. Di editor Apps Script jalankan tarikTrackingVendorSekarang.') + '</div>'); }
  const T = PP.totals || {}, V = (PP.vendors || []).filter(v => v[1] + v[2] + v[3] > 0);
  const rows = V.map(v => '<tr><td class="name">' + esc(v[0]) + '</td><td class="r">' + num(v[1]) + '</td><td class="r">' + num(v[2]) + '</td><td class="r">' + num(v[3]) + '</td><td class="r"><b>' + num(v[1] + v[2] + v[3]) + '</b></td><td class="r">' + num(v[4]) + '</td><td class="r">' + num(v[5]) + '</td></tr>').join('');
  return card(ttl, 'WIP, on delivery dan intransit per vendor · semua brand' + (PP.dataUpdate ? ' · data ' + esc(PP.dataUpdate) : '') + (PP.at ? ' · dibaca ' + esc(PP.at) : ''), '',
    '<div class="kpi-s" style="margin-bottom:8px">Sumber ' + tvLinkHtml(PP) + (PP.dataFile ? ' · ' + esc(PP.dataFile) : '') + '</div>' +
    '<div class="kpi-s" style="margin-bottom:8px">WIP <b>' + num(T.wip) + '</b> · on delivery <b>' + num(T.od) + '</b> · intransit (tiba DC, belum put away) <b>' + num(T.tiba) + '</b> · total pipeline <b>' + num((T.wip || 0) + (T.od || 0) + (T.tiba || 0)) + ' pcs</b> · sudah put away ' + num(T.putAway) + (T.reject ? ' · reject ' + num(T.reject) : '') + '</div>' +
    (rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Vendor</th><th class="r">WIP</th><th class="r">On delivery</th><th class="r">Intransit</th><th class="r">Total pipeline</th><th class="r">Put away</th><th class="r">Reject</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : ''));
}
function psTrackHtml(P){
  const raw = String(state.psQ || '').trim().toUpperCase();
  if (raw.length < 2) return '<div class="kpi-s">Contoh: klik nama item di daftar di atas untuk langsung melacaknya.</div>';
  const toks = raw.split(/\s+/), days = P.days, FB = state.brand;
  let hits = P.items.filter(it => it.rows.length && (FB === 'all' || it.b === FB) && toks.every(t => it.n.indexOf(t) >= 0 || String(it.sku).toUpperCase().indexOf(t) >= 0));
  const exact = hits.filter(it => it.n === raw || String(it.sku).toUpperCase() === raw);
  if (exact.length) hits = exact;
  if (!hits.length) return '<div class="empty">Tidak ada item yang cocok' + (FB === 'all' ? '' : ' di brand ' + esc(FB)) + '.</div>';
  hits.sort((a, b) => b.rows.reduce((s, x) => s + Math.max(0, x.q), 0) - a.rows.reduce((s, x) => s + Math.max(0, x.q), 0));
  const lvOf = x => !x.o.toko ? ['neutral', 'gudang'] : x.cov == null ? ['neutral', '—'] : x.cov === Infinity ? ['bad', 'Tidak laku'] : x.q >= 5 && x.cov < PS_COV.under ? ['bad', 'Kurang stok'] : x.cov > PS_COV.over ? ['warn', 'Lambat'] : ['good', 'Sehat'];
  const block = it => {
    const L = it.rows.slice().sort((a, b) => (b.o.toko - a.o.toko) || (b.q - a.q) || (b.e - a.e)), A = psAgg(L.filter(x => x.o.toko), days);
    const t = L.map(x => { const [lv, tx] = lvOf(x); return '<tr><td class="name">' + esc(psShort(x.o.name)) + '</td><td class="r">' + (P.J.quick ? '<span class="muted">—</span>' : num(x.b)) + '</td><td class="r">' + num(Math.max(0, x.q)) + '<span class="sub-v">' + (x.rate ? nf1.format(x.rate) + '/hari' : '') + '</span></td><td class="r"><b>' + num(x.e) + '</b>' + (x.neg ? '<span class="sub-v" style="color:var(--bad-ink)">minus di Moka</span>' : '') + '</td><td class="r">' + (x.o.toko ? psCovTxt(x.cov) : '—') + '</td><td class="r">' + rpS(x.v) + '</td><td class="r">' + rpS(x.net) + '</td><td class="r">' + rpS(x.cogs) + '</td><td class="r">' + (x.net > 0 ? pct((x.net - x.cogs) / x.net) : '—') + '</td><td><span class="pill ' + lv + '">' + tx + '</span></td></tr>'; }).join('');
    return '<div class="ts-prod"><div style="display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;margin-bottom:6px"><b style="font-size:15px">' + esc(it.n) + '</b><span class="kpi-s">' + esc([it.sku, it.c, 'brand ' + it.b].filter(Boolean).join(' · ')) + ' · HPP ' + (it.u ? rp(it.u) + '/pcs' + (it.uSrc === 1 ? '' : ' (rata-rata kategori)') : 'belum ada') + '</span></div>' +
    psPipeTxt(it.n) + '<div class="kpi-s" style="margin-bottom:8px">Stok toko <b>' + num(A.pcs) + ' pcs</b> (' + rpS(A.v) + ') · DC <b>' + num(it.dc) + ' pcs</b> · terjual ' + days + ' hari <b>' + num(A.q) + ' pcs</b> · revenue ' + rpS(A.net) + ' · HPP ' + rpS(A.cogs) + ' · stok toko cukup ' + (A.q > 0 ? num(A.pcs / (A.q / days)) + ' hari' : 'tidak terjual') + '</div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lokasi</th><th class="r">Stok awal</th><th class="r">Terjual</th><th class="r">Stok akhir</th><th class="r">Cukup</th><th class="r">Nilai stok</th><th class="r">Revenue</th><th class="r">HPP</th><th class="r">Margin</th><th>Status</th></tr></thead><tbody>' + t + '</tbody></table></div></div>';
  };
  return (hits.length > 1 ? '<div class="kpi-s" style="margin-bottom:8px">' + num(hits.length) + ' item cocok' + (hits.length > 5 ? ', tampil 5 yang paling laku (perjelas kata kunci)' : '') + '</div>' : '') + hits.slice(0, 5).map(block).join('');
}
 
 
const LOSTD = { data: null, stock: null, loading: false, err: '' };
function lostPrep(L){
  if (!L) return null;
  const t0 = Date.parse(L.base + 'T00:00:00Z'), cache = {};
  L.rows.forEach(r => { r[0] = cache[r[0]] || (cache[r[0]] = new Date(t0 + r[0] * 864e5).toISOString().slice(0, 10)); });
  return L;
}
function loadLost(force){
  if (LOSTD.loading || CONFIG.mode !== 'moka') return;
  LOSTD.loading = true;
  RUN().withSuccessHandler(txt => {
    LOSTD.loading = false;
    try { const d = JSON.parse(txt); LOSTD.data = lostPrep(d.lost); LOSTD.stock = d.stock || null; LOSTD.err = d.err || (d.lost ? '' : 'Data lost sale belum tersedia.'); }
    catch (e) { LOSTD.err = 'Data lost sale tidak terbaca.'; }
    render();
  }).withFailureHandler(e => { LOSTD.loading = false; LOSTD.err = 'Gagal memuat data lost sale: ' + (e && e.message ? e.message : e); render(); }).getLostSaleData(!!force);
}
const LOST_OUT = { 'Batal': 'hilang', 'Ambil ready': 'hilang', 'Menunggu': 'tunggu', 'Dialihkan': 'selamat', 'Toko lain': 'selamat' };   
 
function lostCompute(L, q){
  const sIdx = q.store === 'all' ? -1 : L.stores.findIndex(s => s[0] === q.store), bIdx = q.brand === 'all' ? -1 : L.brands.indexOf(q.brand);
  const okS = i => q.store === 'all' || i === sIdx;
  const z = () => ({ n: 0, pcs: 0, rp: 0 }), add = (o, r) => { o.n++; o.pcs += r[6]; o.rp += r[7]; };
  const mk = () => ({ stok: z(), all: z(), na: z(), keep: z(), hilang: z(), tunggu: z(), selamat: z(), belum: z(), est: 0 });
  const cur = mk(), cmp = mk();
  const byStore = new Map(), byReason = new Map(), byAction = new Map(), prod = new Map(), cat = new Map(), na = new Map(), flows = new Map(), months = new Map(), byBrand = new Map();
  const demand = new Map(), waiting = new Map();
  const st = i => { let o = byStore.get(i); if (!o) byStore.set(i, o = { stok: z(), all: z(), hilang: 0, tunggu: 0, selamat: 0, na: z(), keepOut: 0, keepIn: 0 }); return o; };
  const tally = (T, r, grp, out) => {
    if (r[1] < 2) { add(T.all, r); if (grp === 'Stok') { add(T.stok, r); add(T[LOST_OUT[out] || 'belum'], r); if (r[12]) T.est++; } }
    else if (r[1] === 2) add(T.na, r); else add(T.keep, r);
  };
  L.rows.forEach(r => {
    if (bIdx >= 0 && r[3] !== bIdx) return;
    const tab = r[1], isKeep = tab === 3;
    const d = r[0], grp = L.reasons[r[8]][1], out = L.actions[r[9]][1];
    
    
    if (tab < 2 && grp === 'Stok' && d >= q.planFrom && out !== 'Toko lain') {
      const k = r[2] + '|' + r[5]; let x = demand.get(k);
      if (!x) demand.set(k, x = { s: r[2], p: r[5], c: r[4], pcs: 0, n: 0, rp: 0, cu: new Set(), last: '', wait: 0 });
      x.pcs += r[6]; x.n++; x.rp += r[7]; x.cu.add(r[10]); if (d > x.last) x.last = d; if (out === 'Menunggu') x.wait += r[6];
      if (out === 'Menunggu' && L.custs[r[10]] !== 'Retail') {
        const kc = r[10] + '|' + r[2]; let w = waiting.get(kc); if (!w) waiting.set(kc, w = { c: r[10], s: r[2], pcs: 0, rp: 0, n: 0, first: d, last: d });
        w.pcs += r[6]; w.rp += r[7]; w.n++; if (d < w.first) w.first = d; if (d > w.last) w.last = d;
      }
    }
    if (!(okS(r[2]) || (isKeep && r[14] >= 0 && okS(r[14])))) return;
    if (tab < 2 && (!q.asOf || d <= q.asOf)) { const m = d.slice(0, 7), o = months.get(m) || { stok: 0, lain: 0, pcs: 0 }; if (grp === 'Stok') { o.stok += r[7]; o.pcs += r[6]; } else o.lain += r[7]; months.set(m, o); }
    if (d >= q.cFrom && d <= q.cTo) tally(cmp, r, grp, out);
    if (d >= q.from && d <= q.to) {
      tally(cur, r, grp, out);
      if (tab < 2) {
        const S = st(r[2]); add(S.all, r);
        let B = byBrand.get(r[3]); if (!B) byBrand.set(r[3], B = { stok: z(), all: z() }); add(B.all, r); if (grp === 'Stok') add(B.stok, r);
        add(byReason.get(r[8]) || (byReason.set(r[8], z()), byReason.get(r[8])), r);
        if (grp === 'Stok') {
          add(S.stok, r); const k = LOST_OUT[out]; if (k) S[k] += r[7];
          add(byAction.get(r[9]) || (byAction.set(r[9], z()), byAction.get(r[9])), r);
          let p = prod.get(r[5]); if (!p) prod.set(r[5], p = { pcs: 0, rp: 0, n: 0, cat: r[4], st: new Map() });
          p.pcs += r[6]; p.rp += r[7]; p.n++; p.st.set(r[2], (p.st.get(r[2]) || 0) + r[6]);
          add(cat.get(r[4]) || (cat.set(r[4], z()), cat.get(r[4])), r);
        }
      } else if (tab === 2) {
        add(st(r[2]).na, r);
        let p = na.get(r[5]); if (!p) na.set(r[5], p = { n: 0, pcs: 0, b: r[3], st: new Map() });
        p.n++; p.pcs += r[6]; p.st.set(r[2], (p.st.get(r[2]) || 0) + 1);
      } else {
        if (okS(r[2])) st(r[2]).keepOut += r[6];
        if (r[14] >= 0 && okS(r[14])) st(r[14]).keepIn += r[6];
        const k = r[2] + '|' + r[14], f = flows.get(k) || { a: r[2], b: r[14], n: 0, pcs: 0 }; f.n++; f.pcs += r[6]; flows.set(k, f);
      }
    }
  });
  
  const K = q.stock, oi = {}; if (K) K.outlets.forEach((id, i) => { oi[id] = i; });
  const dcI = K && K.dc ? oi[K.dc] : undefined, remain = {};
  const own = {}; demand.forEach(x => { own[L.stores[x.s][0] + '|' + x.p] = x.pcs; });
  const plan = [...demand.values()].filter(x => x.pcs > 0).sort((a, b) => b.rp - a.rp).map(x => {
    const name = L.prods[x.p], sid = L.stores[x.s][0];
    const o = { s: x.s, p: x.p, c: x.c, need: x.pcs, n: x.n, rp: x.rp, cu: x.cu.size, last: x.last, wait: x.wait, have: null, dcStock: null, dc: 0, tf: [], make: 0, ready: 0, known: false };
    if (!K) return o;
    const arr = K.names[name];
    if (arr === undefined) return o;   
    o.known = true;
    const row = arr === 0 ? K.outlets.map(() => 0) : arr;
    let rem = remain[name]; if (!rem) rem = remain[name] = row.map((v, i) => Math.max(0, v - (i === dcI ? 0 : (own[K.outlets[i] + '|' + x.p] || 0))));
    o.have = oi[sid] != null ? row[oi[sid]] : null; o.dcStock = dcI != null ? row[dcI] : null;
    o.ready = Math.min(o.need, Math.max(0, o.have || 0));
    let short = o.need - o.ready;
    if (short > 0 && dcI != null && rem[dcI] > 0) { o.dc = Math.min(short, rem[dcI]); rem[dcI] -= o.dc; short -= o.dc; }
    if (short > 0) rem.map((v, i) => [i, v]).filter(e => e[0] !== dcI && e[0] !== oi[sid] && e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(e => { if (short <= 0) return; const t = Math.min(short, e[1]); o.tf.push([K.outlets[e[0]], t]); rem[e[0]] -= t; short -= t; });
    o.make = short;
    return o;
  }).filter(o => okS(o.s));
  return { cur, cmp, byStore, byReason, byAction, byBrand, prod, cat, na, flows, months, plan, waiting: [...waiting.values()].filter(w => okS(w.s)).sort((a, b) => b.rp - a.rp) };
}


const PROPD = { rows: null, loading: false, err: '', at: '' };
const PROP_DEPTS = ['COMMERCIAL', 'SALES & MARKETING', 'SCM', 'PRODUKSI', 'HRGA', 'FAT'];
function loadProposals(){
  if (PROPD.loading) return;
  if (CONFIG.mode !== 'moka') { PROPD.rows = []; PROPD.err = 'Menu Proposal hanya tersedia di web app (data Moka).'; return; }
  PROPD.loading = true; PROPD.err = '';
  RUN().withSuccessHandler(txt => { const o = JSON.parse(txt); PROPD.rows = o.rows || []; PROPD.at = o.at || ''; PROPD.formUrl = o.formUrl || ''; PROPD.needCode = !!o.needCode; PROPD.loading = false; propBadge(); if (location.hash.slice(1) === 'proposal') render(); })
    .withFailureHandler(e => { PROPD.loading = false; PROPD.err = String(e && e.message || e); if (!PROPD.rows) PROPD.rows = null; if (location.hash.slice(1) === 'proposal') render(); })
    .getProposals();
}
function propBadge(){
  const a = document.querySelector('#nav a[data-page="proposal"]'); if (!a || !PROPD.rows) return;
  let t = a.querySelector('.tag-alert'); const n = PROPD.rows.filter(r => r.status === 'Menunggu').length;
  if (!n) { if (t) t.remove(); return; }
  if (!t) { t = document.createElement('span'); t.className = 'tag-alert'; a.appendChild(t); }
  t.textContent = n > 99 ? '99+' : n; t.setAttribute('aria-label', n + ' proposal menunggu approval'); t.title = n + ' proposal menunggu approval Direksi';
}
function propAge(r){ const d = String(r.tanggal_masuk || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null; return Math.max(0, Math.round((Date.parse(todayWita() + 'T00:00:00Z') - Date.parse(d + 'T00:00:00Z')) / 864e5)); }
function propStatusPill(st){ return '<span class="pill ' + ({ Menunggu: 'warn', Revisi: 'info', Disetujui: 'good', Ditolak: 'bad' }[st] || 'neutral') + '">' + esc(st) + '</span>'; }
function pageProposal(){
  if (!PROPD.rows && !PROPD.loading && !PROPD.err) loadProposals();
  after.push(() => { const e = document.getElementById('page-sub'); if (e) e.textContent = 'Proposal dari departemen yang menunggu keputusan Direktur' + (PROPD.at ? ' · diperbarui ' + PROPD.at : ''); });
  if (!PROPD.rows) return PROPD.err ? card('Proposal belum bisa dimuat', esc(PROPD.err), '', '<button type="button" class="btn-sm reload" data-propreload>Coba lagi</button>') : '<div class="card"><div class="empty">Memuat daftar proposal…</div></div>';
  const R = PROPD.rows, wait = R.filter(r => r.status === 'Menunggu'), rev = R.filter(r => r.status === 'Revisi');
  const ages = wait.map(propAge).filter(a => a != null), old = ages.length ? Math.max(...ages) : 0, over7 = ages.filter(a => a > 7).length;
  const mth = todayWita().slice(0, 7), decided = R.filter(r => String(r.tanggal_keputusan).slice(0, 7) === mth);
  const sumN = a => a.reduce((t, r) => t + (+r.nilai_rp || 0), 0);
  let html = '<div class="grid g-kpi">' +
    kpi('Menunggu keputusan', '', num(wait.length), [(sumN(wait) ? 'Total nilai ' + rp(sumN(wait)) : 'proposal')]) +
    kpi('Menunggu paling lama', '', old + ' hari', [(over7 ? '<span class="pill bad">' + over7 + ' proposal > 7 hari</span>' : 'semua ≤ 7 hari')]) +
    kpi('Diminta revisi', '', num(rev.length), ['menunggu perbaikan dari departemen']) +
    kpi('Diputuskan bulan ini', '', num(decided.length), [decided.filter(r => r.status === 'Disetujui').length + ' disetujui · ' + decided.filter(r => r.status === 'Ditolak').length + ' ditolak']) + '</div>';
  
  const tab = state.propTab || 'Menunggu', dept = state.propDept || '', q = (state.propQ || '').toUpperCase();
  const depts = [...new Set(R.map(r => r.departemen).filter(Boolean))].sort();
  const cntTab = t => t === 'Semua' ? R.length : R.filter(r => r.status === t).length;
  let L = R.filter(r => (tab === 'Semua' || r.status === tab) && (!dept || r.departemen === dept) && (!q || (r.judul + ' ' + r.keterangan + ' ' + r.pengaju + ' ' + r.id).toUpperCase().includes(q)));
  if (tab === 'Menunggu') L = L.slice().sort((a, b) => ({ Mendesak: 0, Tinggi: 1 }[a.prioritas] ?? 2) - ({ Mendesak: 0, Tinggi: 1 }[b.prioritas] ?? 2) || (propAge(b) || 0) - (propAge(a) || 0));
  const bar = '<div class="pp-bar"><div class="seg" role="tablist">' + ['Menunggu', 'Revisi', 'Disetujui', 'Ditolak', 'Semua'].map(t => '<button type="button" aria-pressed="' + (t === tab) + '" data-proptab="' + t + '">' + t + ' <span class="muted">' + cntTab(t) + '</span></button>').join('') + '</div>' +
    '<select id="pp-dept" aria-label="Departemen"><option value="">Semua departemen</option>' + depts.map(d => '<option' + (d === dept ? ' selected' : '') + '>' + esc(d) + '</option>').join('') + '</select>' +
    '<input type="search" id="pp-q" class="grow" placeholder="Cari judul, keterangan, pengaju…" value="' + esc(state.propQ || '') + '">' +
    '<button type="button" class="btn-sm reload" data-propreload>Muat ulang</button><button type="button" class="btn-pri" data-propnew>+ Tambah proposal</button></div>';
  const isWait = r => r.status === 'Menunggu';
  const rows = L.map(r => {
    const age = propAge(r);
    return '<tr><td style="white-space:nowrap">' + esc(String(r.tanggal_masuk).slice(0, 10)) + '<span class="sub-v">' + (age == null ? '' : (age === 0 ? 'hari ini' : age + ' hari lalu')) + '</span><span class="sub-v">' + esc(r.id) + '</span>'  + '</td>' +
      '<td><span class="pill neutral">' + esc(r.departemen || '—') + '</span></td>' +
      '<td><span class="pp-title">' + esc(r.judul) + '</span>' + (r.keterangan ? '<span class="pp-desc" data-propmore>' + esc(r.keterangan) + '</span>' : '') + (r.file_id ? '<button type="button" class="link" style="display:inline-block;margin:4px 10px 0 0" data-propview="' + esc(r.id) + '" title="Buka di tab browser">📎 ' + esc(r.file_nama || 'File proposal') + ' ↗</button>' : '') + (r.file_ttd_id ? '<button type="button" class="link" style="display:inline-block;margin:4px 10px 0 0" data-propview="' + esc(r.id) + '" data-which="ttd" title="Buka di tab browser">✍️ Dokumen bertanda tangan ↗</button>' : '') + (r.link_dokumen ? '<a class="link" style="display:inline-block;margin-top:4px" href="' + esc(r.link_dokumen) + '" target="_blank" rel="noopener">Buka link ↗</a>' : '') + (r.kontak ? '<span class="sub-v">Kontak: ' + esc(r.kontak) + '</span>' : '') + '</td>' +
      '<td>' + esc(r.pengaju || '—') + '</td>' +
      '<td class="r">' + (r.nilai_rp !== '' && r.nilai_rp != null ? rp(+r.nilai_rp) : '<span class="muted">—</span>') + '</td>' +
      '<td>' + (r.prioritas === 'Mendesak' ? '<span class="pill bad">Mendesak</span>' : r.prioritas === 'Tinggi' ? '<span class="pill warn">Tinggi</span>' : '<span class="muted">Normal</span>') + (isWait(r) && age > 7 ? '<span class="sub-v" style="color:var(--bad)">lewat 7 hari</span>' : '') + '</td>' +
      '<td>' + (isWait(r)
        ? '<div class="pp-act">' + (r.file_id ? '<button type="button" data-propview="' + esc(r.id) + '">Buka PDF ↗</button>' : '') + '<button type="button" class="ok" data-propsign="' + esc(r.id) + '">Setujui + upload</button><button type="button" data-propdec="Revisi" data-id="' + esc(r.id) + '">Revisi</button><button type="button" class="no" data-propdec="Ditolak" data-id="' + esc(r.id) + '">Tolak</button></div>'
        : propStatusPill(r.status) + (r.status === 'Revisi' ? ' <button type="button" class="link" data-propedit="' + esc(r.id) + '">Ajukan ulang</button>' : (r.status !== 'Menunggu' ? ' <button type="button" class="link" data-propdec="Menunggu" data-id="' + esc(r.id) + '">Batalkan</button>' : '')) +
          (r.tanggal_keputusan ? '<span class="pp-note">' + esc(String(r.tanggal_keputusan).slice(0, 16)) + (r.diputuskan_oleh ? ' · ' + esc(r.diputuskan_oleh) : '') + '</span>' : '') +
          (r.catatan_direktur ? '<span class="pp-note">“' + esc(r.catatan_direktur) + '”</span>' : '')) + '</td></tr>';
  }).join('');
  html += card(tab === 'Menunggu' ? 'Proposal menunggu approval Direktur' : 'Proposal · ' + tab, tab === 'Menunggu' ? 'Urut: Mendesak dulu, lalu yang paling lama menunggu' : '', '',
    bar + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Masuk</th><th>Departemen</th><th>Judul & keterangan</th><th>Pengaju</th><th class="r">Nilai</th><th>Prioritas</th><th>' + (tab === 'Menunggu' ? 'Keputusan' : 'Status') + '</th></tr></thead><tbody>' +
    (rows || '<tr><td colspan="7" class="empty">' + (R.length ? 'Tidak ada proposal di daftar ini.' : 'Belum ada proposal. Klik “+ Tambah proposal”, atau isi sheet "Proposal" di Google Sheet dashboard.') + '</td></tr>') + '</tbody></table></div>');
  
  if (wait.length) {
    const by = {}; wait.forEach(r => { const k = r.departemen || '—'; (by[k] = by[k] || { n: 0, v: 0, old: 0 }); by[k].n++; by[k].v += +r.nilai_rp || 0; by[k].old = Math.max(by[k].old, propAge(r) || 0); });
    const mx = Math.max(...Object.values(by).map(x => x.n));
    html += card('Menunggu per departemen', 'Klik departemen untuk menyaring daftar', '', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Departemen</th><th class="r">Proposal</th><th class="r">Nilai</th><th class="r">Terlama</th><th></th></tr></thead><tbody>' +
      Object.entries(by).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => '<tr><td><button type="button" class="link" data-propdept="' + esc(k) + '">' + esc(k) + '</button></td><td class="r"><b>' + x.n + '</b></td><td class="r">' + (x.v ? rp(x.v) : '—') + '</td><td class="r">' + x.old + ' hari</td><td style="width:40%"><div class="bar"><i style="width:' + (x.n / mx * 100).toFixed(1) + '%;background:var(--warn)"></i></div></td></tr>').join('') + '</tbody></table></div>');
  }
  after.push(setupProposal);
  return html;
}
function setupProposal(){
  const q = document.getElementById('pp-q'); let tm = null;
  if (q) { q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { state.propQ = q.value; saveState(); render(); const e = document.getElementById('pp-q'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 300); }); }
  const d = document.getElementById('pp-dept'); if (d) d.addEventListener('change', () => { state.propDept = d.value; saveState(); render(); });
  document.querySelectorAll('[data-proptab]').forEach(b => b.addEventListener('click', () => { state.propTab = b.dataset.proptab; saveState(); render(); }));
  document.querySelectorAll('[data-propdept]').forEach(b => b.addEventListener('click', () => { state.propDept = b.dataset.propdept === '—' ? '' : b.dataset.propdept; state.propTab = 'Menunggu'; saveState(); render(); }));
  document.querySelectorAll('[data-propreload]').forEach(b => b.addEventListener('click', () => { loadProposals(); b.textContent = 'Memuat…'; }));
  document.querySelectorAll('[data-propnew]').forEach(b => b.addEventListener('click', () => propForm(null)));
  document.querySelectorAll('[data-propedit]').forEach(b => b.addEventListener('click', () => propForm(PROPD.rows.find(r => r.id === b.dataset.propedit))));
  document.querySelectorAll('[data-propdec]').forEach(b => b.addEventListener('click', () => propDecide(PROPD.rows.find(r => r.id === b.dataset.id), b.dataset.propdec)));
  document.querySelectorAll('[data-propmore]').forEach(e => e.addEventListener('click', () => e.classList.toggle('open')));
  document.querySelectorAll('[data-propcopy]').forEach(b => b.addEventListener('click', () => { const i = document.getElementById('pp-url'); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(() => { b.textContent = 'Tersalin ✓'; }, () => {}); if (ok) b.textContent = 'Tersalin ✓'; setTimeout(() => { b.textContent = 'Salin link'; }, 2000); }));
  document.querySelectorAll('[data-propview]').forEach(b => b.addEventListener('click', () => propOpen(PROPD.rows.find(r => r.id === b.dataset.propview), b.dataset.which === 'ttd' ? 'ttd' : '', b)));
  document.querySelectorAll('[data-propsign]').forEach(b => b.addEventListener('click', () => propUpload(PROPD.rows.find(r => r.id === b.dataset.propsign))));
}
function propModal(html, onSubmit){
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  ov.innerHTML = '<form class="modal" role="dialog" aria-modal="true">' + html + '<div class="err" role="alert"></div><div class="acts"><button type="button" data-x>Batal</button><button type="submit" class="pri">' + (ov.dataset.ok || 'Simpan') + '</button></div></form>';
  document.body.appendChild(ov);
  const f = ov.querySelector('form'), close = () => ov.remove();
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  ov.querySelector('[data-x]').onclick = close;
  document.addEventListener('keydown', function k(e){ if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  f.addEventListener('submit', e => { e.preventDefault(); onSubmit(f, ov.querySelector('.err'), close, ov.querySelector('button.pri')); });
  setTimeout(() => { const i = f.querySelector('input,textarea,select'); if (i) i.focus(); }, 30);
  return f;
}
function alertBox(msg, title){ const f = propModal('<h3>' + esc(title || 'Tidak bisa membuka file') + '</h3><p class="sub" style="word-break:break-all">' + esc(msg) + '</p>', (form, err, close) => close()); f.querySelector('[data-x]').remove(); f.querySelector('button.pri').textContent = 'Tutup'; }
function propForm(r){
  r = r || {};
  const f = propModal('<h3>' + (r.id ? 'Ajukan ulang proposal' : 'Tambah proposal') + '</h3><p class="sub">' + (r.id ? esc(r.id) + ' · setelah disimpan statusnya kembali Menunggu' : 'Proposal masuk ke daftar Menunggu approval Direktur') + '</p>' +
    '<label>Departemen *<input name="departemen" list="pp-depts" required maxlength="60" value="' + esc(r.departemen || '') + '"><datalist id="pp-depts">' + [...new Set(PROP_DEPTS.concat((PROPD.rows || []).map(x => x.departemen).filter(Boolean)))].map(d => '<option value="' + esc(d) + '">').join('') + '</datalist></label>' +
    '<label>Judul proposal *<input name="judul" required maxlength="200" value="' + esc(r.judul || '') + '"></label>' +
    '<label>Keterangan<textarea name="keterangan" maxlength="2000" placeholder="Latar belakang, tujuan, kebutuhan…">' + esc(r.keterangan || '') + '</textarea></label>' +
    '<div class="row2"><label>Pengaju<input name="pengaju" maxlength="80" value="' + esc(r.pengaju || '') + '"></label><label>Nilai (Rp)<input name="nilai_rp" inputmode="numeric" placeholder="opsional" value="' + esc(r.nilai_rp === '' || r.nilai_rp == null ? '' : String(r.nilai_rp)) + '"></label></div>' +
    '<div class="row2"><label>Prioritas<select name="prioritas">' + ['Normal', 'Tinggi', 'Mendesak'].map(p => '<option' + (p === (r.prioritas || 'Normal') ? ' selected' : '') + '>' + p + '</option>').join('') + '</select></label><label>Link dokumen<input name="link_dokumen" type="url" placeholder="https://drive.google.com/…" value="' + esc(r.link_dokumen || '') + '"></label></div>',
    (form, err, close, btn) => {
      const p = Object.fromEntries(new FormData(form).entries()); if (r.id) p.id = r.id;
      btn.disabled = true; btn.textContent = 'Menyimpan…'; err.textContent = '';
      RUN().withSuccessHandler(() => { close(); state.propTab = 'Menunggu'; saveState(); loadProposals(); })
        .withFailureHandler(e => { btn.disabled = false; btn.textContent = 'Simpan'; err.textContent = String(e && e.message || e); }).saveProposal(p);
    });
  return f;
}
function propDecide(r, st, after){
  if (!r) return;
  const need = st === 'Ditolak' || st === 'Revisi';
  const title = { Disetujui: 'Setujui proposal', Ditolak: 'Tolak proposal', Revisi: 'Minta revisi', Menunggu: 'Kembalikan ke Menunggu' }[st];
  const f = propModal('<h3>' + title + '</h3><p class="sub"><b>' + esc(r.judul) + '</b><br>' + esc(r.departemen) + (r.pengaju ? ' · ' + esc(r.pengaju) : '') + (r.nilai_rp ? ' · ' + rp(+r.nilai_rp) : '') + '</p>' +
    '<label>Catatan Direktur' + (need ? ' *' : ' (opsional)') + '<textarea name="note" ' + (need ? 'required ' : '') + 'maxlength="1000" placeholder="' + (st === 'Revisi' ? 'Apa yang perlu diperbaiki…' : st === 'Ditolak' ? 'Alasan penolakan…' : 'Catatan…') + '"></textarea></label>',
    (form, err, close, btn) => {
      const note = form.note.value.trim(); if (need && !note) { err.textContent = 'Catatan wajib diisi.'; return; }
      btn.disabled = true; btn.textContent = 'Menyimpan…'; err.textContent = '';
      RUN().withSuccessHandler(() => { close(); if (after) after(); loadProposals(); })
        .withFailureHandler(e => { btn.disabled = false; btn.textContent = title; err.textContent = String(e && e.message || e); }).decideProposal(r.id, st, note);
    });
  const b = f.querySelector('button.pri'); b.textContent = title;
  if (st === 'Ditolak') { b.style.background = 'var(--bad, #c0392b)'; b.style.color = '#fff'; }
}


function propOpen(r, which, btn){
  if (!r) return;
  const w = window.open('', '_blank');   
  if (w) { try { w.document.title = 'Membuka dokumen…'; w.document.body.style.cssText = 'font:15px system-ui,sans-serif;color:#555;display:grid;place-items:center;height:100vh;margin:0'; w.document.body.textContent = 'Membuka dokumen proposal…'; } catch (e) {} }
  const t0 = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.textContent = 'Membuka…'; }
  RUN().withSuccessHandler(txt => {
    if (btn) { btn.disabled = false; btn.innerHTML = t0; }
    const f = JSON.parse(txt), bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: f.type || 'application/pdf' }));
    if (w && !w.closed) { try { w.location.href = url; return; } catch (e) {} }
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    if (f.url) setTimeout(() => alertBox('Kalau dokumen tidak terbuka (pop-up diblokir browser), izinkan pop-up untuk dashboard ini, atau buka lewat Google Drive: ' + f.url, 'Dokumen'), 800);
  }).withFailureHandler(e => { if (btn) { btn.disabled = false; btn.innerHTML = t0; } if (w) w.close(); alertBox(String(e && e.message || e)); }).getProposalFile(r.id, which || '');
}
function propUpload(r){
  if (!r) return;
  let FILE = null;
  const f = propModal('<h3>Setujui & upload dokumen bertanda tangan</h3><p class="sub"><b>' + esc(r.judul) + '</b><br>' + esc(r.departemen) + (r.pengaju ? ' · ' + esc(r.pengaju) : '') + '</p>' +
    '<ol class="pp-steps"><li>' + (r.file_id ? '<button type="button" class="link" data-open>Buka PDF proposal</button> di tab browser' : 'Buka dokumen proposal') + ', lalu tanda tangani (fitur <i>Draw / Tanda tangan</i> di penampil PDF, atau cetak → tanda tangan → scan/foto).</li><li>Simpan hasilnya, lalu pilih file di bawah. Departemen langsung bisa mengunduhnya di halaman pengajuan.</li></ol>' +
    '<label>Dokumen bertanda tangan * <span class="muted" style="font-weight:400">PDF, JPG, atau PNG · maks. 25 MB</span><input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required></label>' +
    '<label>Catatan Direktur (opsional)<textarea name="note" maxlength="1000"></textarea></label>',
    (form, err, close, btn) => {
      if (!FILE) { err.textContent = 'Pilih file dokumen yang sudah ditandatangani.'; return; }
      btn.disabled = true; btn.textContent = 'Mengunggah…'; err.textContent = '';
      const rd = new FileReader();
      rd.onload = () => RUN().withSuccessHandler(() => { close(); loadProposals(); })
        .withFailureHandler(e => { btn.disabled = false; btn.textContent = 'Setujui & upload'; err.textContent = String(e && e.message || e); })
        .signProposal(r.id, String(rd.result).split(',')[1], form.note.value.trim(), FILE.name);
      rd.onerror = () => { btn.disabled = false; btn.textContent = 'Setujui & upload'; err.textContent = 'File tidak bisa dibaca.'; };
      rd.readAsDataURL(FILE);
    });
  f.querySelector('button.pri').textContent = 'Setujui & upload';
  const fi = f.querySelector('input[type=file]');
  fi.addEventListener('change', () => {
    const x = fi.files[0], err = f.querySelector('.err'); FILE = null; err.textContent = '';
    if (!x) return;
    if (!/^(application\/pdf|image\/jpeg|image\/png)$/.test(x.type)) { err.textContent = 'File harus PDF, JPG, atau PNG.'; fi.value = ''; return; }
    if (x.size > 25 * 1024 * 1024) { err.textContent = 'Ukuran file maksimal 25 MB.'; fi.value = ''; return; }
    FILE = x;
  });
  const ob = f.querySelector('[data-open]'); if (ob) ob.addEventListener('click', () => propOpen(r, '', ob));
}


function posNorm(v){ return String(v == null ? '' : v).toUpperCase().replace(/\s+/g, ' ').trim(); }
function posDate(v){
  const m = String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return m[3] + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2);
  const m2 = String(v || '').match(/^(\d{4}-\d{2}-\d{2})/); return m2 ? m2[1] : '';
}
let POS_TC = null;
function stockPos(item, storeId){
  const n = posNorm(item), P = TSD.ppic && TSD.ppic.items ? TSD.ppic.items[n] : null;
  const M = TSD.mstock || LOSTD.stock, arr = M && M.names ? M.names[n] : null;
  const o = { item: n, ppic: !!(TSD.ppic && TSD.ppic.items), moka: !!(M && M.names), wip: 0, od: 0, tiba: 0, eta: '', wipNote: '', ohDc: 0, ohSelf: 0, other: [], ohOther: 0, odToko: 0 };
  if (P) {
    o.wip = +P[1] || 0; o.od = +P[2] || 0; o.tiba = +P[3] || 0;
    const det = P[4] || [], etas = det.filter(r => r[0] !== 'WIP').map(r => posDate(r[5])).filter(Boolean).sort();
    o.eta = etas[0] || '';
    const ws = {}; det.filter(r => r[0] === 'WIP').forEach(r => { const k = [r[2], r[5]].filter(Boolean).join(' · '); ws[k] = (ws[k] || 0) + (+r[3] || 0); });
    const wsA = Object.entries(ws).sort((a, b) => b[1] - a[1]);
    o.wipNote = wsA.length ? wsA[0][0] + ' ' + num(wsA[0][1]) + (wsA.length > 1 ? ' +' + (wsA.length - 1) + ' lainnya' : '') : '';
  }
  if (arr) M.outlets.forEach((id, i) => {
    const v = Math.max(0, +arr[i] || 0);
    if (id === M.dc) o.ohDc = v; else if (id === storeId) o.ohSelf = v; else if (v > 0) o.other.push([id, v]);
  });
  o.other.sort((a, b) => b[1] - a[1]); o.ohOther = o.other.reduce((a, x) => a + x[1], 0);
  if (TSD.soq) {
    if (!POS_TC) { POS_TC = tsCompute(); if (POS_TC && !POS_TC._byName) { POS_TC._byName = {}; POS_TC.items.forEach(it => { POS_TC._byName[it.item] = it; }); } }
    const it = POS_TC && POS_TC._byName[n], me = POS_TC ? POS_TC.locId.indexOf(storeId) : -1;
    if (it && me >= 0) o.odToko = it.L[me].od || 0;
  }
  
  const shortName = id => anyOutletName(id).replace(/^TIGALAPANKAOS /, 'TK ');
  if (o.ohSelf > 0) o.pos = ['good', 'Ada di toko ini (' + num(o.ohSelf) + ')', 'Ada di toko'];
  else if (o.ohDc > 0) o.pos = ['good', 'Kirim dari DC', 'Kirim dari DC'];
  else if (o.odToko > 0) o.pos = ['info', 'Sedang dikirim ke toko', 'Dikirim ke toko'];
  else if (o.other.length) o.pos = ['neutral', 'Transfer dari ' + shortName(o.other[0][0]), 'Transfer antar toko'];
  else if (o.tiba > 0) o.pos = ['info', 'Tiba di DC, tunggu put away', 'Tiba di DC'];
  else if (o.od > 0) o.pos = ['warn', 'OD ke DC' + (o.eta ? ', tiba ±' + fmtDate(o.eta) : ''), 'OD ke DC'];
  else if (o.wip > 0) o.pos = ['pink', 'Masih WIP di vendor', 'Masih WIP'];
  else o.pos = ['bad', 'Tidak ada stok · usulkan produksi', 'Tidak ada stok'];
  return o;
}
function posCols(storeKnown){
  const wait = () => '<span class="muted">' + (TSD.loading || !TSD.loaded ? 'memuat…' : '—') + '</span>';
  return [
    { h: 'Posisi', v: o => '<span class="pill ' + o.pos[0] + '">' + esc(o.pos[1]) + '</span> <button type="button" class="link" data-track="' + esc(o.item) + '">Lacak</button>' },
    { h: 'WIP', r: 1, v: o => !o.ppic ? wait() : (o.wip ? '<b>' + num(o.wip) + '</b>' + (o.wipNote ? '<span class="sub-v pos-n">' + esc(o.wipNote) + '</span>' : '') : '<span class="muted">0</span>') },
    { h: 'OD ke DC', r: 1, v: o => !o.ppic ? wait() : (o.od || o.tiba ? '<b>' + num(o.od) + '</b>' + (o.eta ? '<span class="sub-v">tiba ±' + fmtDate(o.eta) + '</span>' : '') + (o.tiba ? '<span class="sub-v">+' + num(o.tiba) + ' tiba, belum put away</span>' : '') : '<span class="muted">0</span>') },
    { h: 'OH DC', r: 1, v: o => !o.moka ? wait() : (o.ohDc ? '<b>' + num(o.ohDc) + '</b>' : '<span class="muted">0</span>') },
    { h: storeKnown ? 'OH toko lain' : 'OH toko', r: 1, v: o => !o.moka ? wait() : (o.ohOther ? '<b>' + num(o.ohOther) + '</b><span class="sub-v pos-n">' + o.other.slice(0, 2).map(x => esc(anyOutletName(x[0]).replace(/^TIGALAPANKAOS /, 'TK ')) + ' ' + num(x[1])).join(', ') + '</span>' : '<span class="muted">0</span>') + (o.odToko ? '<span class="sub-v">OD ke toko ini ' + num(o.odToko) + '</span>' : '') }
  ];
}
function pageLostSale(){
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  if (!LOSTD.data) {
    if (!LOSTD.err) loadLost();
    return card('Lost Sales', 'Sumber: spreadsheet LOST SALES (catatan toko dan sales)', '6.1 · 6.2', '<div class="empty">' + (LOSTD.err ? esc(LOSTD.err) + ' Data ini disalin dari Dashboard Direksi lama. Admin bisa menyalin ulang di menu Status Data.' : 'Memuat data lost sale dari spreadsheet… (±10–20 detik)') + '</div>');
  }
  const L = LOSTD.data, K = LOSTD.stock, f = filt();
  const R = periodRange(state.period), C = compareRange(state.period), days = [7, 14, 30].indexOf(+state.planDays) >= 0 ? +state.planDays : 30;
  const planFrom = addDays(L.max, -(days - 1));
  const X = lostCompute(L, { from: R.from, to: R.to, cFrom: C.from, cTo: C.to, store: state.store, brand: state.brand, planFrom, stock: K, asOf: ASOF });
  const sName = i => { const s = L.stores[i]; return s ? (s[0].indexOf('x:') === 0 ? s[1] : anyOutletName(s[0])) : '—'; };
  const cur = X.cur, cmp = X.cmp, sales = sumSales(R, f).net, pcsSales = sumSales(R, f).pcs, salesC = sumSales(C, f).net;
  const share = (a, b) => (b ? a / b : null);
  const dltBad = g => dlt(g).replace('d-up', 'd-x').replace('d-down', 'd-up').replace('d-x', 'd-down');   
  const ppDelta = (a, b) => { if (a == null || b == null) return '<span class="d-flat">—</span>'; const d = (a - b) * 100; return '<span class="' + (d > 0.05 ? 'd-down' : d < -0.05 ? 'd-up' : 'd-flat') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + nf1.format(Math.abs(d)) + ' poin</span> ' + compareLabel(state.period); };
  const lvl = p => (p == null ? 'neutral' : p >= CONFIG.lostRatio.bad ? 'bad' : p >= CONFIG.lostRatio.warn ? 'warn' : 'good');      
  const lvlC = p => (p == null ? 'neutral' : p >= CONFIG.lostContrib.bad ? 'bad' : p >= CONFIG.lostContrib.warn ? 'warn' : 'good');  
  const thrTxt = 'hijau < ' + nf0.format(CONFIG.lostRatio.warn * 100) + '%, kuning ' + nf0.format(CONFIG.lostRatio.warn * 100) + '–' + nf0.format(CONFIG.lostRatio.bad * 100) + '%, merah ≥ ' + nf0.format(CONFIG.lostRatio.bad * 100) + '%';
  const scope = (state.store === 'all' ? 'semua toko' : esc(anyOutletName(state.store))) + (state.brand === 'all' ? '' : ' · brand ' + esc(state.brand));
  let html = info + 'Sumber: spreadsheet <b>LOST SALES</b> yang diisi toko dan sales (tab ' + L.tabs.map(esc).join(', ') + '), data ' + fmtDate(L.min) + ' – ' + fmtDate(L.max) + ', diambil ' + esc(L.fetched) + ' (diperbarui otomatis tiap jam, dan saat halaman ini dibuka bila salinan lebih dari 20 menit; hasil tarikan juga ditulis ke sheet Lost_Sale di Google Sheet dashboard). Nilai = qty × harga di spreadsheet' +
    (L.hargaDiperkirakan ? '; ' + num(L.hargaDiperkirakan) + ' baris tanpa harga memakai harga tengah produk yang sama' : '') + '. Dilewati: ' + num(L.skipped.tanpaTanggal) + ' baris tanpa tanggal, ' + num(L.skipped.tanpaToko) + ' tanpa toko' + '.' + (L.skipped.phaseout ? ' <b>Phase Out tidak dihitung:</b> ' + num(L.skipped.phaseout) + ' baris' + (L.skipped.phaseoutPcs ? ' · ' + num(L.skipped.phaseoutPcs) + ' pcs' : '') + (L.skipped.phaseoutRp ? ' · ' + rp(L.skipped.phaseoutRp) : '') + ' (baris yang memuat kata PHASE OUT' + (L.phaseTabs && L.phaseTabs.length ? ', atau produknya ada di tab ' + L.phaseTabs.map(esc).join(', ') : '') + ').' : ' Belum ada baris berlabel PHASE OUT di spreadsheet.') +
    (LOSTD.err ? ' <b>Pembaruan terakhir gagal</b> (' + esc(LOSTD.err) + '), yang tampil salinan sebelumnya.' : '') + ' <button type="button" class="link" data-lostreload="1">' + (LOSTD.loading ? 'Memuat…' : 'Muat ulang dari spreadsheet') + '</button></span></div>';

  const pS = share(cur.stok.rp, sales);
  html += '<div class="sec-h"><h2>Lost sales · ' + esc(periodLabel(state.period)) + '</h2><div class="kpi-s" style="display:block;margin:-4px 0 10px">' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + ' · ' + scope + '</div></div><div class="grid g-kpi">';
  html += kpi('Estimasi lost sales karena stok', '6.1', rpS(cur.stok.rp), [num(cur.stok.pcs) + ' pcs · ' + num(cur.stok.n) + ' permintaan', dltBad(growth(cur.stok.rp, cmp.stok.rp)) + ' ' + compareLabel(state.period), '<span class="pill ' + lvl(pS) + '">Rasio ' + (pS == null ? '—' : pct(pS)) + '</span> dari penjualan bersih (' + rpS(sales) + ') · ' + ppDelta(pS, share(cmp.stok.rp, salesC))]);
  html += kpi('Permintaan tidak terlayani', '6.2', num(cur.all.pcs + cur.na.pcs) + ' pcs', ['Semua alasan: ' + rpS(cur.all.rp) + ' · ' + num(cur.all.n) + ' permintaan · rasio ' + pct(share(cur.all.rp, sales)), 'Tingkat pemenuhan pcs ' + pct(share(pcsSales, pcsSales + cur.stok.pcs)) + ' (terjual ÷ terjual + lost stok)', 'Produk tidak tersedia: ' + num(cur.na.n) + ' permintaan · ' + num(cur.na.pcs) + ' pcs', dltBad(growth(cur.all.rp, cmp.all.rp)) + ' ' + compareLabel(state.period)]);
  html += kpi('Hasil akhir (alasan stok)', '6.1', rpS(cur.hilang.rp), ['<b>Hilang</b> (batal / hanya ambil yang ready) · ' + pct(share(cur.hilang.rp, cur.stok.rp)), 'Menunggu konfirmasi ' + rpS(cur.tunggu.rp) + ' · ' + pct(share(cur.tunggu.rp, cur.stok.rp)), 'Dialihkan / dari toko lain ' + rpS(cur.selamat.rp) + ' · belum dicatat ' + rpS(cur.belum.rp)]);
  html += kpi('Dipenuhi lewat toko lain', '6.2', num(cur.keep.pcs) + ' pcs', [num(cur.keep.n) + ' permintaan di tab Keep antar store', dlt(growth(cur.keep.pcs, cmp.keep.pcs)) + ' ' + compareLabel(state.period), 'Stok ada di jaringan, tetapi bukan di toko yang diminta']);
  html += '</div>';

  
  const basis = state.lostBasis === 'all' ? 'all' : 'stok', bLbl = basis === 'all' ? 'semua alasan' : 'alasan stok';
  const pf2 = v => (v == null || !isFinite(v) ? '—' : nf2.format(v * 100) + '%');
  const pillR = p => (p == null ? '<span class="muted">—</span>' : '<span class="pill ' + lvl(p) + '">' + pf2(p) + '</span>');
  const pillC = p => (p == null ? '<span class="muted">—</span>' : '<span class="pill ' + lvlC(p) + '">' + pf2(p) + '</span>');
  const COLR = { good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', neutral: 'var(--ink-3)' };
  const segB = '<div class="seg" role="group" aria-label="Dasar lost sales" style="margin:0 0 12px">' + [['stok', 'Lost sales alasan stok'], ['all', 'Lost sales semua alasan']].map(([id, l]) => '<button type="button" data-lostbasis="' + id + '" aria-pressed="' + (id === basis) + '">' + l + '</button>').join('') + '</div>';
  const legend = '<div class="legend"><span><i class="box" style="background:var(--series-1);opacity:.55"></i>Lose sales (Rp, sumbu kiri)</span><span><i style="background:var(--ink)"></i>% lose / sales (sumbu kanan; titik hijau/kuning/merah = status)</span>' +
    '<span><i class="dash" style="background:repeating-linear-gradient(90deg,var(--warn) 0 4px,transparent 4px 7px)!important"></i>Batas kuning ' + nf0.format(CONFIG.lostRatio.warn * 100) + '%</span><span><i class="dash" style="background:repeating-linear-gradient(90deg,var(--bad) 0 4px,transparent 4px 7px)!important"></i>Batas merah ' + nf0.format(CONFIG.lostRatio.bad * 100) + '%</span></div>';
  const refs = [{ v: CONFIG.lostRatio.warn, color: 'var(--warn)' }, { v: CONFIG.lostRatio.bad, color: 'var(--bad)' }];
  const toggleBtn = id => '<button type="button" class="btn-tbl" data-losttbl="' + id + '">' + (state['lostTbl_' + id] === false ? 'Tampilkan tabel' : 'Sembunyikan tabel') + '</button>';
  const rankOf = (rows, r) => 1 + rows.filter(x => x.lose > r.lose).length;   
  const detailTbl = (id, firstHead, rows, tot, byRatio) => state['lostTbl_' + id] === false ? '' :
    '<div class="tbl-wrap" style="margin-top:14px"><table class="tbl ls-tbl"><thead><tr><th>#</th><th>' + firstHead + '</th><th class="r">Sales</th><th class="r">Lose sales</th><th class="r">% kontribusi terhadap total</th><th class="r">% lose / sales</th></tr></thead><tbody>' +
    (rows.map((r, i) => { const rk = rankOf(rows, r); return '<tr><td>' + (rk <= 3 && r.lose > 0 ? '<span class="rank-b" title="Lose sales terbesar ke-' + rk + '">' + (i + 1) + '</span>' : '<span class="rank-n">' + (i + 1) + '</span>') + '</td><td class="name">' + r.label + '</td><td class="r">' + (r.sales ? rp(r.sales) : '<span class="muted">—</span>') + '</td><td class="r ls-lose">' + (r.lose ? rp(r.lose) : '—') + '</td><td class="r">' + (byRatio ? '<span class="pill ' + lvl(r.sales ? r.lose / r.sales : null) + '">' + pf2(tot.sales ? r.lose / tot.sales : null) + '</span>' : pillC(tot.sales ? r.lose / tot.sales : null)) + '</td><td class="r">' + pillR(r.sales ? r.lose / r.sales : null) + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">Belum ada data.</td></tr>') +
    '<tr class="tot"><td></td><td>TOTAL</td><td class="r">' + rp(tot.sales) + '</td><td class="r ls-lose">' + rp(tot.lose) + '</td><td class="r">' + pillR(tot.sales ? tot.lose / tot.sales : null) + '</td><td class="r">' + pillR(tot.sales ? tot.lose / tot.sales : null) + '</td></tr></tbody></table></div>';
  const tipRows = r => [{ name: 'Sales', value: rp(r.sales) }, { name: 'Lose sales', color: COLR[lvl(r.sales ? r.lose / r.sales : null)], value: rp(r.lose) }, { name: '% lose / sales', value: pf2(r.sales ? r.lose / r.sales : null) }];

  
  const ms = [...X.months.keys()].sort();
  const netM = groupSales({ from: (ms[0] || ASOF.slice(0, 7)) + '-01', to: ASOF }, f, x => x.d.slice(0, 7));
  const mRows = ms.map(m => { const o = X.months.get(m); return { key: m, label: BULAN_PANJANG[+m.slice(5) - 1] + ' ' + m.slice(0, 4) + (m === ASOF.slice(0, 7) ? ' <span class="muted" style="font-weight:400">(1–' + +ASOF.slice(8) + ')</span>' : ''), sales: (netM.get(m) || {}).net || 0, lose: basis === 'all' ? o.stok + o.lain : o.stok }; });
  const mTot = { sales: mRows.reduce((a, r) => a + r.sales, 0), lose: mRows.reduce((a, r) => a + r.lose, 0) };
  if (mRows.length) {
    html += card('Rasio lost sales terhadap penjualan per bulan', 'Detail sales vs lose sales (' + bLbl + ') · ' + scope + ' · bulan berjalan s.d. ' + fmtDateShort(ASOF) + '. % kontribusi = lose sales bulan itu ÷ total sales semua bulan (jumlahnya = rasio total); % lose / sales = lose sales ÷ sales bulan itu. Warna mengikuti % lose / sales', '6.1',
      segB + legend + '<div class="chart" id="ch-lost-m"></div>' + '<div class="tbl-bar">' + toggleBtn('m') + '</div>' + detailTbl('m', 'Bulan', mRows, mTot, true), 'ls-card');
    after.push(() => comboChart(document.getElementById('ch-lost-m'), { height: 280, aria: 'Lose sales dan rasio terhadap sales per bulan', labels: mRows.map(r => r.key), bars: mRows.map(r => r.lose), line: mRows.map(r => (r.sales ? r.lose / r.sales : null)), refs,
      dotColors: mRows.map(r => COLR[lvl(r.sales ? r.lose / r.sales : null)]), xFmt: k => BULAN[+k.slice(5) - 1], tipTitle: i => mRows[i].label.replace(/<[^>]+>/g, ''), tipRows: i => tipRows(mRows[i]), pf: pf2 }));
  }

  
  const netBy = groupSales(R, { store: 'all', brand: state.brand }, x => x.store);
  const stores = [...X.byStore.entries()].map(([i, v]) => ({ i, v, net: L.stores[i][0].indexOf('x:') === 0 ? 0 : ((netBy.get(L.stores[i][0]) || {}).net || 0) })).sort((a, b) => b.v.stok.rp - a.v.stok.rp);
  const sRows = [], seenS = {};
  stores.forEach(x => { const id = L.stores[x.i][0]; if (storeOf(id) && storeOf(id).nonToko) return; seenS[id] = 1; sRows.push({ key: id, label: esc(sName(x.i)) + (id.indexOf('x:') === 0 ? ' <span class="pill neutral">tanpa outlet Moka</span>' : ''), short: sName(x.i), sales: x.net, lose: basis === 'all' ? x.v.all.rp : x.v.stok.rp }); });
  storesForBrand(state.brand).filter(st => !st.nonToko && !seenS[st.id] && (state.store === 'all' || st.id === state.store)).forEach(st => { const n = (netBy.get(st.id) || {}).net || 0; if (n > 0) sRows.push({ key: st.id, label: esc(storeName(st.id)), short: storeName(st.id), sales: n, lose: 0 }); });
  sRows.sort((a, b) => b.lose - a.lose || b.sales - a.sales);
  const sTot = { sales: sRows.reduce((a, r) => a + r.sales, 0), lose: sRows.reduce((a, r) => a + r.lose, 0) };
  html += card('Rasio lost sales per toko · ' + periodLabel(state.period), 'Detail sales vs lose sales (' + bLbl + ') · ' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + (state.brand === 'all' ? '' : ' · brand ' + esc(state.brand)) + '. % kontribusi = lose sales toko ÷ total sales semua toko; % lose / sales = lose sales ÷ sales toko itu. Diurutkan dari lose sales terbesar', '6.1',
    segB + legend + '<div class="chart" id="ch-lost-s"></div>' + '<div class="tbl-bar">' + toggleBtn('s') + '</div>' + detailTbl('s', 'Store', sRows, sTot), 'ls-card');
  after.push(() => comboChart(document.getElementById('ch-lost-s'), { height: 300, twoLine: true, aria: 'Lose sales dan rasio terhadap sales per toko', labels: sRows.map(r => r.short), bars: sRows.map(r => r.lose), line: sRows.map(r => (r.sales ? r.lose / r.sales : null)), refs,
    dotColors: sRows.map(r => COLR[lvl(r.sales ? r.lose / r.sales : null)]), tipTitle: i => sRows[i].short, tipRows: i => tipRows(sRows[i]), pf: pf2 }));

  const netB = groupSales(R, { store: state.store, brand: 'all' }, x => x.brand);
  const bl = [...X.byBrand.entries()].map(([b, v]) => ({ b: L.brands[b], v, net: (netB.get(L.brands[b]) || {}).net || 0 })).sort((a, b) => b.v.stok.rp - a.v.stok.rp);
  html += card('Rasio per brand', 'Lost sales ÷ penjualan bersih brand · ' + periodLabel(state.period), '6.1', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Brand</th><th class="r">Lost stok</th><th class="r">Rasio stok</th><th class="r">Rasio semua alasan</th></tr></thead><tbody>' +
    (bl.map(x => { const p = share(x.v.stok.rp, x.net); return '<tr><td class="name">' + esc(x.b) + '</td><td class="r">' + rpS(x.v.stok.rp) + '</td><td class="r">' + (p == null ? '—' : '<span class="pill ' + lvl(p) + '">' + pct(p) + '</span>') + '</td><td class="r">' + pct(share(x.v.all.rp, x.net)) + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="empty">—</td></tr>') +
    '<tr class="tot"><td>Total</td><td class="r">' + rpS(cur.stok.rp) + '</td><td class="r">' + (pS == null ? '—' : pct(pS)) + '</td><td class="r">' + pct(share(cur.all.rp, sales)) + '</td></tr></tbody></table></div>');
  html += card('Lost sales per toko · ' + periodLabel(state.period), 'Persen = lost sales stok ÷ penjualan bersih toko (' + thrTxt + '). Hilang = batal atau hanya ambil yang ready', '6.1 · 6.2',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Lost sales stok</th><th class="r">Pcs</th><th class="r">% penjualan</th><th class="r">Hilang</th><th class="r">Menunggu</th><th class="r">Dialihkan</th><th class="r">Semua alasan</th><th class="r">Tidak tersedia</th><th class="r">Keep: minta / memberi</th></tr></thead><tbody>' +
    (stores.map(({ i, v, net }) => { const p = share(v.stok.rp, net); return '<tr><td class="name">' + esc(sName(i)) + (L.stores[i][0].indexOf('x:') === 0 ? ' <span class="pill neutral">tanpa outlet Moka</span>' : '') + '</td><td class="r"><b>' + rpS(v.stok.rp) + '</b></td><td class="r">' + num(v.stok.pcs) + '</td><td class="r">' + (p == null ? '—' : '<span class="pill ' + lvl(p) + '">' + pct(p) + '</span>') + '</td><td class="r">' + rpS(v.hilang) + '</td><td class="r">' + rpS(v.tunggu) + '</td><td class="r">' + rpS(v.selamat) + '</td><td class="r">' + rpS(v.all.rp) + '</td><td class="r">' + num(v.na.n) + '</td><td class="r">' + num(v.keepOut) + ' / ' + num(v.keepIn) + '</td></tr>'; }).join('') || '<tr><td colspan="10" class="empty">Tidak ada catatan lost sale di periode ini.</td></tr>') +
    '<tr class="tot"><td>Total</td><td class="r">' + rpS(cur.stok.rp) + '</td><td class="r">' + num(cur.stok.pcs) + '</td><td class="r">' + (pS == null ? '—' : pct(pS)) + '</td><td class="r">' + rpS(cur.hilang.rp) + '</td><td class="r">' + rpS(cur.tunggu.rp) + '</td><td class="r">' + rpS(cur.selamat.rp) + '</td><td class="r">' + rpS(cur.all.rp) + '</td><td class="r">' + num(cur.na.n) + '</td><td class="r">' + num(cur.keep.pcs) + '</td></tr></tbody></table></div>');

  
  const GP = { 'Stok': 'bad', 'Tidak diproduksi': 'warn', 'Customer': 'neutral', 'Harga': 'neutral', 'Kualitas': 'warn', 'Kapasitas cetak': 'warn', 'Lainnya': 'neutral' };
  const rs = [...X.byReason.entries()].sort((a, b) => b[1].rp - a[1].rp), as = [...X.byAction.entries()].sort((a, b) => b[1].rp - a[1].rp);
  const OUTL = { hilang: ['bad', 'Hilang'], tunggu: ['warn', 'Menunggu'], selamat: ['good', 'Terselamatkan'] };
  html += '<div class="grid g-1-1">';
  html += card('Permintaan tidak terlayani per alasan', 'Tab Produk Tigalapan + Produk MAMU · ' + periodLabel(state.period), '6.2', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Alasan</th><th>Kelompok</th><th class="r">Nilai</th><th class="r">Porsi</th><th class="r">% penjualan</th><th class="r">Pcs</th><th class="r">Permintaan</th></tr></thead><tbody>' +
    (rs.map(([k, v]) => '<tr><td class="name">' + esc(L.reasons[k][0]) + '</td><td><span class="pill ' + (GP[L.reasons[k][1]] || 'neutral') + '">' + esc(L.reasons[k][1]) + '</span></td><td class="r"><b>' + rpS(v.rp) + '</b></td><td class="r">' + pct(share(v.rp, cur.all.rp)) + '</td><td class="r">' + pct(share(v.rp, sales)) + '</td><td class="r">' + num(v.pcs) + '</td><td class="r">' + num(v.n) + '</td></tr>').join('') || '<tr><td colspan="7" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += card('Tindak lanjut atas lost sales stok', 'Dari kolom ACTION (Produk Tigalapan) dan KETERANGAN (Produk MAMU)', '6.1', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tindak lanjut</th><th>Hasil</th><th class="r">Nilai</th><th class="r">Porsi</th><th class="r">Pcs</th><th class="r">Permintaan</th></tr></thead><tbody>' +
    (as.map(([k, v]) => { const o = OUTL[LOST_OUT[L.actions[k][1]]] || ['neutral', 'Belum jelas']; return '<tr><td class="name">' + esc(L.actions[k][0]) + '</td><td><span class="pill ' + o[0] + '">' + o[1] + '</span></td><td class="r"><b>' + rpS(v.rp) + '</b></td><td class="r">' + pct(share(v.rp, cur.stok.rp)) + '</td><td class="r">' + num(v.pcs) + '</td><td class="r">' + num(v.n) + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += '</div>';

  
  const tp = [...X.prod.entries()].sort((a, b) => b[1].rp - a[1].rp).slice(0, 20), tc = [...X.cat.entries()].sort((a, b) => b[1].rp - a[1].rp).slice(0, 8), mxC = Math.max(1, ...tc.map(x => x[1].rp));
  html += '<div class="grid g-2-1">';
  html += card('20 produk dengan lost sales stok terbesar', periodLabel(state.period) + ' · ' + scope, '6.1', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Produk</th><th>Kategori</th><th class="r">Nilai</th><th class="r">Pcs</th><th class="r">Permintaan</th><th>Toko terbanyak</th></tr></thead><tbody>' +
    (tp.map(([k, v], i) => { const top = [...v.st.entries()].sort((a, b) => b[1] - a[1]); return '<tr><td class="muted">' + (i + 1) + '</td><td class="name">' + esc(L.prods[k]) + '</td><td>' + esc(L.cats[v.cat]) + '</td><td class="r"><b>' + rpS(v.rp) + '</b></td><td class="r">' + num(v.pcs) + '</td><td class="r">' + num(v.n) + '</td><td>' + esc(sName(top[0][0])) + ' <span class="muted">' + num(top[0][1]) + ' pcs' + (top.length > 1 ? ' · +' + (top.length - 1) + ' toko' : '') + '</span></td></tr>'; }).join('') || '<tr><td colspan="7" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += card('Per kategori', 'Lost sales stok · ' + periodLabel(state.period), '6.1', tc.length ? '<div class="hbars">' + tc.map(([k, v]) => '<div class="hb-row"><span class="lbl">' + esc(L.cats[k]) + '</span><span class="val">' + rpS(v.rp) + ' · ' + num(v.pcs) + ' pcs</span><div class="track"><i style="width:' + (v.rp / mxC * 100).toFixed(1) + '%;background:var(--accent)"></i></div></div>').join('') + '</div>' : '<div class="empty">—</div>');
  html += '</div>';

  
  if (CONFIG.mode === 'moka' && !TSD.loaded && !TSD.loading) loadTS();
  {
    const selStore = state.store !== 'all' ? state.store : '';
    const top = [...X.prod.entries()].sort((a, b) => b[1].rp - a[1].rp).slice(0, 30).map(([k, v]) => {
      const st = [...v.st.entries()].sort((a, b) => b[1] - a[1]), sid = selStore || (L.stores[st[0][0]] ? L.stores[st[0][0]][0] : '');
      return { k, v, st, pos: stockPos(L.prods[k], sid) };
    });
    const pc = posCols(true);
    const cnt = {}; top.forEach(t => { cnt[t.pos.pos[2]] = (cnt[t.pos.pos[2]] || 0) + 1; });
    const sum = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ': ' + n).join(' · ');
  html += card('Posisi stok item lost sale: sudah di mana?', '30 produk dengan lost sales stok terbesar · ' + periodLabel(state.period) + ' · ' + scope + '. WIP & OD dari TRACKING VENDOR, OH dari stok Moka' + (LOSTD.stock && LOSTD.stock.asOf ? ' (posisi ' + fmtDate(LOSTD.stock.asOf) + ')' : '') + '. Posisi dinilai untuk ' + (selStore ? 'toko terpilih' : 'toko dengan lost terbanyak'), '6.1',
      (top.length && TSD.loaded ? '<div class="kpi-s" style="margin-bottom:8px">' + esc(sum) + '</div>' : '') +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Produk</th><th>Toko lost terbanyak</th><th class="r">Lost sales</th>' + pc.map(c => '<th' + (c.r ? ' class="r"' : '') + '>' + c.h + '</th>').join('') + '</tr></thead><tbody>' +
      (top.map((t, i) => '<tr><td class="muted">' + (i + 1) + '</td><td class="name">' + esc(L.prods[t.k]) + '<span class="sub-v">' + esc(L.cats[t.v.cat]) + '</span></td><td>' + esc(sName(t.st[0][0])) + (t.st.length > 1 ? '<span class="sub-v">+' + (t.st.length - 1) + ' toko lain</span>' : '') + '</td><td class="r"><b>' + rpS(t.v.rp) + '</b><span class="sub-v">' + num(t.v.pcs) + ' pcs</span></td>' +
        pc.map(c => '<td' + (c.r ? ' class="r"' : '') + '>' + c.v(t.pos) + '</td>').join('') + '</tr>').join('') || '<tr><td colspan="9" class="empty">Tidak ada lost sales stok di periode ini.</td></tr>') + '</tbody></table></div>');
  }
 
 
  const tn = [...X.na.entries()].sort((a, b) => b[1].pcs - a[1].pcs || b[1].n - a[1].n).slice(0, 15), fl = [...X.flows.values()].sort((a, b) => b.pcs - a.pcs).slice(0, 12);
  html += '<div class="grid g-1-1">';
  html += card('Produk yang diminta tetapi tidak tersedia', 'Tab Produk tidak tersedia (di luar katalog; tanpa harga) · ' + periodLabel(state.period), '6.2', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Permintaan (kategori · warna · lengan · size)</th><th>Brand</th><th class="r">Pcs</th><th class="r">Kali diminta</th><th class="r">Toko</th></tr></thead><tbody>' +
    (tn.map(([k, v]) => '<tr><td class="name">' + esc(L.prods[k]) + '</td><td>' + esc(L.brands[v.b]) + '</td><td class="r"><b>' + num(v.pcs) + '</b></td><td class="r">' + num(v.n) + '</td><td class="r">' + v.st.size + '</td></tr>').join('') || '<tr><td colspan="5" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += card('Keep antar store: toko peminta → toko pemberi', 'Permintaan yang dipenuhi dari stok toko lain · ' + periodLabel(state.period), '6.2', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Diminta di</th><th>Stok diambil dari</th><th class="r">Pcs</th><th class="r">Permintaan</th></tr></thead><tbody>' +
    (fl.map(x => '<tr><td class="name">' + esc(sName(x.a)) + '</td><td>' + (x.b >= 0 ? esc(sName(x.b)) : '<span class="muted">tidak disebut</span>') + '</td><td class="r"><b>' + num(x.pcs) + '</b></td><td class="r">' + num(x.n) + '</td></tr>').join('') || '<tr><td colspan="4" class="empty">—</td></tr>') + '</tbody></table></div>');
  html += '</div>';

  html += lostPlanHtml(L, K, X, days, planFrom, sName, scope);
  return html;
}
 
function lostPlanHtml(L, K, X, days, planFrom, sName, scope){
  const plan = X.plan, seg = '<div class="seg" role="group" aria-label="Rentang action plan" style="margin-bottom:10px">' + [7, 14, 30].map(d => '<button type="button" data-plandays="' + d + '" aria-pressed="' + (d === days) + '">' + d + ' hari terakhir</button>').join('') + '</div>';
  const head = '<div class="kpi-s" style="display:block;margin-bottom:10px">Kebutuhan = pcs yang diminta tetapi tidak terlayani karena stok, ' + fmtDate(planFrom) + ' – ' + fmtDate(L.max) + ' (' + scope + '). ' +
    (K ? 'Sumber pemenuhan dicek ke stok Moka per ' + fmtDate(K.asOf) + ': stok toko sendiri → DC → toko lain yang stoknya lebih → produksi/PO.' : '<b>Stok per item belum ditarik</b>: jalankan menu Dashboard Moka → Tarik data lost sale sekarang supaya sumber pemenuhan bisa dihitung.') + '</div>';
  const by = new Map();
  plan.forEach(o => { let s = by.get(o.s); if (!s) by.set(o.s, s = { sku: 0, need: 0, rp: 0, ready: 0, dc: 0, tf: 0, make: 0, unk: 0, wait: 0 }); s.sku++; s.need += o.need; s.rp += o.rp; s.ready += o.ready; s.dc += o.dc; s.tf += o.tf.reduce((a, t) => a + t[1], 0); s.make += o.make; s.wait += o.wait; if (!o.known) s.unk += o.need; });
  const sum = [...by.entries()].sort((a, b) => b[1].rp - a[1].rp), T = { sku: 0, need: 0, rp: 0, ready: 0, dc: 0, tf: 0, make: 0, unk: 0, wait: 0 };
  sum.forEach(([, s]) => Object.keys(T).forEach(k => { T[k] += s[k]; }));
  const c = v => (K ? num(v) : '—');
  let html = '<div class="sec-h" style="margin-top:8px"><h2>Action plan pemenuhan ke toko</h2></div>';
  html += card('Kebutuhan per toko dan sumber pemenuhannya', 'Prioritas dari nilai lost sales terbesar', '6.1 · 6.2', seg + head + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko tujuan</th><th class="r">Produk</th><th class="r">Kebutuhan</th><th class="r">Nilai</th><th class="r">Sudah ada di toko</th><th class="r">Kirim dari DC</th><th class="r">Transfer toko lain</th><th class="r">Produksi / PO</th><th class="r">Nama tak cocok</th><th class="r">Customer menunggu</th></tr></thead><tbody>' +
    (sum.map(([i, s]) => '<tr><td class="name">' + esc(sName(i)) + '</td><td class="r">' + num(s.sku) + '</td><td class="r"><b>' + num(s.need) + ' pcs</b></td><td class="r">' + rpS(s.rp) + '</td><td class="r">' + c(s.ready) + '</td><td class="r"><b>' + c(s.dc) + '</b></td><td class="r">' + c(s.tf) + '</td><td class="r">' + c(s.make) + '</td><td class="r">' + c(s.unk) + '</td><td class="r">' + num(s.wait) + ' pcs</td></tr>').join('') || '<tr><td colspan="10" class="empty">Tidak ada lost sales stok dalam ' + days + ' hari terakhir.</td></tr>') +
    (sum.length > 1 ? '<tr class="tot"><td>Total</td><td class="r">' + num(T.sku) + '</td><td class="r">' + num(T.need) + ' pcs</td><td class="r">' + rpS(T.rp) + '</td><td class="r">' + c(T.ready) + '</td><td class="r">' + c(T.dc) + '</td><td class="r">' + c(T.tf) + '</td><td class="r">' + c(T.make) + '</td><td class="r">' + c(T.unk) + '</td><td class="r">' + num(T.wait) + ' pcs</td></tr>' : '') + '</tbody></table></div>');
  const rec = o => {
    if (!K) return '<span class="pill neutral">Cek stok DC</span>';
    if (!o.known) return '<span class="pill neutral">Nama tidak ada di Moka</span> cek manual';
    const a = [];
    if (o.ready) a.push('<span class="pill good">Stok toko ' + num(o.have) + ' pcs</span> hubungi customer');
    if (o.dc) a.push('<span class="pill warn">Kirim dari DC ' + num(o.dc) + ' pcs</span>');
    o.tf.forEach(t => a.push('<span class="pill warn">Transfer dari ' + esc(anyOutletName(t[0])) + ' ' + num(t[1]) + ' pcs</span>'));
    if (o.make) a.push('<span class="pill bad">Produksi / PO ' + num(o.make) + ' pcs</span>');
    return a.join(' ');
  };
  const N = 40, act = plan.filter(o => !K || !o.known || o.need > o.ready), okN = plan.length - act.length;
  const list = act.concat(plan.filter(o => act.indexOf(o) < 0));
  html += card('Daftar pemenuhan: produk → toko', N + ' teratas dari ' + num(plan.length) + ' kombinasi toko × produk. Yang perlu dikirim (' + num(act.length) + ') di atas, diurutkan dari nilai terbesar' + (K ? '; ' + num(okN) + ' lainnya stoknya sudah ada lagi di toko' : '') + '. Pilih satu toko di filter untuk melihat daftar toko itu saja', '6.1',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko tujuan</th><th>Produk</th><th class="r">Kebutuhan</th><th class="r">Nilai</th><th class="r">Stok toko</th><th class="r">Stok DC</th><th>Rekomendasi</th><th>Terakhir diminta</th></tr></thead><tbody>' +
    (list.slice(0, N).map(o => '<tr><td class="name">' + esc(sName(o.s)) + '</td><td>' + esc(L.prods[o.p]) + '<span class="sub-v">' + esc(L.cats[o.c]) + '</span></td><td class="r"><b>' + num(o.need) + ' pcs</b><span class="sub-v">' + num(o.n) + '× · ' + num(o.cu) + ' customer</span></td><td class="r">' + rpS(o.rp) + '</td><td class="r">' + (o.have == null ? '—' : num(o.have)) + '</td><td class="r">' + (o.dcStock == null ? '—' : num(o.dcStock)) + '</td><td style="white-space:normal">' + rec(o) + '</td><td>' + fmtDateShort(o.last) + (o.wait ? '<span class="sub-v">' + num(o.wait) + ' pcs menunggu</span>' : '') + '</td></tr>').join('') || '<tr><td colspan="8" class="empty">—</td></tr>') + '</tbody></table></div>');
  
  const mk = new Map();
  plan.forEach(o => { if (!K || !o.known || !o.make) return; let m = mk.get(o.p); if (!m) mk.set(o.p, m = { c: o.c, make: 0, need: 0, st: [] }); m.make += o.make; m.need += o.need; m.st.push(o.s); });
  const ml = [...mk.entries()].sort((a, b) => b[1].make - a[1].make).slice(0, 15);
  html += '<div class="grid g-1-1">';
  html += card('Harus diproduksi / PO', 'Stok DC dan toko lain tidak cukup untuk menutup kebutuhan ' + days + ' hari terakhir', '6.1', K ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Produk</th><th class="r">Kurang</th><th class="r">Dari kebutuhan</th><th>Toko yang meminta</th></tr></thead><tbody>' +
    (ml.map(([k, m]) => '<tr><td class="name">' + esc(L.prods[k]) + '<span class="sub-v">' + esc(L.cats[m.c]) + '</span></td><td class="r"><b>' + num(m.make) + ' pcs</b></td><td class="r">' + num(m.need) + ' pcs</td><td style="white-space:normal">' + m.st.slice(0, 4).map(i => esc(sName(i))).join(', ') + (m.st.length > 4 ? ' +' + (m.st.length - 4) : '') + '</td></tr>').join('') || '<tr><td colspan="4" class="empty">Semua kebutuhan bisa ditutup dari stok yang ada.</td></tr>') + '</tbody></table></div>' : '<div class="empty">Menunggu stok per item dari Moka.</div>');
  html += card('Customer yang masih menunggu konfirmasi', 'Tindak lanjut "Menunggu / belum konfirmasi", ' + days + ' hari terakhir. Hubungi begitu stok tersedia', '6.2', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>Toko</th><th class="r">Nilai</th><th class="r">Pcs</th><th>Menunggu sejak</th></tr></thead><tbody>' +
    (X.waiting.slice(0, 15).map(w => '<tr><td class="name">' + esc(L.custs[w.c]) + '</td><td>' + esc(sName(w.s)) + '</td><td class="r"><b>' + rpS(w.rp) + '</b></td><td class="r">' + num(w.pcs) + '</td><td>' + fmtDateShort(w.first) + '</td></tr>').join('') || '<tr><td colspan="5" class="empty">Tidak ada.</td></tr>') + '</tbody></table></div>');
  html += '</div>';
  return html;
}

 
const SPEC = {
  pelanggan: { intro: 'Data per nota di Moka sudah memuat ID dan nama pelanggan (prefiks MK untuk member, RT untuk retail). Halaman ini terisi setelah penarik data pelanggan ditambahkan ke Apps Script.', items: [
    ['3.1', 'Jumlah pelanggan aktif', 'Member (MK) vs retail; per toko; per brand', 'LY MTD, LM MTD', 'Harian · 09.00', 'Moka', 'Business Analyst', 'soon'],
    ['3.2', 'Pelanggan member baru', 'Per toko; per sumber (toko, iklan, sales)', 'LY MTD, LM MTD', 'Harian · 09.00', 'Moka + input manual', 'Business Analyst', 'api'],
    ['3.4', '50 pelanggan B2B terbesar', 'Per pelanggan: toko, sales, belanja MTD, rata-rata 12 bulan', 'Rata-rata belanjanya sendiri; LY MTD', 'Harian · 09.00', 'Moka', 'Business Analyst', 'soon'],
    ['3.6', 'Pelanggan yang belanjanya mengecil atau berhenti', 'Jumlah dan nilai belanja hilang per bulan; per toko; per sales', 'LM, awal tahun', 'Mingguan · Senin 09.00', 'Data pelanggan Moka', 'Business Analyst', 'soon'],
    ['3.7', 'Pelanggan yang berhasil ditarik kembali', 'Per program; per sales', 'Target program', 'Mingguan · Senin 09.00', 'Laporan sales', 'Kepala Sales', 'drive']
  ] },
  kas: { intro: 'Data kas dan piutang tidak berasal dari Moka (kecuali invoice). Sumbernya file mutasi bank dan proyeksi FAT di Google Drive.', items: [
    ['4.1', 'Saldo kas dan bank', 'Per rekening; kas kecil per toko', 'Batas aman: 3× biaya operasional bulanan + utang jatuh tempo 14 hari', 'Harian · 09.00', 'Mutasi bank', 'FAT', 'drive'],
    ['4.2', 'Uang masuk dan keluar kemarin', 'Masuk: tunai, pelunasan piutang. Keluar: supplier, maklon, gaji, operasional', 'Rata-rata harian bulan ini', 'Harian · 09.00', 'Mutasi bank', 'FAT', 'drive'],
    ['4.3', 'Proyeksi kas 4 minggu', 'Per minggu: saldo awal, perkiraan masuk/keluar, saldo akhir', 'Batas aman', 'Harian · 09.00', 'Proyeksi FAT', 'FAT', 'drive'],
    ['4.4', 'Piutang per umur', 'Belum jatuh tempo, 1–7, 8–30, > 30 hari; per pelanggan; per sales', 'Kemarin; LM', 'Harian · 09.00', 'Akuntansi + invoice Moka', 'FAT', 'api']
  ] },
  stok: { intro: 'Stok on hand per outlet belum terlihat di dokumentasi Moka API. Sebagian besar informasi stok berasal dari file alokasi stok dan sheet PO di Google Drive.', items: [
    ['5.1', 'Stok per fase (pcs, Rp HPP, hari jual)', 'WIP, OD, OH DC, OH toko; per brand; per kategori', 'OH (toko + DC) ≥ 30 hari; total ≤ 60 hari', 'Harian · 09.00', 'Moka + sheet PO', 'PPIC, Admin DC, Produksi', 'api'],
    ['5.2', 'Stok berlebih per toko (vs MIP)', 'Per toko × brand; Rp di atas MIP; di luar assortment', 'Kuning > 1,2× MIP, merah > 2×', 'Harian · 09.00', 'File alokasi stok', 'PPIC', 'drive'],
    ['5.3', 'Stok kritis per toko', 'Varian inti di bawah titik pesan; stok DC', 'Kuning > 5%, merah > 10% varian inti', 'Harian · 09.00', 'File alokasi stok', 'PPIC', 'drive'],
    ['5.4', 'Stok kosong varian inti', 'Per toko; per brand; dibobot penjualan', 'Merah > 3% atau satu toko > 10%', 'Harian · 09.00', 'File alokasi stok', 'PPIC', 'drive'],
    ['5.5', 'WIP terlambat', 'Per PO; per vendor/konveksi; varian inti atau bukan', 'Tanggal janji produksi', 'Harian · 09.00', 'Sheet PO', 'Produksi', 'drive'],
    ['5.6', 'Barang tiba di DC belum diinput', 'Per surat jalan; hari tertunda', 'Batas 1 hari kerja', 'Harian · 09.00', 'Sheet PO + Moka', 'Admin DC', 'api'],
    ['5.9', 'Umur stok', 'Per brand; per kategori; < 3, 3–9, > 9 bulan', 'Bulan lalu', 'Bulanan · tanggal 10', 'Moka + data PO', 'PPIC', 'api']
  ] },
  lost: { intro: 'Estimasi lost sales dihitung dari stok kosong varian inti dan rata-rata penjualan harian (DAD) dari Moka. Diskon (6.3) sudah tampil di halaman Penjualan.', items: [
    ['6.1', 'Estimasi lost sales karena stok kosong', 'Per toko × brand; varian dengan kehilangan terbesar', '% dari penjualan MTD (kuning 1–3%, merah > 3%); LM', 'Harian · 09.00', 'Stok kosong × DAD Moka', 'PPIC', 'calc'],
    ['6.2', 'Permintaan tidak terlayani', 'Per toko; per alasan (stok, ukuran/warna, harga, waktu kirim); per produk', 'Minggu lalu', 'Harian · 09.00', 'Catatan kasir dan sales', 'Kepala toko, Sales', 'drive']
  ] }
};
const READY = { soon: ['info', 'Menyusul: data ada di Moka'], api: ['warn', 'Perlu konfirmasi API'], drive: ['info', 'Dari Google Drive'], calc: ['neutral', 'Dihitung'] };
function pageStruktur(key){
  const s = SPEC[key];
  let html = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>' + s.intro + '</span></div><div class="grid g-1-1">';
  s.items.forEach(it => {
    const [no, title, per, cmp, freq, src, pic, rd] = it;
    html += '<section class="card spec"><div class="card-h"><div><h2>' + esc(title) + '</h2></div><span class="code">' + no + '</span></div>' +
      '<dl><dt>Dirinci per</dt><dd>' + esc(per) + '</dd><dt>Dibandingkan</dt><dd>' + esc(cmp) + '</dd><dt>Jadwal</dt><dd>' + esc(freq) + '</dd><dt>Sumber</dt><dd>' + esc(src) + ' · PIC ' + esc(pic) + '</dd></dl>' +
      '<div><span class="pill ' + READY[rd][0] + '">' + READY[rd][1] + '</span></div>' +
      '<div class="ph">Grafik dan tabel muncul di sini setelah sumber datanya tersambung</div></section>';
  });
  return html + '</div>';
}

 
function pageSync(){
  if (CONFIG.mode === 'moka') return pageSyncMoka();
  const ok = DB.sync.filter(s => s.status === 'berhasil').length, bad = DB.sync.length - ok;
  let html = '<div class="grid g-kpi">';
  html += kpi('Outlet tersinkron', '', ok + ' / ' + DB.sync.length, [bad ? '<span class="pill bad">' + ICON.bad + bad + ' gagal</span>' : '<span class="pill good">' + ICON.good + 'Semua berhasil</span>']);
  html += kpi('Data terakhir', '', fmtDate(ASOF), ['Penjualan s.d. kemarin, WITA']);
  html += kpi('Jadwal sinkron', '', '06.00 WITA', ['Setiap hari, tarik ulang 7 hari terakhir']);
  html += kpi('Batas tayang', '', '09.00 WITA', ['Data kemarin wajib masuk sebelum jam ini']);
  html += '</div>';
  html += card('Sinkron manual', 'Tombol aktif setelah backend dan Moka API tersambung', '', '<div class="btns"><button class="btn primary" type="button" disabled>Sinkron semua toko</button><button class="btn" type="button" disabled>Sinkron toko terpilih</button><button class="btn" type="button" disabled>Ulangi yang gagal</button><button class="btn" type="button" disabled>Tarik data historis</button></div>');
  const rows = DB.sync.map(s => '<tr><td class="name">' + esc(storeName(s.store)) + '</td><td>' + esc(storeOf(s.store).brand) + '</td><td>' + (s.status === 'berhasil' ? '<span class="pill good">' + ICON.good + 'Berhasil</span>' : '<span class="pill bad">' + ICON.bad + 'Gagal</span>') + '</td><td class="r">' + fmtDateShort(s.lastOk) + ', ' + s.time + '</td><td class="r">' + num(s.rows) + '</td><td class="muted" style="white-space:normal;min-width:180px">' + esc(s.message || '—') + '</td></tr>').join('');
  html += card('Status per outlet', 'Contoh data sinkron. Outlet yang gagal ditandai di seluruh dashboard', '', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Outlet</th><th>Brand</th><th>Status</th><th class="r">Sinkron terakhir</th><th class="r">Baris item sales kemarin</th><th>Pesan</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
  const ref = [['Jumlah baris SKU', '35'], ['Item sold / refunded', '187 / 17 pcs'], ['Penjualan kotor', 'Rp4.503.000'], ['Refund', '−Rp816.000'], ['Diskon', 'Rp0'], ['Penjualan bersih', 'Rp3.687.000'], ['HPP', 'Rp2.681.490'], ['Laba kotor', 'Rp1.005.510']];
  html += card('Uji rekonsiliasi: TIGALAPANKAOS Toraja, 2 Nov 2026', 'Nilai acuan diambil dari file export Report Item Sales (data asli). Kolom API terisi setelah koneksi berjalan; selisih harus Rp0', 'Gerbang 1',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pembanding</th><th class="r">File export Moka</th><th class="r">Moka API</th><th>Hasil</th></tr></thead><tbody>' + ref.map(r => '<tr><td>' + r[0] + '</td><td class="r">' + r[1] + '</td><td class="r muted">—</td><td><span class="pill neutral">Belum diuji</span></td></tr>').join('') + '</tbody></table></div>');
  return html;
}

function pageSyncMoka(){
  const M = DB.meta || {}, rows = DB.syncAll || [];
  const act = rows.filter(r => r.sinkron), bad = act.filter(r => r.error);
  let html = '<div class="grid g-kpi">';
  html += kpi('Outlet tersinkron', '', (act.length - bad.length) + ' / ' + act.length, [bad.length ? '<span class="pill bad">' + ICON.bad + bad.length + ' gagal</span>' : '<span class="pill good">' + ICON.good + 'Semua berhasil</span>']);
  html += kpi('Data terakhir', '', fmtDate(ASOF), ['Penjualan s.d. kemarin']);
  html += kpi('Data dashboard dibangun', '', esc(M.generatedAt || '—'), ['Otomatis setelah 00.01, disegarkan 06.00 · 12.00 · 18.00 WITA']);
  html += kpi('Jadwal otomatis', '', 'Tiap 5 menit', ['Hari ini tiap 5 menit · kemarin & stok mulai 00.01' + (LIVE.ver && LIVE.ver.tick ? ' · jalan terakhir ' + esc(LIVE.ver.tick.slice(11)) : ''), LIVE.ver && LIVE.ver.use ? 'Waktu pemicu hari ini ±' + num(LIVE.ver.use.ms / 60000) + ' dari 90 menit (' + num(LIVE.ver.use.n) + '× jalan)' + (LIVE.ver.use.slow ? ' · hemat kuota: tiap 15 menit' : '') : 'Pemakaian kuota tampil setelah jadwal berjalan']);
  html += kpi('Histori sejak', '', M.startDate ? fmtDate(M.startDate) : '—', [M.backfillDone ? '<span class="pill good">' + ICON.good + 'Lengkap</span>' : '<span class="pill warn">' + ICON.warn + 'Masih ditarik' + (M.oldest ? ': tersedia ' + fmtDate(M.oldest) + ' – ' + fmtDate(M.newest) : '') + '</span>']);
  html += '</div>';
  html += cardMokaRecon();
  html += cardBrandMap();
  html += cardStockStatus();
  html += card('Sinkron manual', 'Dijalankan dari Google Sheet, bukan dari halaman ini', '', '<div class="kpi-s">Buka Google Sheet data dashboard → menu <b>Dashboard Moka</b> → <b>Sinkron harian sekarang</b> atau <b>Bangun ulang data dashboard</b>, lalu muat ulang halaman ini.</div>');
  const body = rows.map(r => '<tr><td class="name">' + esc(storeName(r.store) === r.store ? r.name : storeName(r.store)) + '</td><td>' + esc(r.jenis) + '</td><td>' + (r.status === 'berhasil' ? '<span class="pill good">' + ICON.good + 'Berhasil</span>' : r.status === 'gagal' ? '<span class="pill bad">' + ICON.bad + 'Gagal</span>' : '<span class="pill neutral">Tidak disinkron</span>') + '</td><td class="r">' + (r.lastData ? fmtDate(r.lastData) : '—') + '</td><td class="muted" style="white-space:normal;min-width:180px">' + esc(r.error || '—') + '</td></tr>').join('');
  html += card('Status per outlet', 'Atur outlet yang disinkron dan jenisnya (Toko / Non-toko) di sheet Outlet', '', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Outlet</th><th>Jenis</th><th>Status</th><th class="r">Data terakhir</th><th>Pesan</th></tr></thead><tbody>' + body + '</tbody></table></div>');
  const ref = [['Penjualan kotor', 'gross', 4503000], ['Refund', 'refund', 816000], ['Penjualan bersih', 'net', 3687000], ['HPP', 'cogs', 2681490], ['Laba kotor', 'gp', 1005510]];
  const a = sumSales({ from: '2026-11-02', to: '2026-11-02' }, { store: '989704', brand: 'all' });
  const has = a.rows > 0;
  html += card('Uji rekonsiliasi: TIGALAPANKAOS Toraja, 2 Nov 2026', 'Acuan: file export Report Item Sales. Selisih harus Rp0', 'Gerbang 1',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pembanding</th><th class="r">File export Moka</th><th class="r">Data dashboard</th><th>Hasil</th></tr></thead><tbody>' + ref.map(x => { const v = has ? a[x[1]] : null; const ok = has && Math.abs(v - x[2]) < 1; return '<tr><td>' + x[0] + '</td><td class="r">' + rp(x[2]) + '</td><td class="r">' + (has ? rp(v) : '—') + '</td><td>' + (!has ? '<span class="pill neutral">Di luar rentang data</span>' : ok ? '<span class="pill good">' + ICON.good + 'Cocok</span>' : '<span class="pill bad">' + ICON.bad + 'Selisih ' + rp(v - x[2]) + '</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>');
  return html;
}

 
function cardBrandMap(){
  const list = DB.catList || [];
  const unc = list.filter(c => c[3] === 0).map(c => c[0] + ' → ' + c[1]);
  const pill = unc.length ? '<span class="pill warn">' + ICON.warn + unc.length + ' memakai saran</span>' : '<span class="pill good">' + ICON.good + 'Semua kategori sudah dikonfirmasi</span>';
  const body = '<div class="kpi-s">' + pill + ' &nbsp;' + list.length + ' kategori dipetakan ke 3 brand: TK, MAMU, MYNO. Defect, DTF, bahan sablon, goodie bag, dan kemasan masuk TK.</div>' +
    (unc.length ? '<div class="kpi-s" style="margin-top:8px">Brand berikut diambil dari saran otomatis karena kolom brand di sheet Kategori kosong atau masih memakai kelompok lama. Jalankan menu <b>Terapkan 3 brand</b> atau isi manual: ' + unc.map(esc).join(', ') + '.</div>' : '');
  return card('Pemetaan brand', 'Kategori Moka → brand, diatur di sheet Kategori', '', body);
}

 
function pagePengaturan(){
  let html = card('Ambang status pencapaian target', 'Mengubah warna status di seluruh dashboard. Disimpan di browser ini saja; nanti disimpan di server', '1.3',
    '<form id="th-form" class="form-row"><label for="th-green">Hijau jika ≥ (%)<input id="th-green" type="number" min="1" max="200" step="1" value="' + CONFIG.thresholds.green + '"></label><label for="th-yellow">Kuning jika ≥ (%)<input id="th-yellow" type="number" min="1" max="200" step="1" value="' + CONFIG.thresholds.yellow + '"></label><button class="btn primary" type="submit">Simpan</button><button class="btn" type="button" id="th-reset">Kembalikan 100 / 90</button><span id="th-msg" class="muted" role="status"></span></form>');
  if (CONFIG.mode === 'moka') {
    const M = DB.meta || {};
    html += card('Sumber data', 'Moka POS → Google Apps Script → Google Sheet → halaman ini', '', '<div class="tbl-wrap"><table class="tbl"><tbody><tr><td>Mode data</td><td><span class="pill good">' + ICON.good + 'Data Moka</span></td></tr><tr><td>Business ID Moka</td><td>' + esc(M.business || '—') + '</td></tr><tr><td>Data s.d.</td><td>' + fmtDate(ASOF) + '</td></tr><tr><td>Dibangun</td><td>' + esc(M.generatedAt || '—') + '</td></tr><tr><td>Histori sejak</td><td>' + (M.startDate ? fmtDate(M.startDate) : '—') + '</td></tr><tr><td>Token Moka</td><td class="muted">Disimpan di Script properties Apps Script, tidak pernah dikirim ke halaman ini</td></tr><tr><td>Target</td><td class="muted">Diisi di sheet Target (bulan, outlet_id, brand, target_bersih)</td></tr><tr><td>Brand</td><td class="muted">Dipetakan di sheet Kategori</td></tr></tbody></table></div>');
    return html;
  }
  html += card('Koneksi Moka', 'Kredensial disimpan di server, tidak pernah di browser', '',
    '<div class="tbl-wrap"><table class="tbl"><tbody>' +
    '<tr><td>Mode data</td><td><span class="pill warn">' + ICON.warn + 'Demo</span></td></tr>' +
    '<tr><td>Jalur API</td><td class="muted">Belum dipilih (Moka API atau GoBiz Direct Integration)</td></tr>' +
    '<tr><td>Client ID / secret</td><td class="muted">Belum tersimpan di server</td></tr>' +
    '<tr><td>Zona waktu</td><td>WITA (UTC+08:00)</td></tr>' +
    '<tr><td>Histori</td><td>Sejak 1 Januari ' + (+ASOF.slice(0, 4) - 1) + ' (untuk pembanding LY)</td></tr>' +
    '</tbody></table></div>');
  const api = [
    ['GET /api/sales/daily?from&to', 'tanggal, outlet, brand, kategori, kotor, diskon, refund, bersih, HPP, qty, qty refund', 'Moka item sales per outlet per hari + master SKU', '1.1–1.7, 1.11, 6.3'],
    ['GET /api/transactions/daily?from&to', 'tanggal, outlet, sales type, jumlah nota, bersih', 'Moka transaksi per nota, diringkas per hari', '1.8–1.10'],
    ['GET /api/targets/daily?year', 'tanggal, outlet, brand, target', 'Upload target bulanan, dipecah harian (musiman)', '1.3, 1.5'],
    ['GET /api/products?year', 'SKU, nama, kategori, brand, non-produk', 'Master SKU (SKU ALL UNITS)', '1.7, peringkat produk'],
    ['GET /api/sync/status', 'outlet, status, waktu sinkron, jumlah baris, pesan', 'Log sinkronisasi backend', 'Sinkronisasi']
  ];
  html += card('Kontrak data untuk backend', 'Halaman ini membaca lima endpoint milik backend Anda. Backend yang memanggil Moka API, menyimpan ke database, lalu menyajikan bentuk data ini', '',
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Endpoint</th><th>Kolom</th><th>Diisi dari</th><th>Dipakai untuk</th></tr></thead><tbody>' + api.map(a => '<tr><td class="mono">' + esc(a[0]) + '</td><td style="white-space:normal;min-width:220px">' + esc(a[1]) + '</td><td style="white-space:normal;min-width:180px">' + esc(a[2]) + '</td><td>' + esc(a[3]) + '</td></tr>').join('') + '</tbody></table></div>');
  return html;
}

 
const TSD = { soq: null, dad: null, lonj: null, tsheet: null, ppic: null, mstock: null, loading: false, err: '', loaded: false };
const TS_ST = [['cl3', 'Critical lvl 3'], ['cl2', 'Critical lvl 2'], ['cl1', 'Critical lvl 1'], ['normal', 'Normal'], ['over', 'Over stock']];
const TS_PILL = { cl3: 'bad', cl2: 'pink', cl1: 'warn', normal: 'good', over: 'info' };
const TS_COL = { cl3: 'var(--bad)', cl2: '#e46fc0', cl1: 'var(--warn)', normal: 'var(--good)', over: 'var(--accent)' };
let TS_CACHE = null;
function loadTS(){
  if (TSD.loading || CONFIG.mode !== 'moka') return;
  TSD.loading = true;
  RUN().withSuccessHandler(txt => {
    TSD.loading = false; TSD.loaded = true; TS_CACHE = null; POS_TC = null;
    try { const d = JSON.parse(txt); TSD.soq = d.soq; TSD.dad = d.dad; TSD.lonj = d.lonj || null; TSD.tsheet = d.tsheet || null; TSD.ppic = d.ppic || null; TSD.mstock = d.mstock || null; TSD.err = d.err || (d.soq ? '' : 'Data file SOQ belum ditarik.'); }
    catch (e) { TSD.err = 'Data Total Stock tidak terbaca.'; }
    render();
  }).withFailureHandler(e => { TSD.loading = false; TSD.loaded = true; TSD.err = 'Gagal memuat data Total Stock: ' + (e && e.message ? e.message : e); render(); }).getTotalStockData();
}
 
function tsSize(item){ const m = /\b(PDK|PJG)\s+(\S+)$/.exec(item); return m ? (m[1] === 'PDK' ? 'PENDEK ' : 'PANJANG ') + m[2] : ''; }
 
function tsStatus(x, dad, mip, L){
  if (!(dad > 0)) return 'normal';
  if (x > mip) return 'over';
  if (x > dad * L.l1) return 'normal';
  if (x > dad * L.l2) return 'cl1';
  if (x > dad * L.l3) return 'cl2';
  return 'cl3';
}
 
 
function tsBuildPpic(S, PP, MS){
  const names = MS.outlets.map(id => String((DB.outletNames || {})[id] || id).toUpperCase().replace(/\s+/g, ' ').trim());
  const dc = MS.outlets.indexOf(MS.dc), sl = S.stock.locs, soqRow = {};
  S.stock.rows.forEach(r => { soqRow[r[0]] = r; });
  const catOf = {}; if (PIDX) PIDX.items.forEach(it => { catOf[String(it[0]).toUpperCase()] = it[2]; });
  const set = new Set(); Object.keys(MS.names).forEach(n => { if (MS.names[n] && MS.names[n].some(v => v > 0)) set.add(n); }); Object.keys(PP.items).forEach(n => set.add(n));
  const rows = [];
  set.forEach(n => {
    const a = MS.names[n] || 0, p = PP.items[n], sr = soqRow[n];
    const oh = names.map((x, i) => (a ? Math.max(0, a[i] || 0) : 0));
    const od = names.map((x, i) => { if (i === dc || !sr) return 0; const j = sl.indexOf(x); return j >= 0 ? (sr[7][j] || 0) : 0; });
    rows.push([n, catOf[n] || (p && p[0]) || (sr && sr[1]) || '', '', p ? p[1] : 0, p ? p[3] : 0, p ? p[2] : 0, oh, od]);
  });
  return { locs: names, dc, rows };
}
function tsCompute(){
  const S = TSD.soq || { stock: { locs: [], dc: -1, rows: [] }, lead: {}, pack: { pack: {}, mult: {} } }, D = TSD.dad, PP = TSD.ppic, MS = TSD.mstock;
  const key = state.brand + '|' + (PIDX ? 1 : 0);
  if (TS_CACHE && TS_CACHE.key === key && TS_CACHE.S === TSD.soq && TS_CACHE.LJ === TSD.lonj && TS_CACHE.TT0 === TSD.tsheet && TS_CACHE.PP === PP && TS_CACHE.MS === MS) return TS_CACHE;
  const PPMODE = !!(PP && MS), kOf = {};
  S.stock.rows.forEach((r, k) => { kOf[r[0]] = k; });
  const st = PPMODE ? tsBuildPpic(S, PP, MS) : S.stock, locs = st.locs, dcI = st.dc, lead = S.lead || {}, P = S.pack || { pack: {}, mult: {} };
  const nameToId = {}; Object.keys(DB.outletNames || {}).forEach(id => { nameToId[String(DB.outletNames[id]).toUpperCase().replace(/\s+/g, ' ').trim()] = id; });
  const locId = locs.map(n => nameToId[n] || nameToId[n === 'TIGALAPANKAOS TORAJA' ? 'MAMU TSM' : n] || null);
  const dOut = D ? D.outlets : [], days = D ? D.days || 30 : 30;
  const dIdx = locId.map(id => (id ? dOut.indexOf(id) : -1));
  const fb = lead.stores && (lead.stores['MAMU MAKASSAR'] || lead.stores[Object.keys(lead.stores)[0]]);
  const LV = locs.map((n, i) => (i === dcI ? lead.dc : (lead.stores || {})[n]) || (i === dcI ? null : fb) || null);
  const lvFallback = locs.map((n, i) => i !== dcI && !(lead.stores || {})[n]);
  const multOf = c => (P.mult && P.mult[c]) || 1;
  const LJ = TSD.lonj, ljIdx = {};
  if (LJ) LJ.items.forEach((n, i) => { ljIdx[n] = i; });
  const LJL = locs.map(n => (LJ && LJ.locs[n] ? LJ.locs[n].dad : null));
  const brandOf = c => (DB.catBrand && DB.catBrand[c]) || 'Belum dipetakan';
  const XL = locs.map(n => (S.xl && S.xl.locs && S.xl.locs[n]) || null);
  const XS = XL.map(x => (x ? { stTot: x.stTot || '', stOh: x.stOh || '', stOhod: x.stOhod || '', cls: x.cls ? x.cls.split(',') : [] } : null));
  const CODE = { O: 'over', N: 'normal', '1': 'cl1', '2': 'cl2', '3': 'cl3' };
  

  const TT = PPMODE ? null : TSD.tsheet, tt = {}, ttK = TT ? TT.keys : [];
  if (TT) TT.items.forEach(r => { const o = {}; ttK.forEach((k, i) => { o[k] = r[i]; }); tt[o.item] = o; });
  let rowsU = st.rows.map((r, k) => [r, PPMODE ? (kOf[r[0]] != null ? kOf[r[0]] : -1) : k]);
  const excl = locs.map(() => false), recon = { ok: true };
  if (TT) {
    const inSoq = {}; st.rows.forEach(r => { inSoq[r[0]] = 1; });
    rowsU = rowsU.filter(([r]) => tt[r[0]]);
    TT.items.forEach(r => { const o = tt[r[ttK.indexOf('item')]]; if (!inSoq[o.item]) rowsU.push([[o.item, o.kat, '', 0, 0, 0, locs.map(() => 0), locs.map(() => 0)], -1]); });
    
    const sumOh = locs.map(() => 0); let allSt = 0, ttOh = 0;
    rowsU.forEach(([r]) => { locs.forEach((n, i) => { if (i !== dcI) { sumOh[i] += r[6][i] || 0; allSt += r[6][i] || 0; } }); ttOh += tt[r[0]].ohSt; });
    const diff = allSt - ttOh, cand = locs.map((n, i) => i).filter(i => i !== dcI);
    let best = null;
    const tryset = set => { const v = set.reduce((a, i) => a + sumOh[i], 0); if (Math.abs(v - diff) < 0.5 && (!best || set.length < best.length)) best = set.slice(); };
    tryset([]);
    for (let a = 0; a < cand.length && !best; a++) { tryset([cand[a]]); for (let b = a + 1; b < cand.length; b++) { tryset([cand[a], cand[b]]); for (let c = b + 1; c < cand.length; c++) tryset([cand[a], cand[b], cand[c]]); } }
    if (best) best.forEach(i => { excl[i] = true; }); else { recon.ok = false; recon.diff = diff; }
  }
  const items = [];
  rowsU.forEach(([r, k]) => {
    let [item, kat, warna, wip, odIn, odShip, oh, od] = r;
    const T = tt[item];
    if (T) { wip = T.wip; odIn = T.odDc; odShip = 0; oh = oh.slice(); oh[dcI] = T.ohDc; }
    const b = brandOf(kat);
    if (state.brand !== 'all' && b !== state.brand) return;
    const sold = D && D.names[item] ? D.names[item] : [];
    const perOut = {}; let net = 0;
    sold.forEach(([oi, q]) => { perOut[oi] = q; net += q; });
    const packBase = P.pack[tsSize(item)] || 0, kl = ljIdx[item];
    const L = locs.map((n, i) => {
      const isDc = i === dcI;
      const o = oh[i] || 0, d = isDc ? odIn + odShip : (od[i] || 0), w = isDc ? wip : 0;
      const x = XL[i], xs = XS[i];
      const dadMoka = isDc ? net / days : (dIdx[i] >= 0 ? (perOut[dIdx[i]] || 0) / days : 0);
      const ljv = LJL[i] && kl != null ? LJL[i][kl] : null;
      const src = ljv != null ? 'lonj' : x && x.dad && k >= 0 && x.dad[k] != null ? 'xl' : 'moka';
      const dad = src === 'lonj' ? ljv : src === 'xl' ? x.dad[k] : dadMoka;
      const lv = LV[i];
      const clsRaw = xs && xs.cls[k] && xs.cls[k] !== '-' ? xs.cls[k] : '', cls = /^[ABC]$/.test(clsRaw) ? clsRaw : 'A';
       
      const mip = src === 'xl' && x.mip && x.mip[k] != null ? x.mip[k] : lv ? Math.max(dad * (lv['max' + cls] || lv.maxA), isDc ? 0 : packBase * multOf(cls)) : Infinity;
      const calc = lv ? { oh: tsStatus(o, dad, mip, lv), ohod: tsStatus(o + d, dad, mip, lv), all: tsStatus(o + d + w, dad, mip, lv) } : null;
      const pick = (code, fb) => CODE[code] || fb;
      const s = src === 'xl' && xs ? { oh: pick(xs.stOh[k], calc && calc.oh), ohod: pick(isDc ? xs.stOhod[k] : xs.stTot[k], calc && calc.ohod), all: pick(xs.stTot[k], calc && calc.all) } : calc;
      return { oh: o, od: d, wip: w, dad, dadMoka, dadAct: x && x.dadAct ? x.dadAct[k] : null, cls: clsRaw, soq: x && x.soq ? x.soq[k] : null, src, fromXl: src === 'xl', mip, s: s && s.oh ? s : calc };
    });
    items.push({ item, kat, warna, brand: b, L, T: T || null });
  });
  TS_CACHE = { key, S: TSD.soq, PP, MS, PPMODE, TT0: TSD.tsheet, LJ, TT, excl, recon, items, locs, locId, dcI, LV, lvFallback, days, hasDad: !!D, xlLoc: XL.map(Boolean), ljLoc: LJL.map(Boolean) };
  return TS_CACHE;
}
const tsLocName = n => n.replace('TIGALAPANKAOS', 'TK').replace('DC TIGALAPAN', 'DC');
const tsBasisOf = (i, C) => { const b = state.tsBasis || 'ohod'; return b === 'all' && i !== C.dcI ? 'ohod' : b; };
const tsStock = (l, b) => (b === 'oh' ? l.oh : b === 'ohod' ? l.oh + l.od : l.oh + l.od + l.wip);
function pageTotalStock(){
  const info = '<div class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>';
  if (CONFIG.mode !== 'moka') return pageStruktur('stok');
  if (!LOSTD.data && !LOSTD.loading && !LOSTD.err) loadLost();   
  if (!TSD.soq && !(TSD.ppic && TSD.mstock)) {
    if (!TSD.loaded) loadTS();
    return card('Total Stock', 'Sumber: file Excel SOQ fix V2 v2 di Google Drive', '', '<div class="empty">' + (TSD.loading || !TSD.loaded ? 'Memuat data Total Stock…' : esc(TSD.err) + ' Data ini disalin dari Dashboard Direksi lama. Admin bisa menyalin ulang di menu Status Data.') + '</div>');
  }
  const C = tsCompute(), S = TSD.soq || { stock: { rows: [] }, file: '', fileUpdated: '', pulledAt: '' }, basis = state.tsBasis || 'ohod';
  const D = TSD.dad;
  const selLoc = (() => { if (state.store === 'all') return null; const i = C.locId.indexOf(state.store); return i >= 0 ? i : -2; })();
  const showLoc = i => selLoc == null || selLoc === -2 || i === selLoc || i === C.dcI;
  const bLbl = { oh: 'OH', ohod: 'OH + OD', all: 'WIP + OH + OD' }[basis];
  const PP = TSD.ppic, MS = TSD.mstock;
  const srcTxt = C.PPMODE ? 'Sumber stok: <b>OH = stok Moka per outlet</b> (posisi akhir ' + esc(fmtDate(MS.asOf)) + '); <b>WIP dan on delivery ke DC = file ' + tvLinkHtml(PP) + '</b> (data ' + esc(PP.dataUpdate || PP.fileUpdated) + ', dibaca ' + esc(PP.at) + '; ' + esc(PP.src) + ')' +
      (PP.totals && PP.totals.tiba ? '; ' + num(PP.totals.tiba) + ' pcs sudah tiba di DC tetapi belum put away (belum masuk OH DC, tidak dihitung on delivery)' : '') + '; OD ke toko = tab TIGALAPAN file SOQ' + (TSD.soq ? ' (diubah ' + esc(S.fileUpdated) + ')' : ' (belum terbaca, dihitung 0)') + '. '
    : 'Sumber stok: file <b>' + esc(S.file) + '</b> (diubah ' + esc(S.fileUpdated) + (S.update ? ', ' + esc(S.update) : '') + '), dibaca ' + esc(S.pulledAt) + ' dari tab ' + esc(SOQ_TAB_LABEL) + '. ';
  let html = info + srcTxt +
    (TSD.lonj ? '<b>DAD = kolom DAD OH (' + esc(tsLjLabel()) + ') file ' + esc(TSD.lonj.file) + '</b> (diubah ' + esc(TSD.lonj.fileUpdated) + ', dibaca ' + esc(TSD.lonj.at) + '): tab ALL STORE untuk DC, tab per toko untuk toko. Status kritis dihitung dengan rumus file SOQ: MIP = maks(DAD × DSI maks kelas, kemasan) dan batas LVL 1–3 hari di tab LEAD TIME' + (S.xl ? ', kelas A/B/C dari file SOQ' : ', kelas dianggap A') + '.' + (C.ljLoc.some(v => !v) ? ' Lokasi tanpa tab di file Lonjakan (' + C.locs.filter((n, i) => !C.ljLoc[i]).map(n => esc(tsLocName(n))).join(', ') + ') memakai ' + (S.xl ? 'DAD file SOQ bila ada, selain itu ' : '') + 'DAD penjualan Moka ' + (D ? fmtDate(D.from) + ' – ' + fmtDate(D.to) : '30 hari') + '.' : '')
      : S.xl ? '<b>DAD, klasifikasi, MIP dan status kritis diambil langsung dari hasil hitungan Excel di file SOQ</b> (toko: DAD STORE, STATUS OH, STATUS TOTAL STOK; DC: DAD, STATUS OH, OH + OD, TOTAL STOK), dibaca ' + esc(S.xl.at) + '.' + (C.xlLoc.some(v => !v) ? ' Lokasi tanpa tab di file (' + C.locs.filter((n, i) => !C.xlLoc[i]).map(n => esc(tsLocName(n))).join(', ') + ') memakai DAD penjualan Moka ' + (D ? fmtDate(D.from) + ' – ' + fmtDate(D.to) : '30 hari') + ' dan batas hari di tab LEAD TIME.' : '')
      : 'Nilai DAD & status dari file belum terbaca, jadi sementara status dihitung dengan batas hari di tab LEAD TIME dan <b>DAD = penjualan Moka ' + (D ? fmtDate(D.from) + ' – ' + fmtDate(D.to) + ' ÷ ' + D.days + ' hari' : '30 hari (belum tersedia)') + '</b>. Jalankan menu <b>Tarik data Total Stock (file SOQ) sekarang</b> untuk membaca DAD dari file.') +
    (TSD.err ? ' <b>Pembaruan terakhir gagal</b>: ' + esc(TSD.err) + '.' : '') + ' <button type="button" class="link" data-tsreload="1">' + (TSD.loading ? 'Memuat…' : 'Muat ulang') + '</button></span></div>';
  if (C.TT) {
    const ex = C.locs.filter((n, i) => C.excl[i]).map(tsLocName);
    html += '<div class="note" style="margin-top:10px"><span><b>WIP, OD dan OH mengikuti sheet TOTAL STOCK</b> (dibaca ' + esc(C.TT.at) + '): ' + num(C.TT.items.length) + ' item; DC = kolom WIP, TOTAL OD TO DC dan OH DC; toko = OH dan OD per toko dari tab TIGALAPAN untuk item yang sama.' +
      (ex.length ? ' ' + esc(ex.join(', ')) + ' tidak dihitung di OH ALL STORE sheet TOTAL STOCK, jadi ditampilkan redup dan tidak masuk total.' : '') +
      (C.recon.ok ? '' : ' <b>Catatan:</b> jumlah OH toko dari tab TIGALAPAN berbeda ' + num(C.recon.diff) + ' pcs dari OH ALL STORE di sheet TOTAL STOCK.') + '</span></div>';
  } else if (!C.PPMODE) html += '<div class="note" style="margin-top:10px;background:var(--warn-soft);color:var(--warn-ink)"><span>Sheet TOTAL STOCK belum terbaca, jadi angka WIP/OD/OH masih dari tab TIGALAPAN (semua item & toko). Jalankan menu <b>Tarik data Total Stock (file SOQ) sekarang</b>.</span></div>';
  if (!D && !S.xl && !TSD.lonj) html += '<div class="note" style="margin-top:10px;background:var(--warn-soft);color:var(--warn-ink)"><span>Penjualan 30 hari per item (DAD) belum tersedia, jadi semua item tampil Normal. Jalankan menu <b>Tarik data Total Stock (file SOQ) sekarang</b> sekali lagi.</span></div>';
  if (!C.items.length) html += '<div class="note" style="margin-top:10px"><span>Tidak ada item brand ' + esc(state.brand) + ' di file SOQ (isi file: ' + esc([...new Set(S.stock.rows.map(r => (DB.catBrand && DB.catBrand[r[1]]) || 'Belum dipetakan'))].join(', ')) + '). Pilih Semua brand untuk melihat semua.</span></div>';
  if (selLoc === -2) html += '<div class="note" style="margin-top:10px"><span>Toko terpilih tidak ada di file SOQ; yang tampil semua lokasi.</span></div>';

  
  const agg = C.locs.map(() => ({ oh: 0, od: 0, wip: 0, dad: 0, cnt: { cl3: 0, cl2: 0, cl1: 0, normal: 0, over: 0 }, sku: 0 }));
  C.items.forEach(it => it.L.forEach((l, i) => {
    const a = agg[i]; a.oh += l.oh; a.od += l.od; a.wip += l.wip; a.dad += l.dad;
    if (l.s && (l.oh || l.od || l.wip || l.dad > 0)) { a.sku++; a.cnt[l.s[tsBasisOf(i, C)]]++; }
  }));
  const idxs = C.locs.map((n, i) => i).filter(showLoc).sort((a, b) => (a === C.dcI ? -1 : b === C.dcI ? 1 : 0));
  const tot = { oh: 0, od: 0, wip: 0, dad: 0, cnt: { cl3: 0, cl2: 0, cl1: 0, normal: 0, over: 0 }, sku: 0 }, totS = JSON.parse(JSON.stringify(tot));
  idxs.forEach(i => { if (C.excl[i]) return; [tot].concat(i === C.dcI ? [] : [totS]).forEach(t => { t.oh += agg[i].oh; t.od += agg[i].od; t.wip += agg[i].wip; t.sku += agg[i].sku; Object.keys(t.cnt).forEach(k => { t.cnt[k] += agg[i].cnt[k]; }); }); });
   
  let ttGap = null;
  if (C.TT && selLoc == null) {
    const sumT = k => C.items.reduce((x, it) => x + (it.T ? it.T[k] : 0), 0);
    const rowSt = { oh: totS.oh, od: totS.od };
    totS.oh = sumT('ohSt'); totS.od = sumT('odSt'); totS.wip = 0;
    tot.oh = totS.oh + sumT('ohDc'); tot.od = totS.od + sumT('odDc'); tot.wip = sumT('wip');
    ttGap = { oh: Math.round(rowSt.oh - totS.oh), od: Math.round(rowSt.od - totS.od) };
  }
  const all = tot.oh + tot.od + tot.wip, dc = C.dcI >= 0 ? agg[C.dcI] : null;
  const crit = c => c.cl1 + c.cl2 + c.cl3;
  html += '<div class="grid g-kpi" style="margin-top:14px">';
  html += kpi('Total stok WIP + OD + OH', '', num(all) + ' pcs', ['WIP (produksi vendor) ' + num(tot.wip) + ' · ' + pct(all ? tot.wip / all : 0), 'On delivery ' + num(tot.od) + ' · ' + pct(all ? tot.od / all : 0), 'On hand ' + num(tot.oh) + ' · ' + pct(all ? tot.oh / all : 0)]);
  html += kpi('On hand (OH)', '', num(tot.oh) + ' pcs', ['DC ' + (dc && showLoc(C.dcI) ? num(dc.oh) : '—'), 'Toko ' + num(totS.oh) + ' · ' + num(idxs.filter(i => i !== C.dcI && !C.excl[i]).length) + ' lokasi']);
  html += kpi('On delivery (OD)', '', num(tot.od) + ' pcs', [(C.PPMODE ? 'Ke DC (sudah dikirim vendor, belum tiba) ' : 'Ke DC (intransit + shipping) ') + (dc && showLoc(C.dcI) ? num(dc.od) : '—'), 'Ke toko ' + num(totS.od), C.PPMODE && PP.totals && PP.totals.tiba ? 'Tiba di DC, belum put away ' + num(PP.totals.tiba) : '']);
  html += kpi('SKU kritis · ' + bLbl, '', num(crit(tot.cnt)), ['<span class="pill bad">Lvl 3 ' + num(tot.cnt.cl3) + '</span> <span class="pill pink">Lvl 2 ' + num(tot.cnt.cl2) + '</span> <span class="pill warn">Lvl 1 ' + num(tot.cnt.cl1) + '</span>', 'Toko ' + num(crit(totS.cnt)) + ' · DC ' + (dc && showLoc(C.dcI) ? num(crit(dc.cnt)) : '—'), pct(tot.sku ? crit(tot.cnt) / tot.sku : 0) + ' dari ' + num(tot.sku) + ' SKU × lokasi yang ada stok/penjualan'], crit(tot.cnt) ? 'warn' : '');
  html += '</div>';
  after.push(setupTsProd);
  html += card('Cari produk: posisi stok, terjual & lost sale', 'Ketik nama item (mis. HITAM 24S PDK L). Menampilkan WIP, on delivery, OH per lokasi, penjualan 30 hari dan lost sale', '',
    '<input id="ts-pq" type="search" autocomplete="off" placeholder="Cari produk…" value="' + esc(state.tsPQ || '') + '" aria-label="Cari produk" style="min-height:38px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:0 12px;width:min(520px,100%)"><div id="ts-presult" style="margin-top:12px">' + tsProdHtml() + '</div>');

  const seg = '<div class="seg" role="group" aria-label="Dasar status stok" style="margin:0 0 12px">' + [['oh', 'OH saja'], ['ohod', 'OH + OD'], ['all', 'WIP + OH + OD (DC)']].map(([id, l]) => '<button type="button" data-tsbasis="' + id + '" aria-pressed="' + (id === basis) + '">' + l + '</button>').join('') + '</div>';
  const maxT = Math.max(1, ...idxs.map(i => agg[i].oh + agg[i].od + agg[i].wip));
  const bar = a => { const t = a.oh + a.od + a.wip, w = v => (v / maxT * 100).toFixed(2) + '%'; return '<div class="stack" style="min-width:90px" title="WIP ' + num(a.wip) + ' · OD ' + num(a.od) + ' · OH ' + num(a.oh) + '">' + (a.wip ? '<i style="width:' + w(a.wip) + ';background:var(--series-3)"></i>' : '') + (a.od ? '<i style="width:' + w(a.od) + ';background:var(--series-2)"></i>' : '') + (a.oh ? '<i style="width:' + w(a.oh) + ';background:var(--series-1)"></i>' : '') + (t ? '' : '') + '</div>'; };
  const cntCells = c => TS_ST.map(([k]) => '<td class="r">' + (c[k] ? '<span class="pill ' + TS_PILL[k] + '">' + num(c[k]) + '</span>' : '<span class="muted">0</span>') + '</td>').join('');
  const dsi = (a, i) => { const b = tsBasisOf(i, C), s = b === 'oh' ? a.oh : b === 'ohod' ? a.oh + a.od : a.oh + a.od + a.wip; return a.dad > 0 ? nf0.format(s / a.dad) + ' hari' : '—'; };
  const lvTxt = i => { const L = C.LV[i]; return (L ? 'Lvl1 ≤' + nf0.format(L.l1) + ' · Lvl2 ≤' + nf0.format(L.l2) + ' · Lvl3 ≤' + nf0.format(L.l3) + ' hari' + (C.lvFallback[i] ? ' *' : '') : 'batas tidak ada') + ' · DAD ' + (C.ljLoc[i] ? 'Lonjakan (DAD OH)' : C.xlLoc[i] ? 'file SOQ' : 'Moka'); };
  const row = i => { const a = agg[i], n = C.locs[i]; return '<tr' + (C.excl[i] ? ' style="opacity:.6"' : '') + '><td class="name"><button type="button" class="link" data-tsloc="' + i + '">' + esc(tsLocName(n)) + '</button><div class="muted" style="font-size:11px;font-weight:400">' + (C.excl[i] ? 'tidak termasuk sheet TOTAL STOCK · ' : '') + lvTxt(i) + '</div></td><td class="r">' + (i === C.dcI ? num(a.wip) : '<span class="muted">—</span>') + '</td><td class="r">' + num(a.od) + '</td><td class="r">' + num(a.oh) + '</td><td class="r"><b>' + num(a.oh + a.od + a.wip) + '</b></td><td>' + bar(a) + '</td><td class="r">' + (a.dad ? nf1.format(a.dad) : '—') + '</td><td class="r">' + dsi(a, i) + '</td>' + cntCells(a.cnt) + '</tr>'; };
  const gapNote = ttGap && (ttGap.oh || ttGap.od) ? '<div class="kpi-s" style="margin-top:6px">Total toko mengikuti sheet TOTAL STOCK (OH ALL STORE, OD ALL STORE). Jumlah baris toko di atas dari tab TIGALAPAN berselisih OH ' + num(ttGap.oh) + ' · OD ' + num(ttGap.od) + ' pcs.</div>' : '';
  const totRow = (lbl, t) => '<tr style="font-weight:600"><td>' + lbl + '</td><td class="r">' + num(t.wip) + '</td><td class="r">' + num(t.od) + '</td><td class="r">' + num(t.oh) + '</td><td class="r">' + num(t.oh + t.od + t.wip) + '</td><td></td><td></td><td></td>' + cntCells(t.cnt) + '</tr>';
  const legend = '<div class="kpi-s" style="margin:8px 0 0"><span class="dot" style="background:var(--series-3)"></span> WIP &nbsp; <span class="dot" style="background:var(--series-2)"></span> OD &nbsp; <span class="dot" style="background:var(--series-1)"></span> OH' + (C.lvFallback.some((f, i) => f && showLoc(i)) ? ' · * belum ada di tab LEAD TIME, memakai batas MAMU MAKASSAR' : '') + '</div>' + gapNote + '<div>' + '</div>';
  html += card('WIP + OD + OH per lokasi', 'Jumlah SKU per status memakai dasar ' + bLbl + (basis === 'all' ? ' (WIP hanya di DC; toko memakai OH + OD)' : '') + '. DSI = stok ÷ DAD. Klik nama lokasi untuk melihat itemnya di daftar bawah', '',
    seg + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lokasi</th><th class="r">WIP</th><th class="r">OD</th><th class="r">OH</th><th class="r">Total</th><th>Komposisi</th><th class="r">DAD/hari</th><th class="r">DSI</th>' + TS_ST.map(([, l]) => '<th class="r">' + l + '</th>').join('') + '</tr></thead><tbody>' +
    idxs.map(row).join('') + (idxs.length > 1 ? totRow('Total toko', totS) + totRow('Total semua', tot) : '') + '</tbody></table></div>' + legend);

  
  const lvSel = state.tsLvl || 'crit', locSel = state.tsLoc == null ? 'all' : String(state.tsLoc);
  const segL = '<div class="seg" role="group" aria-label="Status" style="margin:0 8px 10px 0">' + [['crit', 'Semua kritis'], ['cl3', 'Lvl 3'], ['cl2', 'Lvl 2'], ['cl1', 'Lvl 1'], ['over', 'Over stock']].map(([id, l]) => '<button type="button" data-tslvl="' + id + '" aria-pressed="' + (id === lvSel) + '">' + l + '</button>').join('') + '</div>';
  const selHtml = '<select id="ts-loc" aria-label="Lokasi" style="margin:0 8px 10px 0;min-height:36px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:0 8px"><option value="all">Semua lokasi</option>' + idxs.map(i => '<option value="' + i + '"' + (String(i) === locSel ? ' selected' : '') + '>' + esc(tsLocName(C.locs[i])) + '</option>').join('') + '</select>';
  const q = '<input id="ts-q" type="search" autocomplete="off" placeholder="Cari item, mis. HITAM 24S PDK L" value="' + esc(state.tsQ || '') + '" aria-label="Cari item" style="min-height:36px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:0 10px;min-width:260px;margin-bottom:10px">';
  after.push(setupTsList);
  html += card('Daftar stok kritis per item', 'Urut dari level paling kritis, lalu DAD terbesar. Kurang ke normal = pcs agar stok melewati batas Lvl 1. Untuk toko, kolom Stok DC menunjukkan OH di DC yang bisa dikirim', '',
    '<div style="display:flex;flex-wrap:wrap;align-items:center">' + segL + selHtml + q + '</div><div id="ts-list">' + tsListHtml() + '</div>');
  return html;
}
function tsListHtml(){
  const C = TS_CACHE; if (!C) return '';
  const lv = state.tsLvl || 'crit', loc = state.tsLoc == null ? null : +state.tsLoc, q = String(state.tsQ || '').trim().toUpperCase();
  const selLoc = state.store === 'all' ? null : C.locId.indexOf(state.store);
  const allowed = i => (loc != null ? i === loc : (selLoc == null || selLoc < 0 || i === selLoc || i === C.dcI));
  const rank = { cl3: 0, cl2: 1, cl1: 2, over: 3, normal: 4 };
  const rows = [];
  C.items.forEach(it => {
    if (q && it.item.indexOf(q) < 0 && it.kat.indexOf(q) < 0) return;
    it.L.forEach((l, i) => {
      if (!l.s || !allowed(i)) return;
      const b = tsBasisOf(i, C), s = l.s[b];
      if (lv === 'crit' ? !(s === 'cl1' || s === 'cl2' || s === 'cl3') : s !== lv) return;
      const x = tsStock(l, b), L = C.LV[i];
      rows.push({ it, i, l, s, x, need: s === 'over' ? -Math.floor(x - l.mip) : Math.max(0, Math.floor(l.dad * L.l1 - x) + 1) });
    });
  });
  rows.sort((a, b) => rank[a.s] - rank[b.s] || b.l.dad - a.l.dad || a.it.item.localeCompare(b.it.item));
  const N = 300, lbl = Object.fromEntries(TS_ST);
  if (!rows.length) return '<div class="empty">Tidak ada item untuk pilihan ini.</div>';
  const body = rows.slice(0, N).map(r => {
    const dcO = C.dcI >= 0 ? r.it.L[C.dcI].oh : 0;
    return '<tr><td class="name">' + esc(r.it.item) + '<div class="muted" style="font-size:11px;font-weight:400">' + esc(r.it.kat) + ' · ' + esc(r.it.brand) + (r.l.cls ? ' · kelas ' + esc(r.l.cls) : '') + '</div></td><td>' + esc(tsLocName(C.locs[r.i])) + '</td><td class="r">' + num(r.l.oh) + '</td><td class="r">' + num(r.l.od) + '</td><td class="r">' + (r.i === C.dcI ? num(r.l.wip) : '<span class="muted">—</span>') + '</td><td class="r"><b>' + num(r.x) + '</b></td><td class="r">' + nf1.format(r.l.dad) + '<div class="muted" style="font-size:11px">' + (r.l.src === 'lonj' ? 'DAD OH' : r.l.src === 'xl' ? 'file SOQ' : 'Moka') + '</div>' + '</td><td class="r">' + (r.l.dad > 0 ? nf1.format(r.x / r.l.dad) + ' hari' : '—') + '</td><td><span class="pill ' + TS_PILL[r.s] + '">' + lbl[r.s] + '</span></td><td class="r">' + (r.s === 'over' ? '<span class="muted">lebih ' + num(-r.need) + '</span>' : r.need > 0 ? num(r.need) : '<span class="muted">—</span>') + '</td><td class="r">' + (r.i === C.dcI ? '<span class="muted">—</span>' : num(dcO)) + '</td></tr>';
  }).join('');
  return '<div class="kpi-s" style="margin-bottom:6px">' + num(rows.length) + ' baris' + (rows.length > N ? ', tampil ' + N + ' teratas (persempit dengan lokasi atau pencarian)' : '') + '</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Lokasi</th><th class="r">OH</th><th class="r">OD</th><th class="r">WIP</th><th class="r">Stok dasar</th><th class="r">DAD/hari</th><th class="r">Cukup</th><th>Status</th><th class="r">Kurang ke normal</th><th class="r">Stok DC</th></tr></thead><tbody>' + body + '</tbody></table></div>';
}

 
function tsLostOf(item){
  const L = LOSTD.data; if (!L) return null;
  if (!L._pi) { L._pi = {}; L.prods.forEach((n, i) => { L._pi[String(n).toUpperCase().replace(/\s+/g, ' ').trim()] = i; }); }
  const pi = L._pi[item]; if (pi == null) return { d30: { n: 0, pcs: 0, rp: 0 }, ytd: { n: 0, pcs: 0, rp: 0 }, st: {} };
  const f30 = addDays(ASOF, -29), fy = ASOF.slice(0, 4) + '-01-01', o = { d30: { n: 0, pcs: 0, rp: 0 }, ytd: { n: 0, pcs: 0, rp: 0 }, st: {} };
  L.rows.forEach(r => {
    if (r[5] !== pi || r[1] >= 2 || r[0] > ASOF) return;
    if (r[0] >= fy) { o.ytd.n++; o.ytd.pcs += r[6]; o.ytd.rp += r[7]; }
    if (r[0] >= f30) { o.d30.n++; o.d30.pcs += r[6]; o.d30.rp += r[7]; const sid = L.stores[r[2]][0]; const x = o.st[sid] || (o.st[sid] = { pcs: 0, rp: 0 }); x.pcs += r[6]; x.rp += r[7]; }
  });
  return o;
}
function tsProdHtml(){
  const C = TS_CACHE, q = String(state.tsPQ || '').trim().toUpperCase();
  if (!C) return '';
  if (q.length < 2) return '<div class="kpi-s">Ketik minimal 2 huruf.</div>';
  const words = q.split(/\s+/);
  const hits = C.items.filter(it => words.every(w => (it.item + ' ' + it.kat).indexOf(w) >= 0))
    .sort((a, b) => (b.item === q) - (a.item === q) || (b.item.indexOf(q) === 0) - (a.item.indexOf(q) === 0) || a.item.localeCompare(b.item));
  if (!hits.length) return '<div class="empty">Tidak ada produk yang cocok di data stok.</div>';
  const D = TSD.dad, days = D ? D.days || 30 : 30, PP = TSD.ppic;
  const dIdx = D ? C.locId.map(id => (id ? D.outlets.indexOf(id) : -1)) : [];
  const soldOf = it => { const s = D && D.names[it.item] ? D.names[it.item] : []; const per = {}; let t = 0; s.forEach(([oi, q2]) => { per[oi] = q2; t += q2; }); return { per, t }; };
  const lostWait = !LOSTD.data ? (LOSTD.err ? 'lost sale tidak tersedia' : 'memuat lost sale…') : '';
  const ST = { cl3: ['bad', 'Critical 3'], cl2: ['pink', 'Critical 2'], cl1: ['warn', 'Critical 1'], normal: ['good', 'Normal'], over: ['info', 'Over'] };
  const block = it => {
    const s = soldOf(it), lo = tsLostOf(it.item), dc = C.dcI >= 0 ? it.L[C.dcI] : null;
    const ohSt = it.L.reduce((a, l, i) => a + (i === C.dcI || C.excl[i] ? 0 : l.oh), 0), odSt = it.L.reduce((a, l, i) => a + (i === C.dcI || C.excl[i] ? 0 : l.od), 0);
    const wip = dc ? dc.wip : 0, odDc = dc ? dc.od : 0, ohDc = dc ? dc.oh : 0, total = wip + odDc + ohDc + ohSt + odSt;
    const pp = PP && PP.items && PP.items[it.item], tiba = pp ? pp[3] : 0;
    const head = '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;margin-bottom:8px"><b style="font-size:15px">' + esc(it.item) + '</b><span class="muted">' + esc(it.kat) + ' · ' + esc(it.brand) + '</span></div>';
    const kp = [['Total WIP + OD + OH', num(total)], ['WIP (produksi)', num(wip)], ['OD ke DC', num(odDc) + (tiba ? '<span class="sub-v">+' + num(tiba) + ' tiba, belum put away</span>' : '')], ['OH DC', num(ohDc)], ['OH toko', num(ohSt) + (odSt ? '<span class="sub-v">+' + num(odSt) + ' OD ke toko</span>' : '')],
      ['Terjual ' + days + ' hari', D ? num(s.t) + '<span class="sub-v">' + nf1.format(s.t / days) + ' pcs/hari</span>' : '—'],
      ['Lost sale 30 hari', lo ? num(lo.d30.pcs) + ' pcs<span class="sub-v">' + rpS(lo.d30.rp) + ' · ' + num(lo.d30.n) + ' permintaan</span>' : '<span class="muted">' + lostWait + '</span>'],
      ['Lost sale ' + ASOF.slice(0, 4), lo ? num(lo.ytd.pcs) + ' pcs<span class="sub-v">' + rpS(lo.ytd.rp) + '</span>' : '—']];
    const kpH = '<div class="ts-pk">' + kp.map(([l, v]) => '<div><span class="kpi-s">' + l + '</span><b>' + v + '</b></div>').join('') + '</div>';
    const rowsL = C.locs.map((n, i) => {
      const l = it.L[i], sold = dIdx[i] >= 0 ? s.per[dIdx[i]] || 0 : 0, ls = lo && C.locId[i] ? lo.st[C.locId[i]] : null;
      if (!l.oh && !l.od && !l.wip && !sold && !ls) return '';
      const b = tsBasisOf(i, C), stt = l.s ? l.s[b] : '';
      return '<tr' + (C.excl[i] ? ' style="opacity:.6"' : '') + '><td class="name">' + esc(tsLocName(n)) + '</td><td class="r">' + (i === C.dcI ? num(l.wip) : '<span class="muted">—</span>') + '</td><td class="r">' + num(l.od) + '</td><td class="r"><b>' + num(l.oh) + '</b></td><td class="r">' + (D ? num(sold) : '—') + '</td><td class="r">' + (ls ? num(ls.pcs) + '<span class="sub-v">' + rpS(ls.rp) + '</span>' : '<span class="muted">0</span>') + '</td><td>' + (stt ? '<span class="pill ' + ST[stt][0] + '">' + ST[stt][1] + '</span>' : '') + '</td></tr>';
    }).join('');
  const det = pp && pp[4] && pp[4].length ? '<details style="margin-top:8px"><summary class="kpi-s" style="cursor:pointer">Rincian WIP / on delivery dari TRACKING VENDOR (' + pp[4].length + ' baris)</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Jenis</th><th>No. MRP</th><th>Vendor</th><th class="r">Qty</th><th>Tgl kirim / estimasi kirim</th><th>Estimasi tiba / status</th><th>Resi · koli</th></tr></thead><tbody>' +
      pp[4].map(d => '<tr><td>' + (d[0] === 'OD' ? '<span class="pill info">On delivery</span>' : '<span class="pill warn">WIP</span>') + '</td><td>' + esc(d[1]) + '</td><td>' + esc(d[2]) + '</td><td class="r">' + num(d[3]) + '</td><td>' + esc(d[4] || '—') + '</td><td>' + esc(d[5] || '—') + '</td><td>' + esc([d[6], d[7]].filter(Boolean).join(' · ') || '—') + '</td></tr>').join('') + '</tbody></table></div></details>' : '';
    return '<div class="ts-prod">' + head + kpH + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lokasi</th><th class="r">WIP</th><th class="r">OD</th><th class="r">OH</th><th class="r">Terjual ' + days + ' hr</th><th class="r">Lost sale 30 hr</th><th>Status (' + ({ oh: 'OH', ohod: 'OH + OD', all: 'WIP + OH + OD' }[state.tsBasis || 'ohod']) + ')</th></tr></thead><tbody>' + (rowsL || '<tr><td colspan="7" class="empty">Tidak ada stok, penjualan atau lost sale.</td></tr>') + '</tbody></table></div>' + det + '</div>';
  };
  const exact = hits.filter(it => it.item === q);
  if (exact.length) return (hits.length > exact.length ? '<div class="kpi-s" style="margin-bottom:8px">Nama persis cocok. ' + num(hits.length - exact.length) + ' produk lain juga memuat kata ini; hapus sebagian kata untuk melihatnya.</div>' : '') + exact.map(block).join('');
  return '<div class="kpi-s" style="margin-bottom:8px">' + num(hits.length) + ' produk cocok' + (hits.length > 6 ? ', tampil 6 pertama (perjelas kata kunci)' : '') + '</div>' + hits.slice(0, 6).map(block).join('');
}
function setupTsProd(){
  const q = document.getElementById('ts-pq'), box = document.getElementById('ts-presult');
  if (!q || !box) return;
  let tmr = null;
  q.addEventListener('input', () => { state.tsPQ = q.value; clearTimeout(tmr); tmr = setTimeout(() => { box.innerHTML = tsProdHtml(); }, 250); });
  if (state.tsPQFocus) { state.tsPQFocus = false; q.focus(); q.scrollIntoView({ block: 'center' }); }
}
function setupTsList(){
  const q = document.getElementById('ts-q'), sel = document.getElementById('ts-loc'), box = document.getElementById('ts-list');
  if (!q || !box) return;
  let tmr = null;
  q.addEventListener('input', () => { state.tsQ = q.value; clearTimeout(tmr); tmr = setTimeout(() => { box.innerHTML = tsListHtml(); }, 200); });
  sel.addEventListener('change', () => { state.tsLoc = sel.value === 'all' ? null : +sel.value; box.innerHTML = tsListHtml(); });
}
const tsLjLabel = () => { const L = TSD.lonj && TSD.lonj.locs; const k = L && Object.keys(L)[0]; return k ? L[k].label + ', kolom ' + L[k].col : ''; };
const SOQ_TAB_LABEL = 'TIGALAPAN, LEAD TIME dan PACKAGING';



function current(){ const h = location.hash.replace('#', ''); return PAGES.find(p => p.id === h) || PAGES[0]; }
function buildNav(){
  const groups = [...new Set(PAGES.map(p => p.group))];
  document.getElementById('nav').innerHTML = groups.map(g => '<div class="nav-group"><div class="nav-label">' + g + '</div>' + PAGES.filter(p => p.group === g).map(p => '<a href="#' + p.id + '" data-page="' + p.id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p.icon + '"/></svg><span>' + p.title + '</span>' + (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') + '</a>').join('') + '</div>').join('');
}
function buildFilters(){
  const bs = document.getElementById('f-brand');
  const list = activeBrands();
  bs.innerHTML = '<option value="all">Semua brand</option>' + list.map(b => '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>').join('');
  if (state.brand !== 'all' && !list.some(b => b.id === state.brand)) state.brand = 'all';
  bs.value = state.brand;
  fillStores();
}
function fillStores(){
  const ss = document.getElementById('f-store');
  const list = storesForBrand(state.brand);
  if (state.store !== 'all' && !list.some(s => s.id === state.store)) state.store = 'all';
  ss.innerHTML = '<option value="all">Semua toko (' + list.length + ')</option>' + list.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('');
  ss.value = state.store;
}
function saveState(){ try { sessionStorage.setItem('tg-dir-filter', JSON.stringify({ period: state.period, brand: state.brand, store: state.store, from: state.from, to: state.to, preset: state.preset || '', incToday: !!state.incToday })); } catch (e) {} }

function topRight(){
  const bad = DB.sync.filter(s => s.status !== 'berhasil').length;
  const live = CONFIG.mode === 'moka' ? 'Otomatis tiap 5 menit' + (LIVE.last ? ' · dicek ' + LIVE.last : '') : 'Sinkron 06.00 · 12.00 · 18.00';
  document.getElementById('top-right').innerHTML = (CONFIG.mode === 'moka' ? '<span class="chip"><span class="dot" style="background:var(--good)"></span>Data Moka</span>' : '<span class="chip"><span class="dot" style="background:var(--warn)"></span>Mode demo</span>') + '<a class="chip" href="#sinkronisasi" style="text-decoration:none" title="Penjualan hari ini diperbarui tiap 5 menit; penjualan kemarin & stok mulai 00.01 WITA"><span class="dot" style="background:' + (bad ? 'var(--bad)' : 'var(--good)') + '"></span>' + live + (bad ? ' · ' + bad + ' gagal' : '') + '</a>';
}
function render(){
  const pg = current();
  document.querySelectorAll('#nav a').forEach(a => a.setAttribute('aria-current', a.dataset.page === pg.id ? 'page' : 'false'));
  document.getElementById('page-title').textContent = pg.title;
  const scope = (state.brand === 'all' ? 'Semua brand' : 'Brand ' + state.brand) + ' · ' + (state.store === 'all' ? 'semua toko' : storeName(state.store));
  syncEnd();
  const isLive = CONFIG.mode === 'moka' && LIVE_PAGES.includes(pg.id), L = isLive ? liveDate() : '';
  document.getElementById('page-sub').textContent = (L ? 'Real-time · ' + HARI[dow(L)] + ', ' + fmtDate(L) + ' s.d. ' + TODAYD.time + ' WITA · ' : isLive && !TODAYD.gagal ? 'Real-time · memuat penjualan terbaru dari Moka… · ' : 'Data s.d. ' + fmtDateShort(ASOF) + ' · ') + scope;
  if (CONFIG.mode === 'moka') staleBar();
  if (CONFIG.mode === 'moka' && isLive) ensureToday();   
  document.querySelectorAll('#f-period button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === state.period)));
  const usesPeriod = ['ringkas-scm', 'ringkas-commercial', 'penjualan', 'sales-type', 'toko', 'produk', 'brand-toko', 'brand'].concat(CONFIG.mode === 'moka' ? ['lost-sales'] : []).includes(pg.id);
  document.getElementById('f-period').style.display = usesPeriod ? '' : 'none';
  document.getElementById('f-preset-w').style.display = usesPeriod ? '' : 'none';
  { const pr = presetRange(state.preset), ok = pr && ((state.period === 'custom' && pr.from === state.from && pr.to === state.to) || (state.preset === 'yesterday' && state.period === 'kemarin'));
    document.getElementById('f-preset').value = ok ? state.preset : ''; }
  const rg = document.getElementById('f-range'), cr = customRange();
  rg.hidden = !(usesPeriod && state.period === 'custom');
  ['f-from', 'f-to'].forEach(id => { const el = document.getElementById(id); el.min = dataOldest(); el.max = availEnd(); });
  document.getElementById('f-from').value = cr.from; document.getElementById('f-to').value = cr.to;
  const fm = document.getElementById('f-month'); fm.min = dataOldest().slice(0, 7); fm.max = availEnd().slice(0, 7);
  fm.value = cr.from.slice(0, 7) === cr.to.slice(0, 7) && cr.from.slice(8) === '01' && (cr.to === monthEnd(cr.to) || cr.to === availEnd()) ? cr.from.slice(0, 7) : '';
  document.getElementById('f-range-n').textContent = rangeDays(cr) + ' hari';
  if (usesPeriod && state.period === 'custom' && pg.id !== 'lost-sales' && pg.id.indexOf('ringkas-') < 0) ensureRange();
  document.getElementById('filters').style.display = ['sinkronisasi', 'pengaturan', 'kas-piutang', 'proposal'].concat(CONFIG.mode === 'moka' ? [] : ['stok', 'pelanggan', 'lost-sales']).includes(pg.id) ? 'none' : '';
  topRight();
  after.length = 0;
  const content = document.getElementById('content');
  const waitToday = usesPeriod && CONFIG.mode === 'moka' && state.period === 'custom' && state.incToday && !TODAYD.merged;
  if (waitToday && !TODAYD.err) ensureToday();
  content.innerHTML = waitToday ? card(esc(PRESET_LBL[state.preset] || 'Rentang'), '', '', '<div class="empty">' + (TODAYD.err ? esc(TODAYD.err) + ' <button type="button" class="link" data-todayretry="1">Coba lagi</button>' : 'Memuat penjualan hari ini dari Moka… (±10–20 detik)') + '</div>') : pg.render();
  tidyNotes(content);
  after.forEach(fn => fn());
  wire(content);
  if (render.d !== DB || render.n !== LOSTD.data || render.p !== PSD.cache['30d'] || render.t !== TSD.soq || render.h !== TODAYD.at) { render.d = DB; render.n = LOSTD.data; render.p = PSD.cache['30d']; render.t = TSD.soq; render.h = TODAYD.at; lapor(); }
}


function tidyNotes(root){
  root.querySelectorAll('.note').forEach(n => {
    if (n.style.background) return;
    const bar = document.createElement('div'); bar.className = 'note-bar';
    if (n.style.marginTop) bar.style.marginTop = n.style.marginTop;
    n.querySelectorAll('button').forEach(b => {
      const isReload = /^\s*(Muat ulang|Memuat)/.test(b.textContent) || b.dataset.lostreload || b.dataset.tsreload || b.dataset.psreload;
      b.className = 'btn-sm' + (isReload ? ' reload' : '');
      if (isReload && /^\s*Muat ulang\s*$/.test(b.textContent)) b.textContent = 'Muat ulang data';
      bar.appendChild(b);
    });
    const sp = n.querySelector('span') || n;
    const html = sp.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '').trim();
    if (html.replace(/<[^>]*>/g, '').trim()) {
      const d = document.createElement('details'); d.className = 'info-d';
      d.innerHTML = '<summary>Keterangan</summary><div>' + html + '</div>';
      bar.appendChild(d);
    }
    if (bar.children.length) n.replaceWith(bar); else n.remove();
  });
}
function wire(root){
  root.querySelectorAll('[data-store]').forEach(b => b.addEventListener('click', () => { const s = storeOf(b.dataset.store); state.store = s.id; if (state.brand !== 'all' && !s.mix[state.brand]) state.brand = 'all'; buildFilters(); saveState(); location.hash = 'ringkasan'; render(); }));
  root.querySelectorAll('[data-lostbasis]').forEach(b => b.addEventListener('click', () => { state.lostBasis = b.dataset.lostbasis; render(); }));
  root.querySelectorAll('[data-losttbl]').forEach(b => b.addEventListener('click', () => { const k = 'lostTbl_' + b.dataset.losttbl; state[k] = state[k] === false; render(); }));
  root.querySelectorAll('[data-plandays]').forEach(b => b.addEventListener('click', () => { state.planDays = +b.dataset.plandays; render(); }));
  root.querySelectorAll('[data-tsbasis]').forEach(b => b.addEventListener('click', () => { state.tsBasis = b.dataset.tsbasis; render(); }));
  root.querySelectorAll('[data-tslvl]').forEach(b => b.addEventListener('click', () => { state.tsLvl = b.dataset.tslvl; render(); }));
  root.querySelectorAll('[data-tsloc]').forEach(b => b.addEventListener('click', () => { state.tsLoc = +b.dataset.tsloc; render(); const el = document.getElementById('ts-list'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  root.querySelectorAll('[data-tsreload]').forEach(b => b.addEventListener('click', () => { TSD.loaded = false; TSD.soq = null; loadTS(); render(); }));
  root.querySelectorAll('[data-catdrill]').forEach(b => { const go = () => { const c = b.dataset.catdrill; state.catDrill = c && state.catDrill !== c ? c : ''; render(); const el = document.querySelector('[data-catdrill=""]'); if (state.catDrill && el) el.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; b.addEventListener('click', go); b.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } }); });
  root.querySelectorAll('[data-track]').forEach(b => b.addEventListener('click', () => { state.tsPQ = b.dataset.track; state.tsPQFocus = true; location.hash = 'total-stock'; }));
  root.querySelectorAll('[data-rangeretry]').forEach(b => b.addEventListener('click', () => { RANGE.err = ''; render(); }));
  root.querySelectorAll('[data-todayretry]').forEach(b => b.addEventListener('click', () => { TODAYD.err = ''; ensureToday(); render(); }));
  root.querySelectorAll('[data-lostreload]').forEach(b => b.addEventListener('click', () => { loadLost(true); b.textContent = 'Memuat…'; }));
  root.querySelectorAll('[data-memper]').forEach(b => b.addEventListener('click', () => { state.memPer = b.dataset.memper; render(); }));
  root.querySelectorAll('[data-h2h]').forEach(b => b.addEventListener('click', () => { state.h2h = b.dataset.h2h; render(); }));
  root.querySelectorAll('[data-store-stay]').forEach(b => b.addEventListener('click', () => { const s = storeOf(b.dataset.storeStay); state.store = s.id; if (state.brand !== 'all' && !s.mix[state.brand]) state.brand = 'all'; buildFilters(); saveState(); render(); window.scrollTo(0, 0); }));
  root.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.sort; if (state.sortKey === k) state.sortDir *= -1; else { state.sortKey = k; state.sortDir = (k === 'id' || k === 'brand') ? 1 : -1; } render(); }));
  const form = root.querySelector('#th-form');
  if (form) {
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const g = +root.querySelector('#th-green').value, y = +root.querySelector('#th-yellow').value, msg = root.querySelector('#th-msg');
      if (!(g > 0) || !(y > 0) || y >= g) { msg.textContent = 'Batas kuning harus lebih kecil dari batas hijau.'; return; }
      CONFIG.thresholds = { green: g, yellow: y };
      try { localStorage.setItem('tg-dir-batas', JSON.stringify(CONFIG.thresholds)); } catch (e) {}
      render(); const m2 = document.getElementById('th-msg'); if (m2) m2.textContent = 'Tersimpan. Status di semua halaman sudah diperbarui.';
    });
    root.querySelector('#th-reset').addEventListener('click', () => { CONFIG.thresholds = { green: 100, yellow: 90 }; try { localStorage.removeItem('tg-dir-batas'); } catch (e) {} render(); });
  }
}

document.getElementById('f-period').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; state.period = b.dataset.v; state.preset = ''; state.incToday = false; saveState(); render(); });
function setRange(from, to){
  if (!from || !to) return;
  if (from > to) [from, to] = [to, from];
  state.from = from; state.to = to; state.period = 'custom'; state.preset = ''; state.incToday = false; saveState(); render();
}
document.getElementById('f-preset').addEventListener('change', ev => {
  const p = ev.target.value, r = presetRange(p); if (!r) return;
  state.preset = p; state.from = r.from; state.to = r.to; state.incToday = !!(r.inc && CONFIG.mode === 'moka');
  state.period = p === 'yesterday' ? 'kemarin' : 'custom';
  saveState(); render();
});
document.getElementById('f-from').addEventListener('change', ev => setRange(ev.target.value, document.getElementById('f-to').value));
document.getElementById('f-to').addEventListener('change', ev => setRange(document.getElementById('f-from').value, ev.target.value));
document.getElementById('f-month').addEventListener('change', ev => { const m = ev.target.value; if (!m) return; const e = monthEnd(m + '-01'); setRange(m + '-01', e > availEnd() ? availEnd() : e); });
document.getElementById('f-brand').addEventListener('change', ev => { state.brand = ev.target.value; fillStores(); saveState(); render(); });
document.getElementById('f-store').addEventListener('change', ev => { state.store = ev.target.value; saveState(); render(); });
document.getElementById('f-reset').addEventListener('click', () => { state.brand = 'all'; state.store = 'all'; state.period = 'mtd'; buildFilters(); saveState(); render(); });
window.addEventListener('hashchange', () => { render(); document.getElementById('content').focus({ preventScroll: true }); window.scrollTo(0, 0); });
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(render, 180); });

 

/* ===================== RINGKASAN SCM DAN COMMERCIAL =====================
   Memakai fungsi hitung yang sama dengan menu Performa Stok, Total Stock, Lost Sales, dan Toko, jadi angkanya selalu sama. */
function gPerf(){ const E = PSD.cache['30d']; if (!E) { if (!PSD.loading && !PSD.err['30d']) { const o = state.psPer; state.psPer = '30d'; loadPS(); state.psPer = o; } return null; } return E.prep || (E.prep = psPrep(E.data)); }
function gStok(f){
  const P = gPerf(); if (!P) return null;
  const okB = x => f.brand === 'all' || x.it.b === f.brand, okS = x => x.o.toko && (f.store === 'all' || x.o.id === String(f.store)), R = P.rows.filter(x => okB(x) && okS(x)), T = psAgg(R, P.days), D = psAgg(P.rows.filter(x => okB(x) && !x.o.toko), P.days);
  const inS = R.filter(x => x.it.inv), over = inS.filter(x => x.e > 0 && x.cov != null && x.cov > PS_COV.over), minQ = Math.max(3, Math.round(5 * P.days / 30)), under = inS.filter(x => !x.it.def && x.q >= minQ && x.cov != null && x.cov < PS_COV.under);
  return { P, R, T, D, over, under, lambat: over.reduce((a, x) => a + x.v, 0), mati: over.filter(x => !(x.q > 0)).reduce((a, x) => a + x.v, 0), dcAda: under.filter(x => x.it.dc >= Math.max(1, Math.ceil(x.rate * PS_COV.target - x.e))).length };
}
function gLost(R, C, f){ const L = LOSTD.data; if (!L) { if (!LOSTD.loading && !LOSTD.err) loadLost(); return null; } return lostCompute(L, { from: R.from, to: R.to, cFrom: C.from, cTo: C.to, store: f.store, brand: f.brand, planFrom: addDays(L.max, -29), stock: LOSTD.stock, asOf: ASOF }); }
function gTotal(){ if (!TSD.soq && !(TSD.ppic && TSD.mstock)) { if (!TSD.loaded && !TSD.loading) loadTS(); return null; } return tsCompute(); }
const KRITIS = { cl1: 1, cl2: 1, cl3: 1 };
function gKritis(C, i){ const c = { cl3: 0, cl2: 0, cl1: 0, normal: 0, over: 0 }; C.items.forEach(it => { const l = it.L[i]; if (l.s && (l.oh || l.od || l.wip || l.dad > 0)) c[l.s.ohod]++; }); c.kritis = c.cl1 + c.cl2 + c.cl3; return c; }
const muatTxt = '<div class="empty">Memuat data…</div>', gErr = e => '<div class="empty">' + esc(e) + '</div>';
function pageRingkasScm(){
  const f = filt(), R = periodRange(state.period), C = compareRange(state.period), X = gLost(R, C, f), S = gStok(f), T = gTotal(), PP = TSD.ppic, sales = sumSales(R, f), salesC = sumSales(C, f);
  const scope = (f.store === 'all' ? 'semua toko' : esc(storeName(f.store))) + (f.brand === 'all' ? '' : ' · brand ' + esc(f.brand)), lvl = p => (p == null ? 'neutral' : p >= CONFIG.lostRatio.bad ? 'bad' : p >= CONFIG.lostRatio.warn ? 'warn' : 'good'), balik = g => dlt(g).replace('d-up', 'd-x').replace('d-down', 'd-up').replace('d-x', 'd-down');
  const L = X ? X.cur : null, ras = L && sales.net > 0 ? L.stok.rp / sales.net : null, rasC = X && salesC.net > 0 ? X.cmp.stok.rp / salesC.net : null, dcI = T ? T.dcI : -1, dc = T && dcI >= 0 ? gKritis(T, dcI) : null, tt = PP && PP.totals || null;
  let h = '<div class="sec-h"><h2>Ketersediaan barang · ' + esc(periodLabel(state.period)) + '</h2><div class="kpi-s" style="display:block;margin:-4px 0 10px">' + fmtDate(R.from) + (R.from !== R.to ? ' – ' + fmtDate(R.to) : '') + ' · ' + scope + '</div></div><div class="grid g-kpi">';
  h += kpi('Lost sales karena stok', '', L ? rpS(L.stok.rp) : '—', L ? ['<span class="pill ' + lvl(ras) + '">Rasio ' + pct(ras) + '</span> dari penjualan bersih ' + rpS(sales.net), num(L.stok.pcs) + ' pcs · ' + num(L.stok.n) + ' permintaan', balik(growth(L.stok.rp, X.cmp.stok.rp)) + ' ' + compareLabel(state.period)] : [LOSTD.err ? esc(LOSTD.err) : 'Memuat data…']);
  h += kpi('Tingkat pemenuhan', '', L ? pct(sales.pcs + L.stok.pcs ? sales.pcs / (sales.pcs + L.stok.pcs) : null) : '—', ['Pcs terjual ÷ (terjual + lost karena stok)', L ? num(sales.pcs) + ' pcs terjual' : '', rasC != null ? 'Rasio lost periode pembanding ' + pct(rasC) : '']);
  h += kpi('Stok toko cukup untuk', '', S ? (S.T.dsi == null ? '—' : num(S.T.dsi) + ' hari') : '—', S ? ['<span class="pill ' + psLvl(S.T) + '">' + psStatus(S.T) + '</span> batas produktif 75 hari', 'Nilai stok ' + rpS(S.T.v) + ' · ' + num(S.T.pcs) + ' pcs', 'Di DC ' + rpS(S.D.v)] : [PSD.err['30d'] ? esc(PSD.err['30d']) : 'Memuat data…']);
  h += kpi('SKU kritis di DC', '', dc ? num(dc.kritis) : '—', dc ? ['Stok + on delivery di bawah batas LEAD TIME', '<span class="pill bad">Level 3: ' + num(dc.cl3) + '</span> <span class="pill warn">Level 2: ' + num(dc.cl2) + '</span> <span class="pill neutral">Level 1: ' + num(dc.cl1) + '</span>', 'Overstock ' + num(dc.over) + ' SKU'] : [TSD.err ? esc(TSD.err) : 'Memuat data…']);
  h += kpi('SKU laku tapi stok toko tipis', '', S ? num(S.under.length) : '—', S ? ['Stok kurang dari ' + PS_COV.under + ' hari penjualan', num(S.dcAda) + ' SKU bisa langsung dikirim dari DC'] : []);
  h += kpi('Stok lambat', '', S ? rpS(S.lambat) : '—', S ? [pct(S.T.v ? S.lambat / S.T.v : null) + ' dari nilai stok toko, cukup lebih dari ' + PS_COV.over + ' hari', 'Tidak terjual sama sekali 30 hari: ' + rpS(S.mati)] : []);
  h += kpi('Dalam produksi (WIP)', '', tt ? num(tt.wip) + ' pcs' : '—', tt ? ['On delivery ' + num(tt.od) + ' pcs', 'Intransit, tiba di DC belum put away ' + num(tt.tiba) + ' pcs', 'Data ' + esc(PP.dataUpdate || PP.fileUpdated || '')] : [TSD.err ? esc(TSD.err) : 'Memuat data…']);
  h += kpi('Dipenuhi lewat toko lain', '', L ? num(L.keep.pcs) + ' pcs' : '—', L ? [num(L.keep.n) + ' permintaan', 'Stok ada di jaringan, tetapi bukan di toko yang diminta'] : []);
  h += '</div>';
  if (X) {
    const ms = [...X.months.keys()].sort(), byM = groupSales({ from: ms[0] + '-01', to: ASOF_END }, f, x => x.d.slice(0, 7));
    h += card('Lost sales karena stok per bulan', 'Batang: nilai lost sales. Garis: persen terhadap penjualan bersih. ' + scope, '', '<div class="legend"><span><i class="box" style="background:var(--series-1);opacity:.55"></i>Lost sales (sumbu kiri)</span><span><i style="background:var(--ink)"></i>Persen dari penjualan (sumbu kanan)</span></div><div class="chart" id="ch-scm"></div>');
    after.push(() => { const e = document.getElementById('ch-scm'); if (!e) return; const br = ms.map(m => X.months.get(m).stok), ln = ms.map((m, i) => (byM.get(m) && byM.get(m).net > 0 ? br[i] / byM.get(m).net : null)), nm = m => BULAN[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
      comboChart(e, { labels: ms, bars: br, line: ln, color: 'var(--series-1)', height: 260, aria: 'Lost sales karena stok per bulan', xFmt: m => nm(m), dotColors: ln.map(p => ({ good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', neutral: 'var(--ink)' }[lvl(p)])), refs: [{ v: CONFIG.lostRatio.warn, color: 'var(--warn)' }, { v: CONFIG.lostRatio.bad, color: 'var(--bad)' }], tipTitle: i => nm(ms[i]), tipRows: i => [{ label: 'Lost sales', value: rpS(br[i]) }, { label: 'Penjualan bersih', value: byM.get(ms[i]) ? rpS(byM.get(ms[i]).net) : '—' }, { label: 'Persen', value: pct(ln[i]) }] }); });
  }
  const bySt = {}; if (S) S.P.rows.forEach(x => { if (x.o.toko && (f.brand === 'all' || x.it.b === f.brand)) (bySt[x.o.id] = bySt[x.o.id] || []).push(x); });
  const sel = MASTER.stores.filter(s => !s.nonToko && (f.store === 'all' || s.id === f.store)), sNet = groupSales(R, Object.assign({}, f, { store: 'all' }), x => x.store);
  const rows = sel.map(s => { const a = S && bySt[s.id] ? psAgg(bySt[s.id], S.P.days) : null, li = X ? LOSTD.data.stores.findIndex(z => z[0] === s.id) : -1, lo = X && li >= 0 && X.byStore.get(li) ? X.byStore.get(li).stok : { rp: 0, pcs: 0 }, n = (sNet.get(s.id) || { net: 0 }).net, i = T ? T.locId.indexOf(s.id) : -1, k = i >= 0 ? gKritis(T, i) : null; return { s, a, lo, p: n > 0 ? lo.rp / n : null, k }; }).sort((a, b) => (b.p || 0) - (a.p || 0));
  h += card('Kondisi per toko', 'Urut dari rasio lost sales tertinggi · stok 30 hari terakhir', '', X || S || T ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Lost sales</th><th class="r">Rasio</th><th class="r">Nilai stok</th><th class="r">Stok cukup</th><th class="r">SKU kritis</th><th class="r">Overstock</th></tr></thead><tbody>' + rows.map(r => '<tr><td class="name"><button type="button" class="link" data-store-stay="' + esc(r.s.id) + '">' + esc(storeName(r.s.id)) + '</button></td><td class="r">' + (X ? rpS(r.lo.rp) : '—') + '</td><td class="r">' + (X ? '<span class="pill ' + lvl(r.p) + '">' + pct(r.p) + '</span>' : '—') + '</td><td class="r">' + (r.a ? rpS(r.a.v) : '—') + '</td><td class="r">' + (r.a ? '<span class="pill ' + psLvl(r.a) + '">' + (r.a.dsi == null ? '—' : num(r.a.dsi) + ' hari') + '</span>' : '—') + '</td><td class="r">' + (r.k ? num(r.k.kritis) : '—') + '</td><td class="r">' + (r.k ? num(r.k.over) : '—') + '</td></tr>').join('') + '</tbody></table></div>' : muatTxt);
  if (X) {
    const st = LOSTD.stock, dcx = st && st.dc ? st.outlets.indexOf(st.dc) : -1, top = [...X.prod.entries()].sort((a, b) => b[1].rp - a[1].rp).slice(0, 15);
    h += card('15 produk dengan lost sales terbesar', 'Stok DC dan pipeline menunjukkan apakah barangnya sudah dalam perjalanan', '', top.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Produk</th><th class="r">Lost sales</th><th class="r">Pcs</th><th class="r">Stok DC</th><th class="r">WIP</th><th class="r">On delivery</th></tr></thead><tbody>' + top.map(([i, p]) => { const n = LOSTD.data.prods[i], a = st && st.names ? st.names[n] : undefined, d = a === undefined || dcx < 0 ? null : a === 0 ? 0 : a[dcx], q = PP && PP.items ? PP.items[posNorm(n)] : null; return '<tr><td class="name">' + esc(n) + '</td><td class="r">' + rpS(p.rp) + '</td><td class="r">' + num(p.pcs) + '</td><td class="r">' + (d == null ? '—' : num(d)) + '</td><td class="r">' + (PP ? num(q ? q[1] : 0) : '—') + '</td><td class="r">' + (PP ? num(q ? q[2] : 0) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada lost sales karena stok pada periode ini.</div>');
  }
  h += psPipeCard();
  return h;
}
function pageRingkasCommercial(){
  const P = periods(), f = filt(), R = periodRange(state.period), C = compareRange(state.period), LY = lyRange(state.period), a = sumSales(R, f), c = sumSales(C, f), ly = sumSales(LY, f), t = sumTarget(R, f), tx = sumTx(R, f), txC = sumTx(C, f), sb = f.brand === 'all', X = gLost(R, C, f);
  const lf = lflStores(LY.from), aL = sumSales(R, Object.assign({}, f, { stores: lf })), lL = sumSales(LY, Object.assign({}, f, { stores: lf })), aov = sb && tx.nota ? tx.net / tx.nota : null, aovC = sb && txC.nota ? txC.net / txC.nota : null, upt = sb && tx.nota ? a.pcs / tx.nota : null, uptC = sb && txC.nota ? c.pcs / txC.nota : null;
  const tB = sumTarget(P.month, f), mt = sumSales(P.mtd, f), butuh = P.remDays > 0 && tB > 0 ? Math.max(0, tB - mt.net) / P.remDays : null, r30 = sumSales(P.last30, f).net / 30, p = t ? a.net / t : null, lbl = esc(periodLabel(state.period));
  const cur = groupSales(R, f, x => x.store), tg = groupTarget(R, f, x => x.store), lyS = groupSales(LY, f, x => x.store);
  const rows = storesForBrand(f.brand).filter(s => !s.nonToko && (f.store === 'all' || s.id === f.store)).map(s => { const v = cur.get(s.id) || { net: 0, pcs: 0 }, g = tg.get(s.id) || 0, x = sumTx(R, { store: s.id, brand: 'all' }), li = X ? LOSTD.data.stores.findIndex(z => z[0] === s.id) : -1, lo = X && li >= 0 && X.byStore.get(li) ? X.byStore.get(li).stok.rp : 0; return { s, net: v.net, g, p: g ? v.net / g : null, lfl: lf.has(s.id) ? growth(v.net, (lyS.get(s.id) || {}).net) : null, nota: x.nota, aov: x.nota ? x.net / x.nota : null, upt: x.nota ? v.pcs / x.nota : null, lr: v.net > 0 ? lo / v.net : null }; }).sort((x, y) => (y.p == null ? -1 : y.p) - (x.p == null ? -1 : x.p));
  const adaT = rows.filter(r => r.p != null), ok = adaT.filter(r => status(r.p) === 'good').length, bad = adaT.filter(r => status(r.p) === 'bad').length;
  let h = '<div class="grid g-kpi">';
  h += kpi('Penjualan bersih ' + lbl, '', rpS(a.net), [t ? 'Target ' + rpS(t) + ' ' + pill(p) : '<span class="pill neutral">Target belum diisi</span>', progress(p), dlt(growth(a.net, c.net), compareLabel(state.period)) + dlt(growth(a.net, ly.net), 'vs tahun lalu') + dlt(growth(aL.net, lL.net), 'LFL')], 'hero');
  h += kpi('Toko mencapai target', '', adaT.length ? ok + ' dari ' + adaT.length : '—', adaT.length ? [bad + ' toko di bawah ' + CONFIG.thresholds.yellow + '% target'] : ['Target belum diisi']);
  h += kpi('Kebutuhan per hari', '', butuh == null ? '—' : rpS(butuh), [tB > 0 ? P.remDays + ' hari tersisa bulan ini' : 'Target bulan ini belum diisi', 'Rata-rata 30 hari ' + rpS(r30)]);
  h += kpi('Jumlah nota', '', sb ? num(tx.nota) : '—', sb ? [dlt(growth(tx.nota, txC.nota), compareLabel(state.period))] : ['Nota tidak dipecah per brand. Pilih semua brand.']);
  h += kpi('Rata-rata per nota (AOV)', '', aov == null ? '—' : rpS(aov), sb ? [dlt(growth(aov, aovC), compareLabel(state.period))] : []);
  h += kpi('Pcs per nota (UPT)', '', upt == null ? '—' : nf1.format(upt), sb ? [dlt(growth(upt, uptC), compareLabel(state.period)), num(a.pcs) + ' pcs terjual'] : [num(a.pcs) + ' pcs terjual']);
  h += kpi('Lost sales karena stok', '', X ? rpS(X.cur.stok.rp) : '—', X ? [pct(a.net > 0 ? X.cur.stok.rp / a.net : null) + ' dari penjualan bersih', '<a href="#lost-sales">Lihat rinciannya</a>'] : [LOSTD.err ? esc(LOSTD.err) : 'Memuat data…']);
  h += '</div>';
  h += card('Kinerja toko · ' + lbl, 'Klik nama toko untuk memfilter halaman ini', '', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Toko</th><th class="r">Penjualan bersih</th><th class="r">Target</th><th class="r">Capaian</th><th class="r">LFL vs LY</th><th class="r">Nota</th><th class="r">AOV</th><th class="r">Pcs/nota</th><th class="r">Lost sales</th></tr></thead><tbody>' + rows.map(r => '<tr><td class="name"><button type="button" class="link" data-store-stay="' + esc(r.s.id) + '">' + esc(storeName(r.s.id)) + '</button></td><td class="r">' + rpS(r.net) + '</td><td class="r">' + (r.g ? rpS(r.g) : '—') + '</td><td class="r"><div class="mini">' + pct(r.p) + progress(r.p) + '</div></td><td class="r">' + dlt(r.lfl) + '</td><td class="r">' + (sb ? num(r.nota) : '—') + '</td><td class="r">' + (sb && r.aov != null ? rpS(r.aov) : '—') + '</td><td class="r">' + (sb && r.upt != null ? nf1.format(r.upt) : '—') + '</td><td class="r">' + (X ? pct(r.lr) : '—') + '</td></tr>').join('') + '</tbody></table></div>');
  h += card('Checklist toko, DSO, CSL, dan PICA', '', '', '<p style="margin:0 0 12px">Data harian operasional toko masih dicatat di Dashboard Commercial. Dashboard itu tetap berjalan seperti biasa.</p><a class="btn-sm" style="text-decoration:none" href="https://yudhisulistyo77-ui.github.io/Commercial/" target="_blank" rel="noopener">Buka Dashboard Commercial</a>');
  return h;
}
/* ringkasan untuk Beranda Group: tidak mengikuti filter yang sedang dipilih di halaman */
let LAPOR_T = 0;
function lapor(){ if (!TG.semua() || !DB) return; clearTimeout(LAPOR_T); LAPOR_T = setTimeout(() => { const b0 = state.brand, s0 = state.store; try {
  state.brand = 'all'; state.store = 'all'; const P = periods(), f = { store: 'all', brand: 'all' }, m = sumSales(P.mtd, f), y = sumSales(P.ytd, f), lm = sumSales(P.lm, f), td = todaySum(), cur = groupSales(P.mtd, f, x => x.store), tg = groupTarget(P.mtd, f, x => x.store);
  const o = { asOf: P.live || ASOF, bulan: BULAN_PANJANG[+P.mtd.from.slice(5, 7) - 1], mtd: m.net, tMtd: sumTarget(P.mtd, f), gp: m.gp, vLm: growth(m.net, lm.net), ytd: y.net, tYtd: sumTarget(P.ytd, f), kmr: sumSales(P.day, f).net, hariIni: td ? { net: td.net, jam: td.time } : null, toko: MASTER.stores.filter(s => !s.nonToko).map(s => { const n = (cur.get(s.id) || { net: 0 }).net, t = tg.get(s.id) || 0; return { n: storeName(s.id), net: n, p: t ? n / t * 100 : null }; }) };
  const X = gLost(P.mtd, P.lm, f); if (X) o.lost = { rp: X.cur.stok.rp, pcs: X.cur.stok.pcs, rasio: m.net > 0 ? X.cur.stok.rp / m.net * 100 : null, max: LOSTD.data.max };
  const S = gStok(f); if (S) o.stok = { v: S.T.v, dsi: S.T.dsi, dc: S.D.v, lambat: S.lambat };
  const T = gTotal(); if (T && T.dcI >= 0) o.dc = gKritis(T, T.dcI); if (TSD.ppic && TSD.ppic.totals) o.pipa = { wip: TSD.ppic.totals.wip || 0, od: TSD.ppic.totals.od || 0, tiba: TSD.ppic.totals.tiba || 0 };
  TG.lapor('dir', o); } catch (e) { console.error(e); } finally { state.brand = b0; state.store = s0; } }, 400); }

async function loadWithRetry(content){
  const waits = [3, 8, 15];   
  for (let i = 0; ; i++) {
    try { return await MokaSource.load(); }
    catch (e) {
      const m = String(e && e.message || e);
      if (/Sesi login habis/.test(m)) { await showLogin('Sesi login habis, silakan masuk lagi.'); continue; }
      if (/sedang dibangun ulang/.test(m) && i < 20) {   
        content.innerHTML = '<section class="card"><div class="empty">Data dashboard sedang dibangun ulang otomatis di server (±5–10 menit). Halaman ini mencoba lagi sendiri tiap 1 menit — tidak perlu melakukan apa pun.</div></section>';
        await new Promise(r => setTimeout(r, 60000)); continue;
      }
      if (/belum dibangun|LOGIN_REQUIRED|akses/i.test(m) || i >= waits.length) throw e;
      content.innerHTML = '<section class="card"><div class="empty">Koneksi ke data sedang terganggu, mencoba lagi dalam ' + waits[i] + ' detik… (' + (i + 1) + '/' + waits.length + ')</div></section>';
      await new Promise(r => setTimeout(r, waits[i] * 1000));
      content.innerHTML = '<section class="card"><div class="empty">Memuat data Moka…</div></section>';
    }
  }
}
function staleBar(){
  const bar = document.querySelector('.demo-bar'), ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>';
  const stale = ASOF < addDays(todayWita(), -1) && !liveDate();   
  bar.hidden = !stale;   
  bar.innerHTML = ic + '<span><b>Penjualan Moka baru tersedia s.d. ' + fmtDate(ASOF) + '.</b> Data ' + fmtDate(addDays(todayWita(), -1)) + ' sedang ditarik otomatis (mulai 00.01, dicek tiap 5 menit); halaman ini ikut diperbarui sendiri setelah selesai.</span>';
}
const LIVE = { every: 5 * 60000, ver: null, at: 0, busy: false, pending: false, last: '' };
function liveTick(){
  if (LIVE.busy || document.hidden || !DB || (!TG.aktif('dir') && !TG.semua())) return;
  LIVE.busy = true; LIVE.at = Date.now();
  RUN().withSuccessHandler(txt => {
    LIVE.busy = false;
    let v; try { v = JSON.parse(txt); } catch (e) { return; }
    const prev = LIVE.ver; LIVE.ver = v; LIVE.last = timeWita();
    let ch = false;
    if (v.today && (!DB.today || v.today.time !== DB.today.time || v.today.date !== DB.today.date)) { DB.today = v.today; ch = true; }
    if (ch || TODAYD.merged) { TODAYD.at = 0; if (LIVE_PAGES.includes(current().id)) ensureToday(); }   
    if (prev && (v.snap !== prev.snap || v.perf !== prev.perf || v.lost !== prev.lost)) {   
      TG.segarBesar(); return;
    }
    if (ch) liveRender(); else topRight();
  }).withFailureHandler(() => { LIVE.busy = false; }).getDashboardVersion();
}
/* data yang versinya berubah sudah diunduh di latar; layar tinggal memakai yang baru */
function snapBaru(){
      MokaSource.load().then(D => { const keepToday = DB.today; DB = D; if (!DB.today) DB.today = keepToday; ASOF = DB.meta.asOf; RANGE.key = ''; TODAYD.merged = false; TODAYD.at = 0; GAP.days = {}; GAP.cat = {}; syncEnd(); staleBar(); buildFilters(); liveRender(); }).catch(() => {});
}
TG.baru(f => { if (!DB) return; if (f === 'getDashboardData') snapBaru(); else if (f === 'getLostSaleData') loadLost(); else if (f === 'getTotalStockData') loadTS(); else if (f === 'getProductIndex') PIDX = null; else if (f === 'getStockPerformance') { const o = state.psPer; PSD.cache = {}; state.psPer = '30d'; loadPS(); state.psPer = o; } });
function timeWita(){ return new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 16); }
 
function liveRender(){
  const a = document.activeElement;
  if ((a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) || document.querySelector('.modal-bg, #login-ov')) { LIVE.pending = true; setTimeout(() => { if (LIVE.pending) liveRender(); }, 20000); return; }
  LIVE.pending = false;
  const y = window.scrollY; render(); window.scrollTo(0, y);
}
(async function init(){
  const content = document.getElementById('content');
  try {
    if (CONFIG.mode === 'moka') {
      const bar0 = document.querySelector('.demo-bar');
      bar0.classList.add('live');
      bar0.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>Menghubungkan ke data Moka…</span>';
      document.getElementById('side-source').textContent = 'Moka POS via Google Apps Script';
      content.innerHTML = '<section class="card"><div class="empty">Memuat data Moka…</div></section>';
      if (!AUTH.tok) await showLogin();
      DB = await loadWithRetry(content);
      ASOF = DB.meta.asOf; ASOF_END = ASOF;
      staleBar();
      document.getElementById('side-source').textContent = 'Moka POS via Google Apps Script';
      setTimeout(liveTick, 4000);   
      setInterval(liveTick, LIVE.every);
      document.addEventListener('click', e => { if (e.target.closest('[data-muat]')) location.reload(); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - LIVE.at > LIVE.every) liveTick(); });
    } else {
      ASOF = addDays(todayWita(), -1); ASOF_END = ASOF;
      DB = await DemoSource.load({ asOf: ASOF });
      document.getElementById('side-source').textContent = 'Mode demo · Moka API belum tersambung';
    }
  } catch (e) {
    const barE = document.querySelector('.demo-bar');
    if (CONFIG.mode === 'moka') barE.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span><b>Data Moka belum tersedia.</b> Lihat petunjuk di bawah.</span>';
    content.innerHTML = '<section class="card"><div class="card-h"><div><h2>Data belum bisa dimuat</h2><p>' + esc(e && e.message ? e.message : e) + '</p></div></div><div style="padding:0 20px 20px"><button type="button" class="btn-sm" data-muat>Coba lagi</button></div></section>';
    return;
  }
  buildFilters(); render(); if (TG.semua()) ensureToday(); lapor();
})();
})();
