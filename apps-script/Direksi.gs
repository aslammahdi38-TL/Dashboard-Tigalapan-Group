/**
 * Data penjualan, stok, lost sale, dan performa stok untuk Direksi, SCM, dan Commercial.
 * Sumber: hasil hitungan harian Dashboard Direksi (berkas dashboard_*.json di Drive), disalin ke folder Dashboard Tigalapan Group.
 * Penjualan hari ini, rentang tanggal bebas, dan performa stok periode lain ditarik langsung dari MOKA oleh server ini (perlu token MOKA).
 */
var DIR = (function () {
const CONFIG = { apiBase: 'https://api.mokapos.com', tz: 'Asia/Makassar', brands: ['TK', 'MAMU', 'MYNO'], productTop: 40, productBottom: 15, productTopStoreBrand: 10, stockWindowDays: 30, stockChunk: 20, noStockNames: ['X X X', 'GUDANG DEFECT'],
  defectCats: ['REJECT', 'BUNDLE_PACKAGE', 'DEFECT MAMU', 'DEFECT + DTF'], defectName: /\b(DEFECT|REJECT|RIJEK|CACAT)\b/i };
const PERF = { oldest: '2024-01-01', maxDays: 400, keep: 8 };
const FILES = { snap: 'dashboard_snapshot.json', perf: 'dashboard_performa_stok.json', lost: 'dashboard_lostsale.json', soq: 'dashboard_soq.json', dad: 'dashboard_dad.json', lonj: 'dashboard_lonjakan.json', tsheet: 'dashboard_totalstock.json', ppic: 'dashboard_ppic.json', mstock: 'dashboard_stok_item.json', prod: 'dashboard_produk.json' };
const p_ = () => propsAwalan_('dir.');
let META_ = null;

/* ---------- berkas ---------- */
function cari_(nama) {   // berkas terbaru dengan nama itu, milik akun ini. Pernah ada salinan ganda, jadi selalu dipilih yang terakhir diubah
  const it = DriveApp.searchFiles("title = '" + nama + "' and trashed = false and 'me' in owners"); let f = null;
  while (it.hasNext()) { const x = it.next(); if (!f || x.getLastUpdated().getTime() > f.getLastUpdated().getTime()) f = x; }
  return f;
}
function sumberFile_(k) {
  const p = p_(), id = p.getProperty('asal.' + k), cek = p.getProperty('cek.' + k);
  if (id && cek === today_()) { try { return DriveApp.getFileById(id); } catch (e) { } }
  const f = cari_(FILES[k]); if (!f) throw new Error('Berkas ' + FILES[k] + ' tidak ditemukan di Drive'); p.setProperty('asal.' + k, f.getId()); p.setProperty('cek.' + k, today_()); return f;
}
function driveText_(id) {
  let err = null;
  for (let i = 0; i < 3; i++) { try { return DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8'); } catch (e) { err = e; Utilities.sleep(500 + 900 * i); } }
  throw err;
}
function tulis_(k, teks, nama) {
  const p = p_(), id = p.getProperty('file.' + k), b = Utilities.newBlob(teks, 'application/json', nama || ('grup_' + k + '.json'));
  if (id) { try { Drive.Files.update({}, id, b); return id; } catch (e) { if (!/not found/i.test(String(e))) throw e; } }
  const f = Drive.Files.create({ name: nama || ('grup_' + k + '.json'), parents: [folder_()] }, b).id; p.setProperty('file.' + k, f); return f;
}
/* data besar dikirim terkompresi. Hasilnya disimpan di cache server (6 jam) supaya tidak perlu membaca berkas Drive setiap kali diminta */
function padat_(nama, rev, buat) {
  const c = CacheService.getScriptCache(), kunci = 'gz.' + nama, h = c.get(kunci);
  if (h) { const m = h.split('|'); if (m[0] === rev) { const n = Number(m[1]), K = []; for (let i = 0; i < n; i++) K.push(kunci + '.' + i); const g = c.getAll(K); if (K.every(k => g[k])) return K.map(k => g[k]).join(''); } }
  const teks = buat(); if (!teks) return ''; const b = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(teks, 'application/json', 'x.json')).getBytes()), o = {}; let n = 0;
  for (let i = 0; i < b.length; i += 95000) o[kunci + '.' + n++] = b.slice(i, i + 95000);
  try { c.putAll(o, 21600); c.put(kunci, rev + '|' + n, 21600); } catch (e) { console.log(String(e)); } return b;
}
function baca_(k) { const id = p_().getProperty('file.' + k); if (!id) return ''; try { return driveText_(id); } catch (e) { return ''; } }

/* ---------- salin dari dashboard Direksi ---------- */
function salin(paksa, batas) {
  const p = p_(), baru = [], galat = [];
  Object.keys(FILES).forEach(k => {
    if (Date.now() > batas - 25000) { galat.push(k + ' ditunda'); return; }
    try {
      const f = sumberFile_(k), t = String(f.getLastUpdated().getTime()), tk = k === 'snap' ? t + '/' + (propsAwalan_('sm.').getProperty('rev_base') || '') : t; if (!paksa && p.getProperty('waktu.' + k) === tk && p.getProperty('file.' + k)) return;
      let x = f.getBlob().getDataAsString('UTF-8'); if (!/^\s*\{/.test(x) || !/\}\s*$/.test(x)) throw new Error('isi berkas belum lengkap');
      if (k === 'snap') x = snap_(x); else JSON.parse(x);
      tulis_(k, x); p.setProperty('waktu.' + k, tk); p.setProperty('rev.' + k, t); baru.push(k);
    } catch (e) { galat.push(k + ': ' + String(e.message || e).slice(0, 120)); }
  });
  if (galat.length) throw new Error((baru.length ? baru.length + ' berkas diperbarui; ' : '') + galat.join('; '));
  return baru.length ? baru.length + ' berkas diperbarui (' + baru.join(', ') + ')' : '';
}
function snap_(x) {
  const S = JSON.parse(x), p = p_(); if (!S.meta || !S.facts || !S.outlets) throw new Error('format snapshot berubah');
  /* target 2027 diambil dari berkas Target 2027 (database Sales & Marketing) selama belum ada di Dashboard Direksi */
  const T = SM.target27(); if (T && !S.targets.rows.some(r => r[0] >= '2027')) { const ada = {}; S.outlets.forEach(o => { ada[o.id] = 1; }); CONFIG.brands.forEach(b => Object.keys(T[b] || {}).forEach(o => { if (ada[o]) T[b][o].forEach((v, i) => { if (v > 0) S.targets.rows.push(['2027-' + ('0' + (i + 1)).slice(-2), o, b, v]); }); })); S.meta.target27 = 'Target 2027 dari database Sales & Marketing'; }
  tulis_('meta', JSON.stringify({ outlets: S.outlets, categories: S.categories, oldest: S.stype ? S.stype.oldest : '', asOf: S.meta.asOf })); META_ = null;
  const D = Object.assign({}, S); D.cust = null; tulis_('snapdept', JSON.stringify(D));   // versi departemen: tanpa data pelanggan
  return JSON.stringify(S);
}
function meta_() { if (META_) return META_; const t = baca_('meta'); if (!t) throw new Error('Data dashboard belum disalin. Jalankan menu Tigalapan Group, Salin data sekarang.'); return META_ = JSON.parse(t); }
function activeOutlets_() { return meta_().outlets.filter(o => o.sinkron).map(o => ({ id: String(o.id), name: o.name, start: o.start })); }
function stockOutlets_() { return meta_().outlets.filter(o => CONFIG.noStockNames.indexOf(o.name) < 0).map(o => ({ id: String(o.id), name: o.name, toko: o.jenis === 'Toko' })); }
function catInfo_() { const m = {}; meta_().categories.forEach(c => { m[c[0]] = { brand: brand3_(c[0], c[1]), non: !!c[2] }; }); return m; }
function brand3_(c, b) { if (CONFIG.brands.indexOf(b) >= 0) return b; const u = String(c).toUpperCase(); return /MYNO/.test(u) ? 'MYNO' : /MAMU/.test(u) ? 'MAMU' : 'TK'; }

/* ---------- MOKA (hanya baca) ---------- */
function auth_() { const t = props_().getProperty('MOKA_ACCESS_TOKEN'); if (!t) fail_('Token MOKA belum disimpan di server Tigalapan Group. Buka spreadsheet, menu Tigalapan Group, Simpan token MOKA.'); return { Authorization: 'Bearer ' + t }; }
function url_(path, params) { const q = Object.keys(params || {}).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&'); return CONFIG.apiBase + path + (q ? '?' + q : ''); }
const num_ = v => isFinite(+v) ? +v : 0, r0_ = v => Math.round(v);
const addDays_ = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), yesterday_ = () => addDays_(today_(), -1);
const shiftYear_ = (iso, n) => { const y = +iso.slice(0, 4) + n, md = iso.slice(5); return md === '02-29' ? y + '-02-28' : y + '-' + md; };
const monthEndIso_ = m => addDays_(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 1)).toISOString().slice(0, 10), -1);
const dateStr_ = v => Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, CONFIG.tz, 'yyyy-MM-dd') : String(v == null ? '' : v).slice(0, 10);
function skuPrefix_(sku) {
  const s = String(sku || '').trim().toUpperCase();
  const m = s.match(/^([A-Z]\d{2})-/);
  if (m) return m[1];
  return /^\d{10,13}$/.test(s) ? '#' : '';
}
function fetchAll_(reqs, chunk) {
  const results = reqs.map(req => ({ req, ok: false, code: 0, json: null, err: '' }));
  let todo = results.slice();
  for (let attempt = 0; attempt < 3 && todo.length; attempt++) {
    const CHUNK = chunk || 40;
    for (let i = 0; i < todo.length; i += CHUNK) {
      const part = todo.slice(i, i + CHUNK);
      const resp = UrlFetchApp.fetchAll(part.map(x => ({ url: x.req.url || url_(x.req.path, x.req.params), headers: auth_(), muteHttpExceptions: true })));
      resp.forEach((r, k) => {
        const x = part[k];
        x.code = r.getResponseCode();
        if (x.code === 200) {
          try { x.json = JSON.parse(r.getContentText()); x.ok = true; x.err = ''; x.pages = ((x.json || {}).data || {}).total_pages; } catch (e) { x.err = 'JSON tidak valid'; }
        } else {
          x.err = 'HTTP ' + x.code + ' ' + r.getContentText().slice(0, 120);
        }
      });
    }
    const failed = todo.filter(x => !x.ok);
    if (!failed.length) break;
    if (failed.some(x => x.code === 401)) { fail_('Token MOKA ditolak atau kedaluwarsa. Simpan token baru lewat menu spreadsheet Tigalapan Group.'); }
    else if (failed.some(x => x.code === 429 || x.code >= 500 || x.code === 0)) Utilities.sleep(3000 * (attempt + 1));
    else break;
    todo = failed;
  }
  return results;
}
function fetchInv_(outlets, from, to) {
  const dmy = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  const req = (o, page) => ({ o, path: '/v1/outlets/' + o + '/inventory/item_summaries', params: { start: dmy(from), end: dmy(to), per_page: 1000, page } });
  const errors = {}, by = {};
  const take = r => {
    if (!r.ok) { errors[r.req.o] = r.err || 'gagal'; return; }
    const list = by[r.req.o] || (by[r.req.o] = []);
    (((r.json || {}).data || {}).results || []).forEach(it => {
      let b = 0, po = 0, sl = 0, t = 0, a = 0, e = 0;
      (it.item_variants || []).forEach(x => { b += num_(x.beginning); po += num_(x.purchase_order); sl += num_(x.sales); t += num_(x.transfer); a += num_(x.adjustment); e += num_(x.ending); });
      list.push([String(it.item_name || '').trim(), String(it.category || '').trim() || 'Uncategorized', b, po, sl, t, a, e]);
    });
    r.json = null;
  };
  const more = [];
  fetchAll_(outlets.map(o => req(o.id, 1)), CONFIG.stockChunk).forEach(r => {
    take(r);
    if (r.ok) for (let p = 2, n = +(r.pages || 0); p <= n; p++) more.push(req(r.req.o, p));
  });
  for (let i = 0; i < more.length; i += CONFIG.stockChunk) fetchAll_(more.slice(i, i + CONFIG.stockChunk), CONFIG.stockChunk).forEach(take);
  Object.keys(errors).forEach(o => { delete by[o]; });
  return { by, errors, okOutlets: Object.keys(by).length };
}
function fetchDays_(dates) {
  const outlets = activeOutlets_();
  const reqs = [];
  dates.forEach(d => outlets.forEach(o => {
    if (o.start && d < o.start) return;
    reqs.push({ d, o: o.id, kind: 'items', path: '/v3/outlets/' + o.id + '/reports/item_sales', params: { start: d, end: d } });
    reqs.push({ d, o: o.id, kind: 'sum', path: '/v2/outlets/' + o.id + '/reports/sales_summary', params: { start: d, end: d } });
  }));
  const res = fetchAll_(reqs);
  const errors = {};
  const salesRows = [], notaRows = [];
  const cats = {}, skuEv = {};
  dates.forEach(d => outlets.forEach(o => {
    const ri = res.find(r => r.req.d === d && r.req.o === o.id && r.req.kind === 'items');
    const rs = res.find(r => r.req.d === d && r.req.o === o.id && r.req.kind === 'sum');
    if (!ri || !rs) return;
    if (!ri.ok || !rs.ok) { errors[o.id] = (ri.ok ? rs.err : ri.err) || 'gagal'; return; }
    const agg = {};
    ((ri.json.data && ri.json.data.item_sales) || []).forEach(it => {
      const c = String(it.category_name || 'Uncategorized').trim() || 'Uncategorized';
      cats[c] = cats[c] || d;
      const p = skuPrefix_(it.sku);
      if (p) { const e = skuEv[c] || (skuEv[c] = {}); e[p] = (e[p] || 0) + 1; }
      const a = agg[c] || (agg[c] = [0, 0, 0, 0, 0, 0, 0]);
      a[0] += num_(it.gross_sales); a[1] += num_(it.discount); a[2] += num_(it.refund);
      a[3] += num_(it.net_sales); a[4] += num_(it.cogs); a[5] += num_(it.item_sold); a[6] += num_(it.item_refunded);
    });
    Object.keys(agg).sort().forEach(c => {
      const a = agg[c];
      salesRows.push([d, o.id, c, r0_(a[0]), r0_(a[1]), r0_(a[2]), r0_(a[3]), r0_(a[4]), a[5], a[6]]);
    });
    const s = rs.json.data || {};
    if (num_(s.number_of_transactions) || num_(s.gross_sales) || num_(s.net_sales)) {
      notaRows.push([d, o.id, num_(s.number_of_transactions), r0_(num_(s.gross_sales)), r0_(num_(s.discounts)), r0_(num_(s.refunds)), r0_(num_(s.net_sales))]);
    }
  }));
  return { errors, salesRows, notaRows, cats, skuEv };
}
function perfRange_(per, from, to) {
  const y = yesterday_(), iso = /^\d{4}-\d{2}-\d{2}$/;
  if (per === 'mtd') return { per, from: y.slice(0, 8) + '01', to: y };
  if (per === 'ytd') return { per, from: y.slice(0, 4) + '-01-01', to: y };
  if (per === 'lm') { const last = addDays_(y.slice(0, 8) + '01', -1); return { per, from: last.slice(0, 8) + '01', to: last }; }
  if (per === 'custom') {
    if (!iso.test(String(from)) || !iso.test(String(to))) throw new Error('Tanggal tidak valid.');
    if (to > y) to = y;
    if (from > to) throw new Error('Tanggal awal harus sebelum tanggal akhir.');
    if (from < PERF.oldest) throw new Error('Data stok per item tersedia mulai ' + PERF.oldest + '.');
    const n = (new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 864e5 + 1;
    if (n > PERF.maxDays) throw new Error('Rentang maksimal ' + PERF.maxDays + ' hari.');
    return { per, from, to };
  }
  return { per: '30d', from: addDays_(y, -(CONFIG.stockWindowDays - 1)), to: y };
}
function perfBuild_(by, from, to, outlets, cats, quick) {
  cats = cats || catInfo_();
  const U = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().toUpperCase();
  const ids = outlets.filter(o => by[o.id]).map(o => o.id);
  const oIdx = {}; ids.forEach((id, i) => { oIdx[id] = i; });
  const items = [], iIdx = {}, rows = {};
  const typeOf = (c, name, cm) => (cm.non ? 2 : (CONFIG.defectCats.indexOf(c.toUpperCase()) >= 0 || CONFIG.defectName.test(name)) ? 1 : 0);
  const item = (name, cat, sku) => {
    const n = U(name); if (!n) return -1;
    let i = iIdx[n];
    if (i == null) {
      const c = String(cat || 'Uncategorized').trim() || 'Uncategorized', cm = cats[c] || { brand: brand3_(c, ''), non: false };
      i = iIdx[n] = items.length; items.push([n, sku || '', c, cm.brand, typeOf(c, n, cm), 0, 0, 0, 0]);   // nama, sku, kategori, brand, jenis, hpp/pcs, sumber hpp, ada di stok, qty dasar hpp
    } else if (sku && !items[i][1]) items[i][1] = sku;
    return i;
  };
  const row = (ii, oi) => rows[ii + '|' + oi] || (rows[ii + '|' + oi] = [ii, oi, 0, 0, 0, 0, 0, 0]);   // [item, outlet, awal, akhir, terjual(qty stok), net, hpp, qty jual]
  ids.forEach(id => by[id].forEach(x => {
    const ii = item(x[0], x[1]); if (ii < 0) return;
    items[ii][7] = 1;
    const r = row(ii, oIdx[id]);
    r[2] += Math.round(num_(x[2])); r[3] += Math.round(num_(x[7])); r[4] += Math.round(-num_(x[4]));
  }));
  // revenue & HPP per item dari laporan penjualan Moka (rentang yang sama)
  const salesOk = ids.map(() => false), catCost = {};
  fetchAll_(ids.map(id => ({ o: id, path: '/v3/outlets/' + id + '/reports/item_sales', params: { start: from, end: to } }))).forEach(res => {
    if (!res.ok) return;
    salesOk[oIdx[res.req.o]] = true;
    ((res.json.data && res.json.data.item_sales) || []).forEach(it => {
      const ii = item(it.name, it.category_name, it.sku); if (ii < 0) return;
      const r = row(ii, oIdx[res.req.o]), q = num_(it.item_sold) - num_(it.item_refunded), cg = num_(it.cogs);
      r[5] += num_(it.net_sales); r[6] += cg; r[7] += q;
      if (q > 0 && cg > 0) { items[ii][5] += cg; items[ii][8] += q; const k = catCost[items[ii][2]] || (catCost[items[ii][2]] = [0, 0]); k[0] += cg; k[1] += q; }
    });
    res.json = null;
  });
  // HPP/pcs: rata-rata HPP item itu 30 hari (sumber 1); belum terjual → rata-rata kategorinya (sumber 2); tidak ada → 0 (dashboard pakai HPP kategori 90 hari)
  items.forEach(it => {
    const k = catCost[it[2]];
    if (it[8] > 0) { it[5] = Math.round(it[5] / it[8]); it[6] = 1; } else if (k && k[1] > 0) { it[5] = Math.round(k[0] / k[1]); it[6] = 2; } else { it[5] = 0; it[6] = 0; }
    it.length = 8;
  });
  // non-produk (plastik, bahan DTF, dll.) tidak dihitung; baris yang hanya punya stok awal juga dibuang
  const out = Object.keys(rows).map(k => rows[k]).filter(r => items[r[0]][4] !== 2 && (r[3] || r[5] || r[7] || r[4])).map(r => r.map((v, i) => i < 5 ? v : Math.round(v)));
  const keep = {}, items2 = [];   // hanya item yang dipakai baris
  out.forEach(r => { if (keep[r[0]] == null) { keep[r[0]] = items2.length; items2.push(items[r[0]]); } r[0] = keep[r[0]]; });
  const days = Math.round((new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 86400000) + 1;
  const dc = outlets.filter(o => /^DC\b/i.test(o.name))[0];
  const bad = salesOk.filter(x => !x).length;
  const json = JSON.stringify({
    v: 1, from, to, days, quick: quick ? 1 : 0, built: Utilities.formatDate(new Date(), CONFIG.tz, 'yyyy-MM-dd HH:mm'),
    outlets: ids.map((id, i) => { const o = outlets.filter(x => x.id === id)[0]; return [id, o.name, o.toko ? 1 : 0, salesOk[i] ? 1 : 0]; }),
    dc: dc ? dc.id : '',
    itemCols: ['nama', 'sku', 'kategori', 'brand', 'jenis', 'hpp_pcs', 'sumber_hpp', 'ada_di_stok'], items: items2,
    rowCols: ['item', 'outlet', 'awal', 'akhir', 'terjual', 'net', 'hpp', 'qty_jual'], rows: out
  });
  return { json, msg: 'Performa stok ' + from + ' s.d. ' + to + ': ' + items2.length + ' item, ' + ids.length + ' outlet' + (bad ? ' (' + bad + ' outlet laporan penjualan gagal)' : '') + '.' };
}
function rangePrev_(from, to) {
  const fullMonths = from.slice(8) === '01' && to === monthEndIso_(to.slice(0, 7));
  if (fullMonths) {
    const n = (+to.slice(0, 4) * 12 + +to.slice(5, 7)) - (+from.slice(0, 4) * 12 + +from.slice(5, 7)) + 1;
    let m = from.slice(0, 7); for (let i = 0; i < n; i++) m = addDays_(m + '-01', -1).slice(0, 7);
    let e = m; for (let i = 1; i < n; i++) e = addDays_(monthEndIso_(e), 1).slice(0, 7);
    return { from: m + '-01', to: monthEndIso_(e) };
  }
  const len = Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 864e5) + 1;
  return { from: addDays_(from, -len), to: addDays_(from, -1) };
}
function buildProducts_(asOf, W, outlets, catMap, mode, opt) {
  opt = opt || null;   // rentang bebas: { pairs, extra: [jendela tambahan untuk kategori] } → { products, cat, idx }
  const stores = opt ? outlets.filter(o => o.sinkron) : outlets.filter(o => o.sinkron && o.jenis === 'Toko');
  const pairs = opt ? opt.pairs : mode === 'light' ? { kemarin: ['day', 'day7'], mtd: ['mtd', 'lm'] } : { kemarin: ['day', 'day7'], mtd: ['mtd', 'lm'], ytd: ['ytd', 'lyYtd'] };
  const reqs = [];
  Object.keys(pairs).forEach(p => pairs[p].forEach(w => stores.forEach(o => {
    reqs.push({ p, w, o: o.id, path: '/v3/outlets/' + o.id + '/reports/item_sales', params: { start: W[w].from, end: W[w].to } });
  })));
  if (opt) (opt.extra || []).forEach(w => stores.forEach(o => reqs.push({ p: '_cat', w, o: o.id, path: '/v3/outlets/' + o.id + '/reports/item_sales', params: { start: W[w].from, end: W[w].to } })));
  const res = fetchAll_(reqs);
  const catW = {};   // kategori per jendela (rentang bebas): [outlet, kategori, kotor, diskon, refund, bersih, hpp, qty, qty_refund]
  if (opt) res.filter(r => r.ok).forEach(r => {
    const cw = catW[r.req.w] || (catW[r.req.w] = {});
    if (cw._seen && cw._seen[r.req.o]) return;
    (cw._seen = cw._seen || {})[r.req.o] = 1;
    ((r.json.data && r.json.data.item_sales) || []).forEach(it => {
      const c = String(it.category_name || 'Uncategorized').trim() || 'Uncategorized', k = r.req.o + '|' + c;
      const a = cw[k] || (cw[k] = [r.req.o, c, 0, 0, 0, 0, 0, 0, 0]);
      a[2] += num_(it.gross_sales); a[3] += num_(it.discount); a[4] += num_(it.refund); a[5] += num_(it.net_sales); a[6] += num_(it.cogs); a[7] += num_(it.item_sold); a[8] += num_(it.item_refunded);
    });
  });
  const out = {};
  // 0 = finish good, 1 = defect, 2 = non_produk (plastik, DTF, bahan sablon)
  const typeOf = (c, name, cm) => (cm.non ? 2 : (CONFIG.defectCats.indexOf(c.toUpperCase()) >= 0 || CONFIG.defectName.test(name)) ? 1 : 0);
  const idx = { items: {}, list: [], per: {} };   // daftar produk lengkap untuk pencarian
  const itemId = (name, sku, c, b, t) => { let i = idx.items[name]; if (i == null) { i = idx.items[name] = idx.list.length; idx.list.push([name, sku || '', c, b, t]); } else if (sku && !idx.list[i][1]) idx.list[i][1] = sku; return i; };
  Object.keys(pairs).forEach(p => {
    const [rw, cw] = pairs[p];
    const R = {}, C = {};     // key scope -> name -> agg
    const IX = idx.per[p] = {};
    res.filter(r => r.ok && r.req.p === p).forEach(r => {
      const tgt = r.req.w === rw ? R : C;
      ((r.json.data && r.json.data.item_sales) || []).forEach(it => {
        const c = String(it.category_name || 'Uncategorized').trim() || 'Uncategorized';
        const cm = catMap[c] || { brand: brand3_(c, ''), non: false };
        const name = String(it.name || '').trim(), ty = typeOf(c, name, cm);
        const ii = itemId(name, it.sku, c, cm.brand, ty), ik = ii + '|' + r.req.o;
        const xr = IX[ik] || (IX[ik] = [ii, r.req.o, 0, 0, 0, 0]), off = r.req.w === rw ? 2 : 4;
        xr[off] += num_(it.net_sales); xr[off + 1] += num_(it.item_sold) - num_(it.item_refunded);
        if (cm.non) return;
        ['all', 'o:' + r.req.o, 'b:' + cm.brand, 'ob:' + r.req.o + '|' + cm.brand].forEach(scope => {
          const m = tgt[scope] || (tgt[scope] = {});
          const a = m[name] || (m[name] = { n: name, s: it.sku || '', c: c, b: cm.brand, net: 0, pcs: 0, t: ty });
          a.net += num_(it.net_sales); a.pcs += num_(it.item_sold) - num_(it.item_refunded);
          if (!a.s && it.sku) a.s = it.sku;
        });
      });
    });
    out[p] = {};
    Object.keys(R).forEach(scope => {
      const list = Object.keys(R[scope]).map(k => R[scope][k]).sort((a, b) => b.net - a.net);
      const sb = scope.indexOf('ob:') === 0;
      const top = list.slice(0, sb ? CONFIG.productTopStoreBrand : CONFIG.productTop);
      const pos = list.filter(x => x.net > 0 && !x.t);   // paling lambat: finish good saja (tanpa defect)
      const bottom = sb ? [] : pos.slice(-CONFIG.productBottom).filter(x => top.indexOf(x) < 0);
      out[p][scope] = top.concat(bottom).map(x => {
        const cRow = C[scope] && C[scope][x.n];
        return [x.n, x.s, x.c, x.b, Math.round(x.net), Math.round(x.pcs), cRow ? Math.round(cRow.net) : null, x.t];
      });
    });
    out[p]._n = {};
    Object.keys(R).forEach(scope => { out[p]._n[scope] = Object.keys(R[scope]).length; });
  });
  if (opt) {
    const cat = {}; Object.keys(catW).forEach(w => { cat[w] = Object.keys(catW[w]).filter(k => k !== '_seen').map(k => catW[w][k].map((x, i) => (i > 1 ? Math.round(x) : x))); });
    const oi = {}; stores.forEach((o, i) => { oi[o.id] = i; });
    const per = {}; Object.keys(pairs).forEach(p => { const [rw, cw] = pairs[p]; per[p] = { from: W[rw].from, to: W[rw].to, cFrom: W[cw].from, cTo: W[cw].to, rows: Object.keys(idx.per[p]).map(k => { const x = idx.per[p][k]; return [x[0], oi[x[1]], Math.round(x[2]), Math.round(x[3]), Math.round(x[4]), Math.round(x[5])]; }).filter(x => x[2] || x[3] || x[4] || x[5]) }; });
    return { products: out, cat, index: { v: 1, asOf, outlets: stores.map(o => o.id), items: idx.list, periods: per }, failed: res.filter(r => !r.ok).length };
  }
  return out;
}

/* ---------- penjualan hari ini: disegarkan paling sering tiap 5 menit, hanya saat ada yang membuka dashboard ---------- */
function hariIni_() {
  const today = today_(), res = fetchAll_(activeOutlets_().map(o => ({ o: o.id, path: '/v2/outlets/' + o.id + '/reports/sales_summary', params: { start: today, end: today } })));
  const rows = res.filter(r => r.ok).map(r => { const d = (r.json && r.json.data) || {}; return [r.req.o, r0_(num_(d.gross_sales)), r0_(num_(d.discounts)), r0_(num_(d.refunds)), r0_(num_(d.net_sales)), num_(d.number_of_transactions)]; });
  const v = JSON.stringify({ date: today, time: Utilities.formatDate(new Date(), CONFIG.tz, 'HH:mm'), failed: res.filter(r => !r.ok).length, cols: ['s', 'gross', 'disc', 'refund', 'net', 'nota'], rows }); if (rows.length) p_().setProperty('TODAY', v); return v;
}
function versi_() {
  const p = p_(), c = CacheService.getScriptCache(); if (!c.get('hariini')) { c.put('hariini', '1', 290); let ok = false; if (props_().getProperty('MOKA_ACCESS_TOKEN')) try { hariIni_(); ok = true; } catch (e) { console.log(String(e)); } if (!ok) try { ringkasSm_(); } catch (e) { console.log(String(e)); } }
  const t = JSON.parse(p.getProperty('TODAY') || 'null'); return { snap: p.getProperty('rev.snap') || '', perf: p.getProperty('rev.perf') || '', lost: p.getProperty('rev.lost') || '', tick: '', use: null, today: t && t.date === today_() ? t : null };
}
function todayData_(day) {
  const t = today_(), d = /^\d{4}-\d{2}-\d{2}$/.test(String(day || '')) && day < t && day >= addDays_(t, -3) ? day : t, c = CacheService.getScriptCache(), k = 'hari_' + d; let x = c.get(k); if (x) return x;
  /* tanpa token MOKA (atau bila MOKA menolak), dipakai penjualan harian yang sudah disalin dari Dashboard Sales & Marketing */
  const salinan = () => { const h = hariSm_(d); if (!h) fail_('Penjualan ' + d + ' belum tersedia. Data hari ini muncul setelah disalin dari Dashboard Sales & Marketing, atau langsung dari MOKA bila tokennya sudah disimpan.'); const y = JSON.stringify(h); try { c.put(k, y, 180); } catch (e) { } return y; };
  if (!props_().getProperty('MOKA_ACCESS_TOKEN')) return salinan();
  let r; try { r = fetchDays_([d]); } catch (e) { return salinan(); }
  x = JSON.stringify({ date: d, time: Utilities.formatDate(new Date(), CONFIG.tz, 'HH:mm'), sales: r.salesRows, nota: r.notaRows, failed: Object.keys(r.errors).length }); try { c.put(k, x, 180); } catch (e) { } return x;
}
/* satu hari penjualan dari database Sales & Marketing, disusun seperti hasil tarikan MOKA */
function hariSm_(d) {
  const B = SM.hari(Number(d.replace(/-/g, ''))); if (!B) return null; const id = i => String(B.toko[i]), sales = [], pot = {}, NT = {};
  B.rows.forEach(t => { const r = t.split('|').map(Number); pot[r[0] + '|' + r[1]] = r; });
  B.cat.forEach(t => { const r = t.split('|'), q = r.length, k = r[0] + '|' + r[1], p = pot[k], net = Number(r[q - 3]) || 0; let disc = 0, ref = 0; if (p) { disc = p[4]; ref = p[5]; delete pot[k]; } sales.push([d, id(r[0]), r.slice(2, q - 3).join('|'), net + disc + ref, disc, ref, net, Number(r[q - 2]) || 0, Number(r[q - 1]) || 0, 0]); });
  Object.keys(pot).forEach(k => { const r = pot[k]; if (r[2] || r[6]) sales.push([d, id(r[0]), '', r[2] + r[4] + r[5], r[4], r[5], r[2], r[3], r[6], 0]); });
  B.nota.forEach(t => { const r = t.split('|').map(Number); NT[r[0]] = r[1]; });
  const per = {}; sales.forEach(r => { const a = per[r[1]] = per[r[1]] || [0, 0, 0, 0]; a[0] += r[3]; a[1] += r[4]; a[2] += r[5]; a[3] += r[6]; });
  const nota = Object.keys(NT).map(i => { const a = per[id(i)] || [0, 0, 0, 0]; return [d, id(i), NT[i], a[0], a[1], a[2], a[3]]; });
  return { date: d, time: Utilities.formatDate(new Date(B.at), CONFIG.tz, 'HH:mm'), sales: sales, nota: nota, failed: 0 };
}
function ringkasSm_() {
  const h = hariSm_(today_()); if (!h) return; p_().setProperty('TODAY', JSON.stringify({ date: h.date, time: h.time, failed: 0, cols: ['s', 'gross', 'disc', 'refund', 'net', 'nota'], rows: h.nota.map(r => [r[1], r[3], r[4], r[5], r[6], r[2]]) }));
}
/* sales type untuk rentang bebas: dibaca dari spreadsheet data Direksi */
function stSnap_(asOf, W) {
  const src = bukaLama_('ss_direksi'), agg = {}, wins = Object.keys(W); let n = 0; wins.forEach(w => { agg[w] = {}; });
  ['Jenis_Transaksi', 'Jenis_Transaksi_Berjalan'].forEach(nm => { const sh = src.getSheetByName(nm); if (!sh || sh.getLastRow() < 2) return; sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().forEach(v => {
    const d = dateStr_(v[0]); if (!d || d > asOf) return; n++;
    wins.forEach(w => { if (d < W[w].from || d > W[w].to) return; const k = v[1] + '|' + v[2] + '|' + v[3], a = agg[w][k] || (agg[w][k] = [String(v[1]), String(v[2]), String(v[3]), 0, 0]); a[3] += +v[4] || 0; a[4] += +v[5] || 0; });
  }); });
  const old = meta_().oldest || '9999', out = { ready: n > 0, cols: ['s', 'b', 't', 'net', 'nota'], win: {}, ok: {}, oldest: old };
  wins.forEach(w => { out.win[w] = Object.keys(agg[w]).map(k => { const a = agg[w][k]; a[3] = Math.round(a[3]); return a; }).filter(a => a[3] || a[4]); out.ok[w] = W[w].from >= old; }); return out;
}
function rentang_(from, to) {
  const asOf = yesterday_(), iso = /^\d{4}-\d{2}-\d{2}$/; from = String(from || ''); to = String(to || ''); if (!iso.test(from) || !iso.test(to) || from > to) fail_('Rentang tanggal tidak valid.'); if (to > today_()) to = today_(); if (from > to) fail_('Rentang tanggal tidak valid.');
  const P = rangePrev_(from, to), LY = { from: shiftYear_(from, -1), to: shiftYear_(to, -1) }, W = { custom: { from, to }, customP: P, customLY: LY }, outlets = meta_().outlets.map(o => ({ id: String(o.id), name: o.name, jenis: o.jenis, sinkron: o.sinkron, start: o.start })), t0 = Date.now();
  const pr = buildProducts_(asOf, W, outlets, catInfo_(), 'full', { pairs: { custom: ['custom', 'customP'] }, extra: ['customLY'] }); let stype = null; try { stype = stSnap_(asOf, W); } catch (e) { stype = { ready: false, error: String(e.message || e) }; }
  return JSON.stringify({ from, to, prev: P, ly: LY, products: pr.products.custom || {}, cat: pr.cat, index: pr.index, stype, failed: pr.failed, ms: Date.now() - t0 });
}
/* performa stok: 30 hari dari salinan harian; periode lain dari berkas dashboard Direksi bila sudah ada, selain itu dihitung dari MOKA lalu disimpan */
function performa_(paksa, per, from, to) {
  let R; try { R = perfRange_(per || '30d', from, to); } catch (e) { return '{"data":null,"err":' + JSON.stringify(e.message) + '}'; }
  const bungkus = (j, err) => '{"data":' + (j || 'null') + ',"err":' + JSON.stringify(err || '') + ',"per":' + JSON.stringify(R.per) + '}';
  if (R.per === '30d') return bungkus(baca_('perf'), '');
  const p = p_(), key = R.from + '_' + R.to, C = JSON.parse(p.getProperty('PERF') || '{}'), cocok = j => j && j.slice(0, 120).indexOf('"from":"' + R.from + '","to":"' + R.to + '"') >= 0;
  if (C[key] && !paksa) { try { const j = driveText_(C[key].id); if (cocok(j)) return bungkus(j); } catch (e) { } }
  if (!paksa) { const f = cari_('dashboard_performa_stok_' + key + '.json'); if (f && Utilities.formatDate(f.getLastUpdated(), CONFIG.tz, 'yyyy-MM-dd') > R.to) { const j = f.getBlob().getDataAsString('UTF-8'); if (cocok(j) && j.slice(0, 200).indexOf('"quick":1') < 0) return bungkus(j); } }
  try {
    const outlets = stockOutlets_(), inv = fetchInv_(outlets, R.from, R.to); if (!inv.okOutlets) throw new Error('Stok per item tidak bisa ditarik dari Moka.');
    const r = perfBuild_(inv.by, R.from, R.to, outlets), id = Drive.Files.create({ name: 'grup_performa_' + key + '.json', parents: [folder_()] }, Utilities.newBlob(r.json, 'application/json', 'grup_performa_' + key + '.json')).id, lama = C[key];
    C[key] = { id: id, t: Date.now() }; const buang = Object.keys(C).sort((a, b) => C[b].t - C[a].t).slice(PERF.keep).map(k => { const i = C[k].id; delete C[k]; return i; }); if (lama) buang.push(lama.id); buang.forEach(i => { try { Drive.Files.update({ trashed: true }, i); } catch (e) { } });
    p.setProperty('PERF', JSON.stringify(C)); return bungkus(r.json);
  } catch (e) { return bungkus('', String(e.message || e)); }
}

/* ---------- pintu masuk modul ---------- */
const ISI = {
  getProductIndex: () => baca_('prod') || 'null',
  getLostSaleData: () => '{"lost":' + (baca_('lost') || 'null') + ',"stock":' + (baca_('mstock') || 'null') + ',"err":""}',
  getTotalStockData: () => '{' + ['soq', 'dad', 'lonj', 'tsheet', 'ppic', 'mstock'].map(k => '"' + k + '":' + (baca_(k) || 'null')).join(',') + ',"err":""}'
};
/* versi tiap data. Browser cukup menanyakan ini sekali, lalu hanya mengunduh yang berubah */
function revisi_(semua) {
  const P = p_().getProperties(), r = k => k.map(i => P['rev.' + i] || '0').join('.');
  return { getDashboardData: (semua ? 'A' : 'D') + r(['snap']) + '.' + (P['waktu.snap'] || ''), getProductIndex: r(['prod']), getLostSaleData: r(['lost', 'mstock']), getTotalStockData: r(['soq', 'dad', 'lonj', 'tsheet', 'ppic', 'mstock']), getStockPerformance: 'p' + r(['perf']) };
}
/* cache server diisi lebih dulu setelah data disalin, supaya pembuka pertama tidak menunggu */
function hangatkan(batas) {
  const A = revisi_(true), D = revisi_(false); [['snap', A.getDashboardData, () => baca_('snap')], ['snapdept', D.getDashboardData, () => baca_('snapdept')], ['getLostSaleData', A.getLostSaleData, ISI.getLostSaleData], ['getTotalStockData', A.getTotalStockData, ISI.getTotalStockData], ['getStockPerformance', A.getStockPerformance, () => performa_(false, '30d')], ['getProductIndex', A.getProductIndex, ISI.getProductIndex]].forEach(x => { if (Date.now() < batas) try { padat_(x[0], x[1], x[2]); } catch (e) { console.log(x[0] + ': ' + e); } });
}
const IZIN = { scm: ['getDashboardData', 'getDashboardVersion', 'getTodayData', 'getLostSaleData', 'getTotalStockData', 'getStockPerformance', 'getRangeData'], commercial: ['getDashboardData', 'getDashboardVersion', 'getTodayData', 'getLostSaleData', 'getProductIndex', 'getRangeData', 'getTotalStockData'] };
function handle(q, u) {
  const f = String(q.f || ''), x = q.x || [], semua = boleh_(u, 'direksi'), p = p_(); if (!semua && !(f === 'versi' && Object.keys(IZIN).some(d => boleh_(u, d))) && !Object.keys(IZIN).some(d => boleh_(u, d) && IZIN[d].indexOf(f) >= 0)) fail_('Akun Anda tidak punya akses ke data ini.');
  const teks = t => ({ _teks: t }), pakai = (r, nama, isi, sisip) => { const x = sisip ? sisip() : null; if (String(q.rev || '') === r) return { rev: r, sama: 1, today: x }; const g = padat_(nama, r, isi); return teks('{"rev":' + JSON.stringify(r) + (x ? ',"today":' + JSON.stringify(x) : '') + ',"gz":"' + g + '"}'); }, V = revisi_(semua);
  if (f === 'versi') return V;
  if (f === 'getDashboardData') return pakai(V[f], semua ? 'snap' : 'snapdept', () => { const t = baca_(semua ? 'snap' : 'snapdept'); if (!t) fail_('Data dashboard belum disalin. Admin perlu menjalankan menu Tigalapan Group, Salin data sekarang, di spreadsheet.'); return t; }, () => { const t = JSON.parse(p.getProperty('TODAY') || 'null'); return t && t.date === today_() ? t : null; });
  if (ISI[f]) return pakai(V[f], f, () => ISI[f]());
  if (f === 'getStockPerformance') { if ((x[1] || '30d') === '30d') return pakai(V[f], f, () => performa_(false, '30d')); return teks('{"rev":"","isi":' + performa_(x[0] === true, x[1], x[2], x[3]) + '}'); }
  if (f === 'getDashboardVersion') return { rev: '', isi: versi_() };
  if (f === 'getTodayData') return teks('{"rev":"","isi":' + todayData_(x[0]) + '}');
  if (f === 'getRangeData') return teks('{"rev":"","isi":' + rentang_(x[0], x[1]) + '}');
  fail_('Permintaan tidak dikenal.');
}
return { handle: handle, salin: salin, baca: baca_, hangatkan: hangatkan };
})();
