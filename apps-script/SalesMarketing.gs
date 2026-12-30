/**
 * Modul Sales & Marketing. Hitungan dan aturannya sama dengan Dashboard Sales & Marketing; login dan pengguna ditangani di Code.gs.
 */
var SM = (function (G_) {
var MOKA = 'https://api.mokapos.com', TZ = 'Asia/Makassar';
var BR = ['TK', 'MYNO', 'GRAFIKA', 'MAMU'], GRAFIKA = '1172886';
var TOLERANSI = 100;          // selisih rupiah per toko per hari yang masih dianggap pembulatan
var HARI_KATEGORI = 45;       // rincian kategori yang dikirim ke browser; periode lebih lama diambil saat diminta

/* ---------- struktur sheet: [field, judul kolom, tipe]  s=teks n=angka b=ya/tidak j=JSON ---------- */
var AK = [['by', 'Diisi Oleh', 's'], ['at', 'Waktu Simpan', 'n']];
var COL = {
  leads: { sheet: 'Lead', cols: [['id', 'ID', 's'], ['date', 'Tanggal', 's'], ['campaign', 'Campaign', 's'], ['channel', 'Channel', 's'], ['source', 'Sumber', 's'], ['brand', 'Brand', 's'], ['store', 'Toko', 's'], ['name', 'Nama Pelanggan', 's'], ['contact', 'Kontak', 's'], ['lead', 'Status Lead', 's'], ['conv', 'Status Konversi', 's'], ['value', 'Nilai Pembelian Pertama', 'n'], ['pic', 'PIC', 's']].concat(AK) },
  customers: { sheet: 'Pelanggan', cols: [['id', 'ID', 's'], ['cid', 'ID Pelanggan', 's'], ['name', 'Nama', 's'], ['phone', 'Telepon', 's'], ['email', 'Email', 's'], ['gender', 'Gender', 's'], ['dob', 'Tanggal Lahir', 's'], ['location', 'Lokasi', 's'], ['store', 'Toko', 's'], ['first', 'Pembelian Pertama', 's'], ['last', 'Pembelian Terakhir', 's'], ['trx', 'Total Transaksi', 'n'], ['spend', 'Total Belanja', 'n'], ['brand', 'Brand Favorit', 's'], ['status', 'Status', 's'], ['source', 'Sumber', 's'], ['pic', 'PIC CRM', 's']].concat(AK) },
  crm: { sheet: 'Aktivitas CRM', cols: [['id', 'ID', 's'], ['date', 'Tanggal', 's'], ['customer', 'Pelanggan', 's'], ['type', 'Jenis Aktivitas', 's'], ['pic', 'PIC', 's'], ['desc', 'Keterangan', 's'], ['follow', 'Tanggal Follow Up', 's'], ['status', 'Status', 's'], ['outcome', 'Hasil', 's']].concat(AK, [['cid', 'ID Pelanggan MOKA', 's'], ['cat', 'Kategori Pelanggan', 's'], ['ket', 'Keterangan FU', 's']]) },
  campaigns: { sheet: 'Campaign', cols: [['id', 'ID', 's'], ['name', 'Nama Campaign', 's'], ['objective', 'Tujuan', 's'], ['brand', 'Brand', 's'], ['start', 'Mulai', 's'], ['end', 'Selesai', 's'], ['channel', 'Channel', 's'], ['status', 'Status', 's'], ['budget', 'Budget', 'n'], ['spend', 'Realisasi Biaya', 'n'], ['ads', 'Belanja Iklan', 'n'], ['target', 'Target Revenue', 'n'], ['reach', 'Reach', 'n'], ['engagement', 'Engagement', 'n'], ['leads', 'Leads', 'n'], ['newc', 'Pelanggan Baru', 'n'], ['revenue', 'Revenue Teratribusi', 'n'], ['pic', 'PIC', 's']].concat(AK) },
  expenses: { sheet: 'Biaya Marketing', cols: [['id', 'ID', 's'], ['date', 'Tanggal', 's'], ['campaign', 'Campaign', 's'], ['category', 'Kategori', 's'], ['brand', 'Brand', 's'], ['desc', 'Keterangan', 's'], ['amount', 'Nilai', 'n'], ['vendor', 'Vendor', 's'], ['pic', 'PIC', 's'], ['doc', 'Dokumen', 's'], ['status', 'Status', 's']].concat(AK, [['store', 'Store', 's']]) },
  alokasi: { sheet: 'Alokasi Biaya', cols: [['id', 'ID', 's'], ['no', 'No Pengajuan', 'n'], ['name', 'Nama Pengajuan', 's'], ['brand', 'Brand', 's'], ['store', 'Store', 's']].concat(AK) },
  actions: { sheet: 'Action Plan', cols: [['id', 'ID', 's'], ['kpi', 'KPI', 's'], ['pic', 'PIC', 's'], ['problem', 'Masalah', 's'], ['root', 'Akar Masalah', 's'], ['action', 'Tindakan', 's'], ['start', 'Mulai', 's'], ['due', 'Tenggat', 's'], ['expected', 'Hasil yang Diharapkan', 's'], ['progress', 'Progress', 'n'], ['status', 'Status', 's'], ['evidence', 'Bukti', 's']].concat(AK, [['note', 'Catatan Progress', 's'], ['src', 'Sumber', 's'], ['jenis', 'Jenis Tindakan', 's'], ['rca', 'ID RCA', 's']]) },
  mom: { sheet: 'MoM', cols: [['id', 'ID', 's'], ['no', 'No', 'n'], ['date', 'Tanggal Meeting', 's'], ['meet', 'Jenis Meeting', 's'], ['part', 'Bagian', 's'], ['kpi', 'KPI atau Topik', 's'], ['issue', 'Issue atau Pembahasan', 's'], ['arah', 'Arahan atau Keputusan', 's'], ['action', 'Action Plan', 's'], ['pic', 'PIC', 's'], ['due', 'Tenggat', 's'], ['status', 'Status', 's'], ['done', 'Tanggal Selesai', 's'], ['note', 'Keterangan', 's'], ['src', 'Sumber', 's']].concat(AK, [['per', 'Periode', 's'], ['hasil', 'Hasil KPI', 's'], ['why', 'Analisa Why', 's'], ['m4', 'Kategori 4M+1E', 's'], ['root', 'Akar Masalah', 's'], ['duet', 'Tenggat Tertulis', 's'], ['rca', 'ID RCA', 's']]) },
  rca: { sheet: 'RCA', cols: [['id', 'ID', 's'], ['no', 'No', 'n'], ['date', 'Tanggal', 's'], ['kpi', 'KPI', 's'], ['toko', 'Toko', 's'], ['from', 'Dari', 'n'], ['to', 'Sampai', 'n'], ['pr', 'Pilihan Periode', 's'], ['problem', 'Masalah', 's'], ['target', 'Target', 's'], ['aktual', 'Aktual', 's'], ['sumber', 'Asal Masalah', 's'], ['ref', 'ID MoM Asal', 's'], ['fakta', 'Fakta Data (JSON)', 'j'], ['sebab', 'Penyebab dan Tindakan (JSON)', 'j'], ['pic', 'Penyusun', 's'], ['status', 'Status', 's'], ['selesai', 'Tanggal Terbit', 's']].concat(AK) },
  sync_logs: { sheet: 'Log Sinkron MOKA', cols: [['id', 'ID', 's'], ['from', 'Dari', 'n'], ['to', 'Sampai', 'n'], ['status', 'Status', 's'], ['records', 'Baris', 'n'], ['failed', 'Gagal', 'n'], ['diff', 'Selisih', 'n'], ['error', 'Pesan', 's']].concat(AK) },
  audit: { sheet: 'Audit Trail', cols: [['id', 'ID', 's'], ['act', 'Aksi', 's'], ['coll', 'Data', 's'], ['sum', 'Ringkasan', 's']].concat(AK) }
};
var DAY = { sheet: 'MOKA Harian', cols: [['d', 'Tanggal', 'n'], ['net', 'Revenue Bersih', 'n'], ['nt', 'Jumlah Nota', 'n'], ['partial', 'Hari Berjalan', 'b'], ['at', 'Waktu Tarik', 'n'], ['by', 'Oleh', 's'], ['rows', 'Toko x Brand (JSON)', 'j'], ['nota', 'Nota (JSON)', 'j'], ['cat', 'Kategori (JSON)', 'j'], ['unk', 'Outlet Belum Dipetakan (JSON)', 'j']] };
var CONF = { sheet: 'Pengaturan', cols: [['id', 'Kunci', 's'], ['value', 'Isi (JSON)', 'j']] };
var BASE = { sheet: 'Data Awal', cols: [['key', 'Data', 's'], ['part', 'Bagian', 'n'], ['isi', 'Isi', 's']] };
var CRMB = { sheet: 'Data CRM', cols: BASE.cols };
var AKQB = { sheet: 'Data Akuisisi', cols: BASE.cols };
var USERS = { sheet: 'User', cols: [['id', 'Username', 's'], ['name', 'Nama', 's'], ['role', 'Peran', 's'], ['active', 'Aktif', 'b'], ['created', 'Dibuat', 's']] };
var KEYS = ['facts', 'ref', 'customers2026', 'register2026'];

/* ---------- peran: diperiksa di server untuk setiap baca dan tulis ---------- */
var ROLES = ['admin', 'bod', 'manager', 'sales', 'marketing', 'crm'];
var READ = { leads: ['admin', 'bod', 'manager', 'sales', 'marketing', 'crm'], crmx: ['admin', 'bod', 'manager', 'sales', 'crm'], akq: ROLES, customers: ['admin', 'bod', 'manager', 'sales', 'crm'], crm: ['admin', 'bod', 'manager', 'sales', 'crm'], campaigns: ROLES, expenses: ['admin', 'bod', 'manager', 'marketing'], alokasi: ['admin', 'bod', 'manager', 'marketing'], actions: ['admin', 'bod', 'manager'], mom: ['admin', 'bod', 'manager'], rca: ['admin', 'bod', 'manager'], sync_logs: ['admin', 'manager'], audit: ['admin', 'manager'], customers2026: ['admin', 'bod', 'manager', 'sales', 'crm'], register2026: ['admin', 'bod', 'manager', 'marketing'] };
var WRITE = { leads: ['admin', 'manager', 'sales', 'crm'], customers: ['admin', 'manager', 'sales', 'crm'], crm: ['admin', 'manager', 'sales', 'crm'], campaigns: ['admin', 'manager', 'marketing'], expenses: ['admin', 'manager', 'marketing'], alokasi: ['admin', 'manager', 'marketing'], actions: ['admin', 'manager'], mom: ['admin', 'manager'], rca: ['admin', 'manager'], sync_logs: ['admin', 'manager'], config: ['admin'] };
var APPROVER = ['admin', 'manager'];
function need_(u, l) { if (!l || l.indexOf(u.role) < 0) fail_('Peran Anda tidak mengizinkan tindakan ini.'); }

/* ---------- utilitas ---------- */
var _ss = null;
function ss_() { return _ss = _ss || SpreadsheetApp.openById(props_().getProperty('DB')); }
function props_() { return propsAwalan_('sm.'); }
function fail_(m) { var e = new Error(m); e.user = true; throw e; }
function has_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function today_() { return Number(Utilities.formatDate(new Date(), TZ, 'yyyyMMdd')); }
function dt_(n) { return new Date(Date.UTC(Math.floor(n / 1e4), Math.floor(n / 100) % 100 - 1, n % 100)); }
function add_(n, k) { var d = dt_(n); d.setUTCDate(d.getUTCDate() + k); return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
function dmy_(n) { return ('0' + n % 100).slice(-2) + '/' + ('0' + Math.floor(n / 100) % 100).slice(-2) + '/' + Math.floor(n / 1e4); }
function okDay_(n) { n = Number(n); if (!(n >= 20240101 && n <= today_()) || add_(n, 0) !== n) fail_('Tanggal tidak valid.'); return n; }
function bump_(c) { props_().setProperty('rev_' + c, String(Date.now()) + Math.floor(Math.random() * 1000)); }

function sheet_(def) {
  var sh = ss_().getSheetByName(def.sheet), n = def.cols.length;
  if (!sh) {
    sh = ss_().insertSheet(def.sheet, ss_().getSheets().length);
    if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
    def.cols.forEach(function (c, i) { sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat(c[2] === 'n' ? '0' : '@'); });
    sh.getRange(1, 1, 1, n).setNumberFormat('@').setValues([def.cols.map(function (c) { return c[1]; })]).setFontWeight('bold').setBackground('#0B1B36').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
var SUSULAN = { 'Biaya Marketing': ['store'], 'Aktivitas CRM': ['cid', 'cat', 'ket'], 'Action Plan': ['note', 'src', 'jenis', 'rca'], 'MoM': ['per', 'hasil', 'why', 'm4', 'root', 'duet', 'rca'] };
/* posisi kolom dibaca dari judulnya, jadi urutan kolom boleh diubah di spreadsheet */
function head_(sh, def) {
  var w = Math.max(1, sh.getLastColumn()), h = sh.getRange(1, 1, 1, w).getValues()[0].map(function (x) { return String(x).trim().toLowerCase(); });
  def.cols.forEach(function (c) { if ((SUSULAN[def.sheet] || []).indexOf(c[0]) < 0 || h.indexOf(c[1].toLowerCase()) >= 0) return;   // kolom yang ditambahkan belakangan dibuat sendiri di sheet lama
    w++; if (sh.getMaxColumns() < w) sh.insertColumnsAfter(sh.getMaxColumns(), 1); sh.getRange(1, w, sh.getMaxRows(), 1).setNumberFormat('@'); sh.getRange(1, w, 1, 1).setValues([[c[1]]]); h.push(c[1].toLowerCase()); });
  var pos = def.cols.map(function (c) { return h.indexOf(c[1].toLowerCase()); });
  if (pos.indexOf(-1) >= 0) fail_('Judul kolom "' + def.cols[pos.indexOf(-1)][1] + '" tidak ada di sheet ' + def.sheet + '. Kembalikan judul kolomnya.');
  return { w: w, pos: pos };
}
function inCell_(v, ty) {
  if (ty === 'b') return v === true || /^(true|ya|1|benar)$/i.test(String(v));
  if (v === '' || v === null || v === undefined) return ty === 'j' ? null : '';
  if (ty === 'n') { if (typeof v === 'number') return v; var s = String(v).replace(/\s/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); return s !== '' && isFinite(s) ? Number(s) : ''; }
  if (ty === 'j') { try { return JSON.parse(v); } catch (e) { return null; } }
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, ss_().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  return String(v);
}
function outCell_(v, ty) {
  if (ty === 'b') return v === true || v === 'true' ? 'TRUE' : 'FALSE';
  if (v === null || v === undefined || v === '') return '';
  if (ty === 'n') { var n = Number(v); return isFinite(n) ? n : ''; }
  var s = ty === 'j' ? JSON.stringify(v) : String(v);
  if (s.length > 49000) fail_('Isi terlalu panjang untuk satu sel spreadsheet.');
  return /^[=+']/.test(s) ? "'" + s : s;       // tanda petik di depan: spreadsheet menyimpannya sebagai teks, bukan rumus
}
function read_(def, lastN) {
  var sh = sheet_(def), last = sh.getLastRow(); if (last < 2) return [];
  var from = lastN ? Math.max(2, last - lastN + 1) : 2, h = head_(sh, def), v = sh.getRange(from, 1, last - from + 1, h.w).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var o = {}, any = false;
    for (var c = 0; c < def.cols.length; c++) { var x = v[i][h.pos[c]]; if (x !== '' && x !== null) any = true; o[def.cols[c][0]] = inCell_(x, def.cols[c][2]); }
    if (any) { o._r = i + from; out.push(o); }
  }
  return out;
}
function line_(def, h, o) { var r = new Array(h.w).fill(''); def.cols.forEach(function (c, i) { r[h.pos[i]] = outCell_(o[c[0]], c[2]); }); return r; }
function writeAt_(def, row, o) { var sh = sheet_(def), h = head_(sh, def); sh.getRange(row, 1, 1, h.w).setValues([line_(def, h, o)]); }
function append_(def, list) {
  if (!list.length) return; var sh = sheet_(def), h = head_(sh, def), at = sh.getLastRow() + 1, need = at + list.length - 1 - sh.getMaxRows();
  if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need);
  sh.getRange(at, 1, list.length, h.w).setValues(list.map(function (o) { return line_(def, h, o); }));
}
function removeRows_(def, rows) { var sh = sheet_(def); if (!rows.length) return; if (sh.getMaxRows() - rows.length < 2) sh.insertRowsAfter(sh.getMaxRows(), 5); rows.sort(function (a, b) { return b - a; }).forEach(function (r) { sh.deleteRow(r); }); }
function strip_(o) { var r = {}; for (var k in o) if (k !== '_r') r[k] = o[k]; return r; }
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function locked_(f) { var l = LockService.getScriptLock(); l.waitLock(25000); try { var r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }

/* ---------- penyiapan ---------- */
function siapkan() { for (var k in COL) sheet_(COL[k]); [DAY, CONF, BASE, CRMB, AKQB].forEach(sheet_); var b = ss_().getSheets().filter(function (s) { return /^(Sheet|Lembar)\s?1$/i.test(s.getName()) && s.getLastRow() === 0; })[0]; if (b && ss_().getSheets().length > 1) ss_().deleteSheet(b); if (props_().getProperty('MOKA_ACCESS_TOKEN') === null && G_.props().getProperty('MOKA_ACCESS_TOKEN')) props_().setProperty('MOKA_ACCESS_TOKEN', G_.props().getProperty('MOKA_ACCESS_TOKEN')); }

/* ---------- MOKA ---------- */
function uang_(v) {
  if (v === null || v === undefined || v === '') return 0; if (typeof v === 'number') return v;
  var s = String(v).trim(), neg = /^\(.*\)$/.test(s); s = s.replace(/[()\s]|Rp|IDR/gi, ''); if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  var n = Number(s); if (!isFinite(n)) throw new Error('Nilai uang dari MOKA tidak terbaca: ' + v); return neg ? -Math.abs(n) : n;
}
/* beberapa panggilan sekaligus; 429 dan 5xx diulang sampai 4 kali. Hasil: [{ok,data,code,msg}] */
function moka_(paths) {
  var t = props_().getProperty('MOKA_ACCESS_TOKEN'); if (!t) fail_('Token MOKA belum disimpan. Buka spreadsheet, menu Tigalapan Group, Simpan token MOKA.');
  var out = new Array(paths.length), todo = paths.map(function (_, i) { return i; });
  for (var n = 0; n < 4 && todo.length; n++) {
    if (n) Utilities.sleep(1500 * Math.pow(2, n)); var next = [];
    for (var a = 0; a < todo.length; a += 8) {
      var part = todo.slice(a, a + 8), res;
      try { res = UrlFetchApp.fetchAll(part.map(function (i) { return { url: MOKA + paths[i], headers: { Authorization: 'Bearer ' + t, Accept: 'application/json' }, muteHttpExceptions: true }; })); }
      catch (e) { part.forEach(function (i) { out[i] = { ok: false, code: 0, msg: 'MOKA tidak dapat dihubungi' }; next.push(i); }); continue; }
      res.forEach(function (r, k) {
        var i = part[k], c = r.getResponseCode(), b = null; try { b = JSON.parse(r.getContentText()); } catch (e) { }
        var isi = b && typeof b === 'object' ? (has_(b, 'data') ? b.data : b) : null;    // jawaban profil tidak dibungkus "data"
        if (c === 200 && isi) { out[i] = { ok: true, data: isi }; return; }
        out[i] = { ok: false, code: c, msg: c === 401 ? 'Token MOKA ditolak atau kedaluwarsa' : c === 429 ? 'MOKA membatasi jumlah panggilan' : c === 200 ? 'Jawaban MOKA kosong' : 'MOKA HTTP ' + c };
        if (c === 429 || c >= 500 || c === 200) next.push(i);
      });
    }
    todo = next;
  }
  if (out.some(function (o) { return o.code === 401; })) fail_('Token MOKA ditolak atau kedaluwarsa. Simpan token baru lewat menu spreadsheet Tigalapan Group.');
  return out;
}
function cfg_() { var r = read_(CONF).filter(function (x) { return x.id === 'kpi'; })[0]; return r ? r.value : null; }
/* urutan toko harus sama dengan di halaman: daftar data awal, lalu toko baru dari Pengaturan */
function stores_(cfg) { var s = props_().getProperty('STORES'); if (!s) fail_('Data awal belum dimuat.'); return JSON.parse(s).concat(((cfg || {}).outlets || []).map(function (o) { return String(o.id); })); }
function brand_(cat, oid, map) { cat = String(cat || '').trim(); if (oid === GRAFIKA) return 'GRAFIKA'; if (has_(map, cat)) return map[cat]; return /MYNO/i.test(cat) ? 'MYNO' : /DEFECT|REJECT/i.test(cat) ? 'TK' : /MAMU/i.test(cat) ? 'MAMU' : 'TK'; }
function outlets_() {
  var c = CacheService.getScriptCache(), x = c.get('outlets'); if (x) return JSON.parse(x);
  var p = moka_(['/v1/profile/self'])[0]; if (!p.ok) throw new Error(p.msg); var o = moka_(['/v1/businesses/' + p.data.business_id + '/outlets'])[0]; if (!o.ok) throw new Error(o.msg);
  var L = o.data.outlets.filter(function (z) { return !z.is_deleted && !(z.end_date && new Date(z.end_date) < new Date(Date.now() - 864e5)); }).map(function (z) { return [String(z.id), z.name]; });
  c.put('outlets', JSON.stringify(L), 21600); return L;
}
function perKategori_(list) { var m = {}; list.forEach(function (r) { var k = String(r.category_name || '').trim() || 'Uncategorized', o = m[k] = m[k] || { category: k, net_sales: 0, cogs: 0, discount: 0, refund: 0, item_sold: 0 }; o.net_sales += uang_(r.net_sales); o.cogs += uang_(r.cogs); o.discount += uang_(r.discount); o.refund += uang_(r.refund); o.item_sold += Number(r.item_sold) || 0; }); return Object.keys(m).map(function (k) { return m[k]; }); }
/* satu hari penuh. Rincian item tiap toko dicocokkan dengan ringkasan resmi MOKA; hari yang tidak cocok tidak disimpan */
function ambilHari_(d) {
  var cfg = cfg_(), ST = stores_(cfg), gs = Number((cfg || {}).grafikaStart) || 20270101, map = JSON.parse(props_().getProperty('CATBRAND') || '{}'), q = 'start=' + encodeURIComponent(dmy_(d)) + '&end=' + encodeURIComponent(dmy_(d)), all = outlets_(), nm = {}; all.forEach(function (o) { nm[o[0]] = o[1]; });
  var ids = ST.filter(function (i) { return i !== GRAFIKA || d >= gs; }), sumIds = ids.concat(all.map(function (o) { return o[0]; }).filter(function (i) { return ST.indexOf(i) < 0; }));
  var it = function (i) { return '/v3/outlets/' + i + '/reports/item_sales?' + q + '&per_page=1000'; }, sm = function (i) { return '/v2/outlets/' + i + '/reports/sales_summary?' + q; };
  var res = moka_(ids.map(it).concat(sumIds.map(sm))), I = {}, S = {}; ids.forEach(function (i, k) { I[i] = res[k]; }); sumIds.forEach(function (i, k) { S[i] = res[ids.length + k]; });
  var tot = function (i) { return I[i].data.item_sales.reduce(function (a, r) { return a + uang_(r.net_sales); }, 0); }, beda = function (i) { return I[i].ok && S[i].ok ? tot(i) - uang_(S[i].data.net_sales) : null; };
  var ulang = ids.filter(function (i) { var b = beda(i); return b !== null && Math.abs(b) > TOLERANSI; });
  if (ulang.length) { Utilities.sleep(3000); var r2 = moka_(ulang.map(it).concat(ulang.map(sm))); ulang.forEach(function (i, k) { I[i] = r2[k]; S[i] = r2[ulang.length + k]; }); }
  var o = { d: d, rows: [], cat: [], nota: [], unk: [], bad: [], skip: [], diff: 0, net: 0, nt: 0, partial: d === today_() };
  ids.forEach(function (i) {
    var n = nm[i] || i, ix = ST.indexOf(i), b = beda(i); if (I[i].code === 403 && S[i].code === 403) { o.skip.push(ix); return; } if (b === null) { o.bad.push(n + ': ' + (I[i].msg || S[i].msg)); return; }
    if (Math.abs(b) > TOLERANSI && !o.partial) { o.bad.push(n + ': rincian item berbeda Rp' + Math.round(Math.abs(b)) + ' dari ringkasan MOKA'); return; } o.diff += b; var B = {};
    perKategori_(I[i].data.item_sales).forEach(function (r) { var k = BR.indexOf(brand_(r.category, i, map)), z = B[k] = B[k] || [0, 0, 0, 0, 0]; z[0] += r.net_sales; z[1] += r.cogs; z[2] += r.discount; z[3] += r.refund; z[4] += r.item_sold; o.cat.push([ix, k, r.category.replace(/\|/g, '/'), Math.round(r.net_sales), Math.round(r.cogs), r.item_sold].join('|')); });
    for (var k in B) { o.rows.push([ix, k].concat(B[k].map(Math.round)).join('|')); o.net += B[k][0]; }
    var t = Number(S[i].data.number_of_transactions) || 0; if (t) { o.nota.push(ix + '|' + t); o.nt += t; }
  });
  sumIds.slice(ids.length).forEach(function (i) { var x = S[i]; if (x.ok && uang_(x.data.net_sales)) o.unk.push([i, String(nm[i]).replace(/\|/g, '/'), uang_(x.data.net_sales)].join('|')); });
  o.diff = Math.round(o.diff); o.net = Math.round(o.net); return o;
}
function simpanHari_(o, by) { return locked_(function () { o.at = Date.now(); o.by = by; var old = read_(DAY).filter(function (x) { return x.d === o.d; })[0]; /* outlet yang langganan MOKA-nya berakhir (403) dilewati; penjualannya yang sudah tersimpan tidak ikut hilang */
  if (old && o.skip && o.skip.length) { var mine = function (t) { return o.skip.indexOf(Number(t.split('|')[0])) >= 0; }; ['rows', 'cat', 'nota'].forEach(function (k) { o[k] = o[k].concat((old[k] || []).filter(mine)); }); o.net = o.rows.reduce(function (a, t) { return a + Number(t.split('|')[2]); }, 0); }
  if (old) writeAt_(DAY, old._r, o); else append_(DAY, [o]); bump_('moka_days'); }); }
function status_(ok, msg) { var p = props_(), s = { ok: ok, msg: msg, at: Date.now() }; p.setProperty('MOKA_STATUS', JSON.stringify(s)); return s; }
/* jadwal 30 menit: hari yang belum ada, hari yang tadinya masih berjalan, hari ini, dan sekali sehari 3 hari terakhir (transaksi susulan) */
function tarikOtomatis() {
  var p = props_(), t0 = Date.now(), prev = JSON.parse(p.getProperty('MOKA_STATUS') || 'null');
  if (!p.getProperty('MOKA_ACCESS_TOKEN')) return status_(false, 'Token MOKA belum disimpan.'); if (!p.getProperty('AS_OF')) return status_(false, 'Data awal belum dimuat.');
  var td = today_(), have = {}, list = [], from = 0, rec = 0, err = '', nerr = 0, done = []; read_(DAY).forEach(function (x) { have[x.d] = x.partial ? 'p' : 'y'; });
  for (var d = add_(Number(p.getProperty('AS_OF')), 1); d <= td; d = add_(d, 1)) if (d === td || have[d] !== 'y') list.push(d);
  var deep = p.getProperty('DEEP') !== String(td) && Number(Utilities.formatDate(new Date(), TZ, 'H')) >= 4; if (deep) for (var k = 1; k <= 3; k++) { var e = add_(td, -k); if (list.indexOf(e) < 0) list.push(e); }
  list.sort(function (a, b) { return a - b; });
  for (var i = 0; i < list.length; i++) {
    if (Date.now() - t0 > 240000) { err = err || 'Sisa hari dilanjutkan pada jadwal berikutnya.'; break; }
    try { var o = ambilHari_(list[i]); if (o.bad.length) { nerr += o.bad.length; err = o.bad[0]; continue; } simpanHari_(o, 'Otomatis'); rec += o.rows.length; done.push(list[i]); } catch (x) { nerr++; err = String(x.message || x).slice(0, 200); if (/Token MOKA/.test(err)) break; }
  }
  if (deep && !nerr) p.setProperty('DEEP', String(td));
  var full = done.filter(function (x) { return x !== td; });
  if ((nerr && (!prev || prev.msg !== err)) || full.length) locked_(function () { append_(COL.sync_logs, [{ id: newId_(), by: 'Otomatis', at: Date.now(), from: list[0], to: list[list.length - 1], status: !nerr ? 'Sukses' : done.length ? 'Sebagian' : 'Gagal', records: rec, failed: nerr, diff: 0, error: nerr ? err : '' }]); bump_('sync_logs'); });
  var hasil = status_(!nerr, nerr ? err : done.length + ' hari ditarik, ' + rec + ' baris.');
  if (Date.now() - t0 < 150000) crmOtomatis_(false);
  if (Date.now() - t0 < 200000) akqOtomatis_(false);
  if (Date.now() - t0 < 200000) try { hpTarik_(t0 + 280000); } catch (e) { props_().setProperty('HP_STATUS', JSON.stringify({ at: Date.now(), galat: String(e.message || e).slice(0, 160) })); }
  return hasil;
}

/* ---------- CRM: belanja pelanggan per bulan dan catatan follow-up tim ----------
   Sumber 1: spreadsheet data direksi (tab Pelanggan, Pelanggan_Bulanan, Pelanggan_Berjalan), diisi dari MOKA setiap subuh.
   Sumber 2: spreadsheet follow-up tim CRM. Keduanya hanya dibaca.
   Nomor WhatsApp member: dari daftar pelanggan MOKA, dilengkapi sheet tim. Hanya dikirim ke peran yang boleh mencatat FU. */
var CRM_MULAI = '2025-11', TOP_LAIN = 60;
function sumber_() { var r = read_(CONF).filter(function (x) { return x.id === 'sumber'; })[0]; return r && r.value || {}; }
function idSheet_(t) { var m = String(t || '').match(/[-\w]{25,}/); return m ? m[0] : ''; }
function blob_(key, isi, def) { def = def || CRMB; var old = read_(def).filter(function (x) { return x.key === key; }).map(function (x) { return x._r; }), L = []; for (var i = 0, n = 0; i < isi.length || !n; i += 45000) L.push({ key: key, part: n++, isi: '~' + isi.slice(i, i + 45000) }); append_(def, L); removeRows_(def, old); }
function blobs_(def) { var R = {}; read_(def || CRMB).forEach(function (x) { (R[x.key] = R[x.key] || [])[x.part] = x.isi.slice(1); }); for (var k in R) R[k] = R[k].join(''); return R; }
function kunci_(n) { return String(n || '').toLowerCase().replace(/^\s*(mk|mbr|rt)\s*[\d.,\s]*/, '').replace(/[^a-z0-9]/g, ''); }
function bln_(v) { return Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, TZ, 'yyyy-MM') : String(v).trim().slice(0, 7); }
/* deretan baris per bulan, supaya hanya bulan yang berubah yang dibaca ulang */
function deret_(sh) { var n = sh ? sh.getLastRow() - 1 : 0, o = {}; if (n < 1) return o; var v = sh.getRange(2, 1, n, 1).getValues(), p = null; for (var i = 0; i < n; i++) { var m = bln_(v[i][0]); if (!/^\d{4}-\d\d$/.test(m)) { p = null; continue; } if (m !== p) (o[m] = o[m] || []).push([i + 2, 0]); o[m][o[m].length - 1][1]++; p = m; } return o; }
function isiBulan_(sh, runs) { var L = []; (runs || []).forEach(function (r) { L = L.concat(sh.getRange(r[0], 1, r[1], 7).getValues()); }); return L; }
function jumlah_(L) { return L.reduce(function (a, r) { return a + uang_(r[4]); }, 0); }
/* agg = semua pelanggan yang belanja; ag2 = hanya yang terdaftar sebelum bulan itu (customer existing) */
function hitungBulan_(m, L, jenis, daftar) {
  var C = {}, O = [], to = 0, agg = {}, ag2 = {}, mi = Number(m.replace('-', '')); L.forEach(function (r) { var id = String(r[2]), o = String(r[1]), n = Number(r[3]) || 0, v = uang_(r[4]), a = Number(r[5]) || 0, b = Number(r[6]) || 0, x = C[id] = C[id] || { n: 0, v: 0, a: 99, b: 0, s: {} }; x.n += n; x.v += v; x.a = Math.min(x.a, a); x.b = Math.max(x.b, b); var z = x.s[o] = x.s[o] || [0, 0]; z[0] += v; z[1] += n; to = Math.max(to, b); });
  var lain = [], out = [], baris = function (id) { var x = C[id], t = Object.keys(x.s).sort(function (p, q) { return x.s[q][0] - x.s[p][0]; }), ix = function (o) { var k = O.indexOf(o); return k < 0 ? O.push(o) - 1 : k; }, b = [id, Math.round(x.v), x.n, x.a, x.b, ix(t[0])]; if (t.length > 1) b.push(t.map(function (o) { return [ix(o), Math.round(x.s[o][0]), x.s[o][1]].join(':'); }).join('|')); return b.join(','); };
  Object.keys(C).forEach(function (id) { var x = C[id], j = id === '0' || !id ? 'X' : jenis[id] || 'L', g = agg[j] = agg[j] || [0, 0, 0, 0]; g[0]++; g[1] += x.v; g[2] += x.n; if (x.n > 1) g[3]++; if (j !== 'X' && daftar[id] && Math.floor(daftar[id] / 100) < mi) { var e = ag2[j] = ag2[j] || [0, 0, 0, 0]; e[0]++; e[1] += x.v; e[2] += x.n; if (x.n > 1) e[3]++; } if (j === 'M') out.push(baris(id)); else if (j !== 'X' && daftar[id] && Math.floor(daftar[id] / 100) < mi) lain.push(id); });
  lain.sort(function (p, q) { return C[q].v - C[p].v; }).slice(0, TOP_LAIN).forEach(function (id) { out.push(baris(id)); }); for (var j in agg) agg[j][1] = Math.round(agg[j][1]); for (var j2 in ag2) ag2[j2][1] = Math.round(ag2[j2][1]);
  return { m: m, to: to, agg: agg, ag2: ag2, o: O, c: out.join(';') };
}
function crmPelanggan_(paksa) {
  var id = sumber_().pelanggan, p = props_(); if (!id) return 'sumber pelanggan belum diatur';
  var S = SpreadsheetApp.openById(id), B = S.getSheetByName('Pelanggan_Bulanan'), J = S.getSheetByName('Pelanggan_Berjalan'), P = S.getSheetByName('Pelanggan'); if (!B || !J || !P) fail_('Tab Pelanggan_Bulanan, Pelanggan_Berjalan, atau Pelanggan tidak ditemukan di sumber data CRM.');
  var rb = deret_(B), rj = deret_(J), sig = JSON.parse(p.getProperty('CRM_SIG2') || '{}'), cnt = function (r) { return (r || []).reduce(function (a, x) { return a + x[1]; }, 0); }, td = today_(), kini = String(td).slice(0, 4) + '-' + String(td).slice(4, 6), lalu = String(add_(Number(kini.replace('-', '') + '01'), -1)), M = {}; lalu = lalu.slice(0, 4) + '-' + lalu.slice(4, 6);
  Object.keys(rb).concat(Object.keys(rj)).forEach(function (m) { if (m >= CRM_MULAI) M[m] = cnt(rb[m]) + '/' + cnt(rj[m]) + '/v2'; });
  var segar = p.getProperty('CRM_HARI') !== String(td), list = Object.keys(M).sort().filter(function (m) { return paksa || sig[m] !== M[m] || (segar && (m === kini || m === lalu)); }); if (!list.length) return '';
  var n = P.getLastRow() - 1, v = P.getRange(2, 1, n, 6).getValues(), jenis = {}, nama = {}, daftar = {}; for (var i = 0; i < n; i++) { var c = String(v[i][0]), t = String(v[i][2]); jenis[c] = t === 'Member' ? 'M' : t === 'Retail' ? 'R' : 'L'; daftar[c] = hari_(v[i][5]); nama[c] = [String(v[i][1]).trim().slice(0, 70), String(v[i][3]), String(v[i][4])]; }
  var harian = null, baru = {}; list.forEach(function (m) {
    var b = isiBulan_(B, rb[m]), j = isiBulan_(J, rj[m]), L = b.concat(j);
    if (b.length && j.length) {      // pergantian bulan: bulan yang sama bisa sementara ada di dua tab. Dipilih yang cocok dengan penjualan harian MOKA
      harian = harian || read_(DAY); var pre = Number(m.replace('-', '')), ref = harian.filter(function (x) { return Math.floor(x.d / 100) === pre && !x.partial; }).reduce(function (a, x) { return a + (x.net || 0); }, 0);
      L = [b, j, b.concat(j)].map(function (x) { return [Math.abs(jumlah_(x) - ref), x]; }).sort(function (x, y) { return x[0] - y[0]; })[0][1];
    }
    baru[m] = hitungBulan_(m, L, jenis, daftar);
  });
  var isi = blobs_(), ids = {}; for (var k in isi) if (k.slice(0, 2) === 'm:' && !baru[k.slice(2)]) baru['=' + k] = JSON.parse(isi[k]);
  for (var q in baru) if (baru[q].c) baru[q].c.split(';').forEach(function (x) { ids[x.slice(0, x.indexOf(','))] = 1; });
  /* semua member ikut, juga yang belum belanja sejak data dimulai (ditandai 1 di ujung) */
  var N = {}, baris = function (c) { return [nama[c][0], nama[c][1], jenis[c], daftar[c], nama[c][2]]; }; Object.keys(ids).forEach(function (c) { N[c] = nama[c] ? baris(c) : ['(tanpa nama) ' + c, '', 'L']; });
  Object.keys(nama).forEach(function (c) { if (jenis[c] === 'M' && !N[c]) N[c] = baris(c).concat([1]); });
  var K = nomor_(JSON.parse(isi.kode || '{}'), N, baru);
  locked_(function () { if (K) blob_('kode', JSON.stringify(K)); list.forEach(function (m) { blob_('m:' + m, JSON.stringify(baru[m])); sig[m] = M[m]; }); blob_('nama', JSON.stringify(N)); p.setProperty('CRM_SIG2', JSON.stringify(sig)); bump_('crmx'); });
  var akhir = list.indexOf(kini) >= 0 ? Number(kini.replace('-', '')) * 100 + baru[kini].to : 0; if (akhir >= add_(td, -1) || Number(Utilities.formatDate(new Date(), TZ, 'H')) >= 12) p.setProperty('CRM_HARI', String(td));
  return list.length + ' bulan pelanggan dibaca';
}
function hari_(v) { if (Object.prototype.toString.call(v) === '[object Date]') return Number(Utilities.formatDate(v, TZ, 'yyyyMMdd')); var m = String(v || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? Number(m[1] + m[2] + m[3]) : 0; }
/* nomor tetap untuk Cust-0001 dst.: member terlama lebih dulu, lalu yang transaksinya paling banyak. Nomor yang sudah diberikan tidak pernah diubah atau dipakai ulang */
function nomor_(K, N, bulan) {
  var L = Object.keys(N).filter(function (c) { return N[c][2] === 'M' && !K[c]; }); if (!L.length) return null; var T = {}, max = 0; for (var k in K) max = Math.max(max, K[k]);
  for (var q in bulan) String(bulan[q].c || '').split(';').forEach(function (s) { var x = s.split(','), t = T[x[0]] = T[x[0]] || [0, 0]; t[0] += Number(x[2]) || 0; t[1] += Number(x[1]) || 0; });
  var z = [0, 0]; L.sort(function (a, b) { var p = T[a] || z, r = T[b] || z; return (N[a][3] || 99999999) - (N[b][3] || 99999999) || r[0] - p[0] || r[1] - p[1] || Number(a) - Number(b); }).forEach(function (c) { K[c] = ++max; }); return K;
}
var BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
function tglId_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return Number(Utilities.formatDate(v, TZ, 'yyyyMMdd'));
  var m = String(v || '').trim().toLowerCase().match(/^(\d{1,2})[\s\/.-]*([a-z]+|\d{1,2})[\s\/.-]*(\d{4})/); if (!m) return 0;
  var b = /\d/.test(m[2]) ? Number(m[2]) : BULAN.findIndex(function (x) { return x.slice(0, 3) === m[2].slice(0, 3) || (m[2].slice(0, 3) === 'nop' && x === 'november'); }) + 1; if (!(b >= 1 && b <= 12)) return 0;
  var d = Number(m[3]) * 1e4 + b * 100 + Number(m[1]); return d > 20200101 && d < 20991231 && add_(d, 0) === d ? d : 0;
}
var KET = [[/^no\s*resp|^tidak merespon/i, 'No Respon'], [/done|sudah transaksi/i, 'Done Transaksi'], [/tidak terdaftar/i, 'Nomor tidak terdaftar'], [/kompetitor/i, 'Beralih ke kompetitor'], [/sepi/i, 'Sepi orderan'], [/sesuai permintaan/i, 'Orderan sesuai permintaan'], [/kendala internal/i, 'Kendala internal'], [/kendala pelayanan/i, 'Kendala pelayanan'], [/kebutuhan beralih/i, 'Kebutuhan beralih'], [/usaha lain/i, 'Punya usaha lain'], [/konveksi sendiri/i, 'Sudah punya konveksi sendiri'], [/tutup/i, 'WS tutup'], [/kualitas/i, 'Kualitas produk'], [/ada stok/i, 'Masih ada stok'], [/cabang lain/i, 'Order di cabang lain']];
function ket_(s) { s = String(s || '').trim(); if (!s || s === '-') return 'Belum diisi'; for (var i = 0; i < KET.length; i++) if (KET[i][0].test(s)) return KET[i][1]; return 'Lainnya'; }
function tanpaHp_(s) { return String(s || '').trim().replace(/\s+/g, ' ').replace(/\+?\d[\d\s.-]{7,}\d/g, '[nomor disembunyikan]').slice(0, 240); }
function crmFu_() {
  var S = sumber_().fu || [], rows = [], ada = {}, kembar = {}, dbl = 0, rusak = 0, nm = {}, hpx = {}; if (!S.length) return 'sumber follow-up belum diatur';
  var N = JSON.parse(blobs_().nama || '{}'); [0, 1].forEach(function (lama) { var kini = {}; Object.keys(N).forEach(function (c) { if (N[c][2] === 'M' && (N[c][5] || 0) === lama) { var k = kunci_(N[c][0]); if (k && !(lama && has_(nm, k) && !has_(kini, k))) { nm[k] = has_(kini, k) ? '' : c; kini[k] = 1; } } }); });
  var tabs = []; S.forEach(function (id) { SpreadsheetApp.openById(id).getSheets().forEach(function (sh) { var n = sh.getName().trim(); if (/^DONE FU/i.test(n)) tabs.push([0, sh, '']); else if (/^SLEEPING CUSTOMER/i.test(n)) tabs.push([1, sh, 'S']); else if (/^LIST FU/i.test(n) && !sh.isSheetHidden()) tabs.push([2, sh, '']); }); });
  tabs.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (t) {
    var sh = t[1], last = sh.getLastRow(), w = sh.getLastColumn(); if (last < 2) return; var v = sh.getRange(1, 1, last, w).getValues(), h = -1, H; for (var i = 0; i < Math.min(6, last); i++) { H = v[i].map(function (x) { return String(x).trim().toLowerCase(); }); if (H.indexOf('nama customer') >= 0 && H.indexOf('tanggal fu') >= 0) { h = i; break; } } if (h < 0) return;
    var ix = function (re) { for (var i = 0; i < H.length; i++) if (re.test(H[i])) return i; return -1; }, c = { d: ix(/^tanggal fu$/), k: ix(/^kategori$/), s: ix(/^cabang$|^kota$/), p: ix(/^pj$/), n: ix(/^nama customer$/), r: ix(/^(respon|feedback)/), g: ix(/^kategori feedback$/), h: ix(/^no hp|^telepon|^phone/) };
    for (var j = h + 1; j < last; j++) {
      var q = v[j], g = function (k) { return c[k] < 0 ? '' : q[c[k]]; }, n = String(g('n')).trim(), isi = String(g('g')).trim() || String(g('r')).trim(); if (!n || (!g('d') && !isi)) continue; if (!isi && t[0]) continue;
      var d = tglId_(g('d')), K = kunci_(n), hp = hp_(g('h')); if (hp && nm[K] && (!hpx[nm[K]] || d > hpx[nm[K]][1])) hpx[nm[K]] = [hp, d]; var kat = t[2] || (/sleep/i.test(g('k')) ? 'S' : /unrep/i.test(g('k')) ? 'U' : /churn/i.test(g('k')) ? 'C' : ''), res = tanpaHp_(g('r')), ke = ket_(g('g') || g('r')), s = [d, K, kat, ke, res].join('|'); if (has_(kembar, s)) { dbl++; continue; } if (t[0] === 2 && has_(ada, K + d)) continue; kembar[s] = 1; ada[K + d] = 1; if (!d) rusak++;
      rows.push([d, kat, String(g('s')).trim().slice(0, 24), String(g('p')).trim().slice(0, 30), nm[K] ? '' : n.slice(0, 70), ke, res.toLowerCase().replace(/[^a-z]/g, '') === ke.toLowerCase().replace(/[^a-z]/g, '') ? '' : res, nm[K] || '']);
    }
  });
  for (var z in hpx) hpx[z] = hpx[z][0]; var hs = JSON.stringify(hpx), hg = sha_(hs); if (props_().getProperty('CRM_HPX') !== hg) locked_(function () { blob_('hpx', hs); props_().setProperty('CRM_HPX', hg); });
  rows.sort(function (a, b) { return b[0] - a[0]; }); var isi = JSON.stringify({ dbl: dbl, rusak: rusak, rows: rows }), sg = sha_(isi), p = props_(); if (p.getProperty('CRM_FU') === sg) return '';
  locked_(function () { blob_('fu', isi); p.setProperty('CRM_FU', sg); bump_('crmx'); }); return rows.length + ' catatan follow-up dibaca';
}
function crmOtomatis_(paksa) {
  var m = [], ok = true; [function () { return crmPelanggan_(paksa); }, crmFu_].forEach(function (f, i) { try { var x = f(); if (x) m.push(x); } catch (e) { ok = false; m.push((i ? 'Catatan follow-up: ' : 'Data pelanggan: ') + String(e.message || e).slice(0, 160)); } });
  var s = { ok: ok, msg: m.join('; ') || 'Tidak ada perubahan', at: Date.now() }; props_().setProperty('CRM_STATUS', JSON.stringify(s)); return s;
}
function hp_(s) { s = String(s || '').split(/[\/,;|]/)[0].replace(/\D/g, '').replace(/^0+/, '0'); if (s.charAt(0) === '0') s = '62' + s.slice(1); else if (s.charAt(0) === '8') s = '62' + s; s = s.replace(/^620+/, '62'); return /^628\d{7,11}$/.test(s) ? s : ''; }
/* nomor member dari daftar pelanggan MOKA: satu putaran sehari, dicicil paling banyak 8 halaman sekaligus sampai batas waktu, dilanjutkan pada jadwal berikutnya */
var HP_HAL = 500;
function hpTarik_(batas) {
  var p = props_(), td = String(today_()); if (p.getProperty('HP_HARI') === td) return ''; var B = blobs_(), N = JSON.parse(B.nama || '{}'), H = JSON.parse(B.hp || '{}'), asal = JSON.stringify(H), hal = Number(p.getProperty('HP_NEXT')) || 1, baca = 0, habis = false, galat = '';
  var pr = moka_(['/v1/profile/self'])[0], biz = pr.ok && pr.data.business_id; if (!biz) galat = pr.msg || 'Profil MOKA tidak terbaca';
  /* bila MOKA menolak, jumlah halaman sekaligus dikurangi separuh; halaman yang gagal sendirian dilewati, tiga kali berturut-turut berarti berhenti */
  var lebar = 8, gagal = 0, lompat = Number(p.getProperty('HP_LOMPAT')) || 0; if (hal === 1) lompat = 0;
  while (!habis && !galat && Date.now() < batas) {
    var no = []; for (var x = 0; x < lebar; x++) no.push(hal + x); var R = moka_(no.map(function (n) { return '/v1/businesses/' + biz + '/customers?per_page=' + HP_HAL + '&page=' + n; }));
    for (var i = 0; i < R.length; i++) {
      if (!R[i].ok) { if (lebar > 1) { lebar = lebar / 2; break; } if (++gagal >= 3) { galat = R[i].msg; hal -= 2; lompat -= 2; break; } lompat++; hal++; continue; }
      var L = R[i].data.customers || []; baca += L.length; gagal = 0;
      L.forEach(function (c) { var id = String(c.id), n = N[id]; if (!n || n[2] !== 'M' || c.is_deleted) return; var h = hp_(c.phone); if (h) H[id] = h; }); hal++;
      if (!L.length || R[i].data.completed) { habis = true; break; }
    }
  }
  var isi = JSON.stringify(H); locked_(function () { if (isi !== asal) blob_('hp', isi); if (habis) { p.setProperty('HP_HARI', td); p.deleteProperty('HP_NEXT'); p.deleteProperty('HP_LOMPAT'); } else { p.setProperty('HP_NEXT', String(hal)); p.setProperty('HP_LOMPAT', String(lompat)); } p.setProperty('HP_STATUS', JSON.stringify({ at: Date.now(), n: Object.keys(H).length, baca: baca, hal: hal, lompat: lompat, selesai: habis, galat: galat })); });
  return Object.keys(H).length + ' nomor';
}
function crmHp_(u) { need_(u, WRITE.crm); var B = blobs_(), a = JSON.parse(B.hpx || '{}'), b = JSON.parse(B.hp || '{}'); for (var k in b) a[k] = b[k]; return { hp: a, info: JSON.parse(props_().getProperty('HP_STATUS') || 'null') }; }
function crm_(u) { need_(u, READ.customers2026); var B = blobs_(), o = { rev: props_().getProperty('rev_crmx') || '1', nama: B.nama || '{}', kode: B.kode || '{}', fu: B.fu || 'null', bulan: [] }; Object.keys(B).sort().forEach(function (k) { if (k.slice(0, 2) === 'm:') o.bulan.push(B[k]); }); return o; }

/* ---------- Customer Acquisition: spreadsheet CUSTOMER BARU tim Sales, hanya dibaca ----------
   Tab yang dikenali: "B2B 2026", "Data 2025" (rekap B2B tim), "B2C 2026", dan tahun lain dengan pola nama yang sama.
   Kolom dicari dari judulnya. Email, telepon, tanggal lahir, alamat, Instagram, dan foto tidak disimpan. Telepon dan email hanya dipakai untuk mencocokkan baris. */
var AKQ_KOL = { bln: /^bulan$/, tgl: /^(timestamp|tanggal)$/, tipe: /pelanggan baru atau pernah/, ch: /darimana anda mengenal/, jenis: /^jenis usaha/, su: /^status usaha/, sk: /^status anda/, nama: /^nama lengkap/, ush: /^nama usaha/, hp: /nomor telepon/, em: /^email/, prov: /provinsi/, kota: /^kota$|kota\/kabupaten/, skala: /^skala kebutuhan/, butuh: /^mayoritas kebutuhan/, sebab: /paling berpengaruh/, acc: /^keterangan( pendaftaran)?$/, fu: /^keterangan fu$/, t1: /^transaksi pertama$/, tt: /^total transaksi di bulan pertama$|^tra\w+ bulan pertama$/, ck: /^total check/, st: /^store order$/ };
var PROV = /\b(sulawesi|kalimantan|papua|maluku|jawa|sumatera|nusa tenggara)\s+(selatan|utara|tengah|tenggara|barat daya|barat|timur|pegunungan)\b|\b(gorontalo|papua|maluku|bali|jakarta|banten|yogyakarta|riau|jambi|bengkulu|lampung|aceh)\b/i;
function rapi_(s, n) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' ').slice(0, n || 60); }
function tanpaEm_(s) { return rapi_(tanpaHp_(String(s || '').replace(/\S+@\S+\.\w+/g, ''))); }
function rupiah_(v) { return typeof v === 'number' ? v : Number(String(v || '').replace(/,\d{1,2}$/, '').replace(/[^\d-]/g, '')) || 0; }
function blnTeks_(v, th) { if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, TZ, 'yyyy-MM'); var m = String(v || '').trim().toLowerCase().match(/^([a-z]+)\s*(\d{4})?$/); if (!m) return ''; var b = BULAN.indexOf(m[1]) + 1, y = m[2] || th; return b && y ? y + '-' + ('0' + b).slice(-2) : ''; }
function judul_(sh, w) { return sh.getRange(1, 1, 1, w).getValues()[0].map(function (x) { return String(x).trim().replace(/\s+/g, ' ').toLowerCase(); }); }
function kol_(H, re) { for (var i = 0; i < H.length; i++) if (re.test(H[i])) return i; return -1; }
function akqTab_(S, re) { return S.getSheets().map(function (sh) { var m = sh.getName().trim().match(re); return m && [Number(m[1]), sh]; }).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; }); }
function akqBaca_(sh) {
  var n = sh.getLastRow() - 1, w = sh.getLastColumn(); if (n < 1) return []; var H = judul_(sh, w), c = {}, v = sh.getRange(2, 1, n, w).getValues(); for (var k in AKQ_KOL) c[k] = kol_(H, AKQ_KOL[k]);
  if (c.bln < 0 || c.ch < 0 || c.tt < 0 || c.nama < 0) fail_('Judul kolom di tab ' + sh.getName() + ' berubah, tidak bisa dibaca.');
  return v.map(function (r) { var o = {}; for (var k in c) o[k] = c[k] < 0 ? '' : r[c[k]]; o.m = blnTeks_(o.bln); o.hp = hp_(o.hp); o.em = String(o.em || '').trim().toLowerCase(); return o; }).filter(function (o) { return o.m && (o.em || rapi_(o.nama)); });
}
function akqB2b_(S) {
  var D = akqTab_(S, /^data (\d{4})$/i).map(function (t) { return [t[0], akqBaca_(t[1]), 1]; }), B = akqTab_(S, /^b2b (\d{4})$/i).map(function (t) { return [t[0], akqBaca_(t[1]), 0]; }), src = {}, idx = {};
  if (!B.length) fail_('Tab B2B tidak ditemukan di spreadsheet customer baru.');
  /* satu bulan diambil dari satu tab: rekap tim (Data), lalu tab B2B tahun itu, lalu tab B2B lain */
  B.concat(D).forEach(function (t) { t[1].forEach(function (o) { var p = t[2] ? 3 : String(t[0]) === o.m.slice(0, 4) ? 2 : 1, x = src[o.m]; if (!x || p > x[0]) src[o.m] = x = [p, t]; }); });
  B.slice().reverse().forEach(function (t) { t[1].forEach(function (o) { [o.em && 'e' + o.em, o.hp && 'h' + o.hp].forEach(function (k) { if (k) (idx[k] = idx[k] || []).push(o); }); }); });
  var out = [], lihat = {}, kosong = 0; Object.keys(src).sort().forEach(function (m) { var t = src[m][1]; t[1].filter(function (o) { return o.m === m; }).forEach(function (o) {
    if (t[2]) (idx['e' + o.em] || []).concat(idx['h' + o.hp] || []).filter(function (z) { return Math.abs((Number(z.m.slice(0, 4)) - Number(m.slice(0, 4))) * 12 + Number(z.m.slice(5)) - Number(m.slice(5))) <= 1; }).forEach(function (z) { ['tipe', 'jenis', 'su', 'sk', 'prov', 'kota', 'skala', 'butuh', 'sebab', 'acc', 'fu', 't1', 'ck'].forEach(function (k) { if (o[k] === '' || o[k] == null) o[k] = z[k]; }); });
    var pv = String(o.prov || '').match(PROV), tipe = /baru/i.test(o.tipe) && !/pernah/i.test(o.tipe) ? 1 : /pernah/i.test(o.tipe) ? 0 : -1, tt = Math.round(rupiah_(o.tt)), ak = String(o.acc || '').trim(), g = 0;
    [o.em && 'e' + o.em, o.hp && 'h' + o.hp].forEach(function (k) { if (!k) return; if (lihat[k]) g = g || lihat[k]; else lihat[k] = out.length + 1; }); if (tt > 0 && !rapi_(o.st)) kosong++;
    out.push([m, Object.prototype.toString.call(o.tgl) === '[object Date]' ? Number(Utilities.formatDate(o.tgl, TZ, 'yyyyMMdd')) : tglId_(o.tgl), tipe, rapi_(o.ch, 90), rapi_(o.jenis), rapi_(o.su), rapi_(o.sk), pv ? rapi_(pv[0]) : '', rapi_(o.kota, 40), rapi_(o.skala, 30), rapi_(o.butuh, 90), rapi_(o.st, 40), rapi_(o.sebab, 60), /tidak|not/i.test(ak) ? 0 : /acc/i.test(ak) || t[2] ? 1 : -1, tanpaHp_(String(o.fu || '').replace(/\S+@\S+\.\w+/g, '')), t[2] && !o.t1 ? null : Math.round(rupiah_(o.t1)), tt, t[2] && !o.ck ? null : Number(o.ck) || 0, g, t[2], tanpaEm_(o.nama), tanpaEm_(o.ush)]); }); });
  return { rows: out, kosong: kosong };
}
function akqB2c_(S) {
  var A = {}, top = [], th = {}, ganda = 0, T = akqTab_(S, /^b2c (\d{4})$/i); if (!T.length) fail_('Tab B2C tidak ditemukan di spreadsheet customer baru.');
  T.forEach(function (t) {
    var sh = t[1], n = sh.getLastRow() - 1; if (n < 1) return; var H = judul_(sh, sh.getLastColumn()), c = { m: kol_(H, /^month$|^bulan/), nama: kol_(H, /^name$|^nama/), hp: kol_(H, /^phone$/), st: kol_(H, /^store$/), o: kol_(H, /of orders$/), bl: kol_(H, /^amount this month$/), lf: kol_(H, /^amount lifetime$/) };
    if (c.m < 0 || c.bl < 0 || c.lf < 0) fail_('Judul kolom di tab ' + sh.getName() + ' berubah, tidak bisa dibaca.'); var w = Math.max(c.m, c.nama, c.hp, c.st, c.o, c.bl, c.lf) + 1, v = sh.getRange(2, 1, n, w).getValues(), isi = 0, hp = {}; v.forEach(function (r) { if (rupiah_(r[c.bl]) > 0) isi++; });
    var life = isi < n / 2; th[t[0]] = life ? 'L' : 'B';      // tahun yang belanja bulan pertamanya tidak diisi tim: hanya jumlah customer yang bisa dibandingkan
    v.forEach(function (r) { var m = blnTeks_(r[c.m], t[0]); if (!m) return; var s = c.st < 0 ? '' : rapi_(r[c.st], 40), x = rupiah_(r[life ? c.lf : c.bl]), od = Number(r[c.o]) || 0, k = m + '|' + s, a = A[k] = A[k] || [m, s, 0, 0, 0, 0, 0], h = hp_(String(r[c.hp])); if (h) { if (hp[h]) ganda++; hp[h] = 1; }
      a[2]++; if (x > 0) { a[3]++; a[4] += x; a[5] += od; if (od > 1) a[6]++; if (!life) top.push([m, s, rapi_(r[c.nama], 70), od, Math.round(x)]); } });
  });
  var ak = Object.keys(th).sort().filter(function (y) { return th[y] === 'B'; }).pop(); top = top.filter(function (x) { return x[0].slice(0, 4) === ak; }).sort(function (a, b) { return b[4] - a[4]; }).slice(0, 300);
  return { th: th, ganda: ganda, agg: Object.keys(A).sort().map(function (k) { A[k][4] = Math.round(A[k][4]); return A[k]; }), top: top };
}
function akqOtomatis_(paksa) {
  var p = props_(), L = sumber_().akuisisi || [], m = [], ok = true; if (!L.length) return { ok: false, msg: 'sumber customer baru belum diatur', at: Date.now() };
  try {
    L.forEach(function (id, i) {
      var S = SpreadsheetApp.openById(id), simpan = function (k, o) { var isi = JSON.stringify(o), g = sha_(isi); if (p.getProperty('AKQ_' + k + i) === g) return; locked_(function () { blob_(k + ':' + i, isi, AKQB); p.setProperty('AKQ_' + k + i, g); bump_('akq'); }); m.push((k === 'b' ? 'B2B' : 'B2C') + ' diperbarui'); };
      simpan('b', akqB2b_(S));
      var sg = today_() + '|' + akqTab_(S, /^b2c (\d{4})$/i).map(function (t) { return t[0] + ':' + t[1].getLastRow(); }).join(','); if (!paksa && p.getProperty('AKQ_SIG' + i) === sg) return; simpan('c', akqB2c_(S)); p.setProperty('AKQ_SIG' + i, sg);
    });
  } catch (e) { ok = false; m.push(String(e.message || e).slice(0, 200)); }
  var s = { ok: ok, msg: m.join('; ') || 'Tidak ada perubahan', at: Date.now() }; p.setProperty('AKQ_STATUS', JSON.stringify(s)); return s;
}
/* nama pelanggan hanya dikirim ke peran yang boleh membuka data pelanggan */
function akq_(u) {
  need_(u, READ.akq); var B = blobs_(AKQB), nm = READ.customers2026.indexOf(u.role) >= 0, o = { rev: props_().getProperty('rev_akq') || '1', nama: nm, b: [], c: [] };
  Object.keys(B).sort().forEach(function (k) { var x = JSON.parse(B[k]); if (k.charAt(0) === 'b') { if (!nm) x.rows.forEach(function (r) { r[14] = ''; r[20] = ''; r[21] = ''; }); o.b.push(x); } else { if (!nm) x.top = []; o.c.push(x); } }); return o;
}

/* login ditangani di Code.gs */
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function users_() { return G_.users().filter(function (x) { return G_.boleh(x, 'sm'); }).map(userSm_); }
function pub_(u) { return { id: u.id, name: u.name, role: u.role }; }

/* ---------- audit trail: ditulis server, tidak bisa dilewati dari browser ---------- */
function log_(u, act, coll, sum) { append_(COL.audit, [{ id: newId_(), by: u.id, at: Date.now(), act: act, coll: coll, sum: String(sum || '').slice(0, 400) }]); bump_('audit'); }
function ringkas_(coll, o) { return { leads: o.name, customers: o.name, crm: o.customer + ', ' + o.type, campaigns: o.name, expenses: o.campaign + ', Rp' + o.amount + ', ' + o.status, actions: o.kpi + ': ' + o.action, mom: 'MoM ' + (o.no > 1000 ? 'D-' + (o.no - 1000) : o.no) + ': ' + (o.action || o.issue), rca: 'RCA ' + o.no + ': ' + o.problem, alokasi: 'No ' + o.no + ': brand ' + (o.brand || '-') + ', store ' + (o.store || '-') }[coll] || ''; }
function beda_(def, a, b) { return def.cols.map(function (c) { var k = c[0]; if (c[2] === 'j') return JSON.stringify(a[k]) === JSON.stringify(b[k]) ? null : c[1].replace(' (JSON)', '') + ' diubah'; return k === 'at' || k === 'by' || String(a[k]) === String(b[k]) ? null : c[1] + ': ' + String(a[k]).slice(0, 40) + ' → ' + String(b[k]).slice(0, 40); }).filter(Boolean).join('; '); }

/* ---------- baca & tulis ---------- */
function phone_(p) { var s = String(p || '').replace(/\D/g, ''); if (s.indexOf('62') === 0) s = s.slice(2); return s.replace(/^0+/, ''); }
function samar_(v) { v = String(v || ''); return v ? '•••' + v.slice(-3) : ''; }
function data_(q, u) {
  var P = props_().getProperties(), known = q.revs || {}, R = {}, out = {};
  Object.keys(COL).concat(['config', 'moka_days', 'users', 'base', 'crmx', 'akq']).forEach(function (c) { if (READ[c] && READ[c].indexOf(u.role) < 0) return; R[c] = P['rev_' + c] || '1'; });
  Object.keys(R).forEach(function (c) {
    if (String(known[c]) === R[c] || c === 'base' || c === 'crmx' || c === 'akq') return;
    if (c === 'config') { out.config = cfg_(); return; }
    if (c === 'users') return;
    if (c === 'moka_days') { var min = add_(today_(), -HARI_KATEGORI), since = Number(q.mat) || 0; out.moka_days = read_(DAY).filter(function (x) { return x.at > since; }).map(function (x) { var o = strip_(x); if (o.d < min) delete o.cat; delete o.nt; delete o.net; return o; }); return; }
    var L = read_(COL[c], c === 'audit' || c === 'sync_logs' ? 200 : 0).map(strip_);
    if (u.role === 'bod') L.forEach(function (o) { ['contact', 'phone', 'email'].forEach(function (k) { if (o[k]) o[k] = samar_(o[k]); }); });
    out[c] = L;
  });
  var res = { revs: R, data: out, me: pub_(u), moka: JSON.parse(P.MOKA_STATUS || 'null'), crm: R.crmx ? JSON.parse(P.CRM_STATUS || 'null') : null, akq: JSON.parse(P.AKQ_STATUS || 'null'), token: !!P.MOKA_ACCESS_TOKEN, siap: !!P.AS_OF };
  if (READ.audit.indexOf(u.role) >= 0 && known.users !== R.users) { var U = users_(); res.names = {}; U.forEach(function (x) { res.names[x.id] = x.name; });  }
  return res;
}
function base_(u) {
  var R = {}, o = {}; read_(BASE).forEach(function (x) { if (READ[x.key] && READ[x.key].indexOf(u.role) < 0) return; (R[x.key] = R[x.key] || [])[x.part] = x.isi.slice(1); });
  KEYS.forEach(function (k) { if (R[k]) o[k] = R[k].join(''); }); return { rev: props_().getProperty('rev_base') || '1', isi: o };
}
function seed_(q, u) {
  need_(u, ['admin']); if (KEYS.indexOf(q.key) < 0) fail_('Jenis data awal tidak dikenal.'); var j; try { j = JSON.parse(q.isi); } catch (e) { fail_('File data awal rusak.'); }
  var p = props_();
  if (q.key === 'facts') { if (!Array.isArray(j.rows) || !/^\d{4}-\d\d-\d\d$/.test(j.asOf)) fail_('Data penjualan tidak sesuai format.'); }
  if (q.key === 'ref') { if (!Array.isArray(j.stores) || !j.catBrand || !j.t27) fail_('Data referensi tidak sesuai format.'); }
  var old = read_(BASE).filter(function (x) { return x.key === q.key; }).map(function (x) { return x._r; }), L = []; for (var i = 0, n = 0; i < q.isi.length; i += 45000) L.push({ key: q.key, part: n++, isi: '~' + q.isi.slice(i, i + 45000) });
  append_(BASE, L); removeRows_(BASE, old);
  if (q.key === 'facts') p.setProperty('AS_OF', j.asOf.replace(/-/g, '')); if (q.key === 'ref') { p.setProperty('STORES', JSON.stringify(j.stores.map(function (s) { return s.id; }))); p.setProperty('CATBRAND', JSON.stringify(j.catBrand)); }
  bump_('base'); log_(u, 'Muat', 'data awal', q.key + ', ' + Math.round(q.isi.length / 1024) + ' KB'); return { ok: 1 };
}
function putCfg_(v, u) {
  need_(u, WRITE.config); if (!v || typeof v !== 'object' || !v.w || !v.rev) fail_('Pengaturan tidak lengkap.');
  var w = 0; for (var k in v.w) w += Number(v.w[k]); if (Math.abs(w - 100) > .01) fail_('Total bobot KPI harus 100%.'); for (var b in v.rev) if (!(Number(v.rev[b]) >= 0)) fail_('Target revenue tidak valid.');
  var old = read_(CONF).filter(function (x) { return x.id === 'kpi'; })[0], o0 = ((old || {}).value || {}).outlets || [], o1 = v.outlets || []; if (o1.some(function (o) { return !/^\d{4,12}$/.test(String(o.id)); })) fail_('ID outlet harus angka.');
  for (var i = 0; i < Math.min(o0.length, o1.length); i++) if (String(o0[i].id) !== String(o1[i].id)) fail_('Urutan toko baru berubah. Muat ulang halaman.');
  if (old) writeAt_(CONF, old._r, { id: 'kpi', value: v }); else append_(CONF, [{ id: 'kpi', value: v }]); bump_('config');
  var a = (old || {}).value || {}, ch = Object.keys(v).filter(function (k) { return JSON.stringify(a[k]) !== JSON.stringify(v[k]); }).map(function (k) { return k + (['rev', 'gp', 'opex', 'portion', 'w', 'outlets'].indexOf(k) >= 0 ? ': ' + JSON.stringify(a[k] === undefined ? null : a[k]).slice(0, 90) + ' → ' + JSON.stringify(v[k]).slice(0, 90) : ''); });
  log_(u, 'Ubah', 'pengaturan', ch.join('; ') || 'tidak ada perubahan'); return { doc: v };
}
function put_(q, u) {
  var coll = String(q.coll), id = String(q.id || ''), set = q.data || {}; if (coll === 'config') return putCfg_(set, u);
  var def = COL[coll]; if (!def || coll === 'audit') fail_('Jenis data tidak dikenal.'); need_(u, WRITE[coll]); if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) fail_('ID tidak valid.');
  var L = coll === 'sync_logs' ? [] : read_(def), old = L.filter(function (o) { return o.id === id; })[0] || null, o = {};
  if (q.edit && !old) fail_('Data ini sudah dihapus pengguna lain.');
  def.cols.forEach(function (c) { var k = c[0], v = has_(set, k) ? set[k] : old ? old[k] : ''; if (c[2] === 'n') { if (v !== '' && v !== null && !isFinite(Number(v))) fail_(c[1] + ' harus angka.'); v = v === '' || v === null ? '' : Number(v); if (v < 0 && k !== 'diff') fail_(c[1] + ' tidak boleh negatif.'); } else if (c[2] === 'j') { if (typeof v !== 'object') v = null; if (JSON.stringify(v).length > 40000) fail_(c[1].replace(' (JSON)', '') + ' terlalu panjang.'); } else v = String(v === null || v === undefined ? '' : v).slice(0, 4000); o[k] = v; });
  o.id = id; o.by = u.id; o.at = Date.now();
  /* nomor diberikan server supaya dua orang tidak mendapat nomor yang sama. MoM 1-1000 = nomor di sheet Excel tim, di atas 1000 = dicatat di dashboard (tampil D-01) */
  if (!old && (coll === 'rca' || (coll === 'mom' && !(o.no > 0 && o.no <= 1000)))) o.no = L.reduce(function (a, x) { return Math.max(a, Number(x.no) || 0); }, coll === 'mom' ? 1000 : 0) + 1;
  if (coll === 'expenses' && APPROVER.indexOf(u.role) < 0) { if (o.status !== 'Diajukan') fail_('Hanya Manager atau Admin yang bisa menyetujui biaya.'); if (old && old.status !== 'Diajukan') fail_('Biaya yang sudah diproses tidak bisa diubah.'); }
  if (coll === 'leads' || coll === 'customers') {
    var by = (cfg_() || {}).uniq || 'phone', key = function (x) { return by === 'phone' ? phone_(coll === 'leads' ? x.contact : x.phone) : by === 'email' ? String(x.email || '').toLowerCase() : String(x.name || '').trim().toLowerCase(); }, kk = key(o);
    if (kk && L.some(function (x) { return x.id !== id && key(x) === kk; })) fail_('Sudah ada pelanggan dengan data unik yang sama.');
  }
  if (old) writeAt_(def, old._r, o); else append_(def, [o]); bump_(coll); if (coll !== 'sync_logs') log_(u, old ? 'Ubah' : 'Tambah', coll, ringkas_(coll, o) + (old ? ' | ' + beda_(def, old, o) : '')); return { doc: o };
}
/* brand dan store untuk banyak pengajuan sekaligus. Hanya untuk Alokasi Biaya, nilai biaya tidak bisa diubah dari sini */
function banyak_(q, u) {
  if (q.coll !== 'alokasi') fail_('Jenis data tidak dikenal.'); need_(u, WRITE.alokasi); var def = COL.alokasi, R = q.rows || [], X = q.hapus || [];
  if (!Array.isArray(R) || !Array.isArray(X) || R.length + X.length < 1 || R.length + X.length > 500) fail_('Jumlah baris tidak valid.');
  var ok = function (i) { return /^reg-\d{1,6}$/.test(String(i)); }; if (!X.every(ok) || !R.every(function (o) { return o && ok(o.id) && (o.brand || o.store); })) fail_('Data tidak lengkap.');
  var L = read_(def), M = {}; L.forEach(function (o) { M[o.id] = strip_(o); }); X.forEach(function (i) { delete M[i]; });
  R.forEach(function (o) { M[o.id] = { id: o.id, no: Number(String(o.id).slice(4)), name: String(o.name || '').slice(0, 300), brand: String(o.brand || '').slice(0, 1000), store: String(o.store || '').slice(0, 1000), by: u.id, at: Date.now() }; });
  var N = Object.keys(M).map(function (k) { return M[k]; }).sort(function (a, b) { return a.no - b.no; }), sh = sheet_(def), h = head_(sh, def), last = sh.getLastRow(), kurang = N.length + 1 - sh.getMaxRows();
  if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
  if (N.length) sh.getRange(2, 1, N.length, h.w).setValues(N.map(function (o) { return line_(def, h, o); }));
  if (last - 1 > N.length) sh.getRange(N.length + 2, 1, last - 1 - N.length, h.w).clearContent();   // sisa baris lama dikosongkan setelah yang baru tertulis
  bump_('alokasi');
  var a = R[0], sama = function (k) { return R.every(function (o) { return o[k] === a[k]; }) ? a[k] || '-' : 'beragam'; }, no = function (Y) { return Y.map(function (i) { return i.slice(4); }).join(', '); };
  if (R.length) log_(u, 'Ubah', 'alokasi', R.length + ' pengajuan: brand ' + sama('brand') + ', store ' + sama('store') + ' | No ' + no(R.map(function (o) { return o.id; })));
  if (X.length) log_(u, 'Hapus', 'alokasi', X.length + ' pengajuan dikembalikan ke isi sheet | No ' + no(X)); return { docs: N };
}
function del_(q, u) {
  var def = COL[q.coll]; if (!def || q.coll === 'audit' || q.coll === 'sync_logs') fail_('Jenis data tidak dikenal.'); need_(u, WRITE[q.coll]); var o = read_(def).filter(function (x) { return x.id === q.id; })[0]; if (!o) return { ok: 1 };
  if (q.coll === 'expenses' && APPROVER.indexOf(u.role) < 0 && o.status !== 'Diajukan') fail_('Biaya yang sudah diproses tidak bisa dihapus.');
  removeRows_(def, [o._r]); catatHapus_('sm', def.sheet, String(o.id)); bump_(q.coll); log_(u, 'Hapus', q.coll, ringkas_(q.coll, o)); return { ok: 1 };
}
function tarik_(q, u) { need_(u, ['admin', 'manager']); var o = ambilHari_(okDay_(q.d)); if (!o.bad.length) simpanHari_(o, u.id); return { rows: o.rows, bad: o.bad, diff: o.diff }; }
function kategori_(q) {
  var a = okDay_(q.dari), b = okDay_(q.sampai), id = String(q.outlet); if (a > b) fail_('Tanggal tidak valid.'); if (stores_(cfg_()).indexOf(id) < 0) fail_('Toko tidak dikenal.');
  var r = moka_(['/v3/outlets/' + id + '/reports/item_sales?start=' + encodeURIComponent(dmy_(a)) + '&end=' + encodeURIComponent(dmy_(b)) + '&per_page=1000'])[0]; if (!r.ok) fail_(r.msg);
  var L = perKategori_(r.data.item_sales); return { rows_total: L.length, rows: L, errors: [] };
}

/* ---------- pintu masuk modul: u sudah diperiksa di Code.gs ---------- */
function handle(q, u) {
  if (q.a === 'data') return data_(q, u);
  if (q.a === 'base') return base_(u);
  if (q.a === 'crm') return crm_(u);
  if (q.a === 'crmHp') return crmHp_(u);
  if (q.a === 'akq') return akq_(u);
  if (q.a === 'akqSegar') { need_(u, ['admin', 'manager', 'sales', 'marketing', 'crm']); return akqOtomatis_(true); }
  if (q.a === 'crmSegar') { need_(u, ['admin', 'manager', 'crm']); return crmOtomatis_(false); }
  if (q.a === 'tarik') return tarik_(q, u);
  if (q.a === 'kategori') return kategori_(q);
  if (q.a === 'put') return locked_(function () { return put_(q, u); });
  if (q.a === 'banyak') return locked_(function () { return banyak_(q, u); });
  if (q.a === 'del') return locked_(function () { return del_(q, u); });
  if (q.a === 'seed') return locked_(function () { return seed_(q, u); });
  fail_('Permintaan tidak dikenal.');
}

/* ---------- salinan dari Dashboard Sales & Marketing lama (hanya dibaca) ---------- */
function isiAwal_() {
  var R = blobs_(BASE), p = props_(); if (!R.facts || !R.ref) return; var f = JSON.parse(R.facts), j = JSON.parse(R.ref);
  p.setProperty('AS_OF', f.asOf.replace(/-/g, '')); p.setProperty('STORES', JSON.stringify(j.stores.map(function (s) { return s.id; }))); p.setProperty('CATBRAND', JSON.stringify(j.catBrand));
}
function salin(paksa) {
  var t = berubah_('ss_sm', paksa); if (!t) return ''; var src = bukaLama_('ss_sm'), n = 0, p = props_(), st = function (k) { p.setProperty(k, JSON.stringify({ ok: true, msg: 'Disalin dari Dashboard Sales & Marketing', at: Date.now() })); };
  var s = function (def, cara, key, coll, f) { var a = salinSheet_({ src: src, mod: 'sm', def: def, cara: cara, key: key, sheet: sheet_, ubah: function () { bump_(coll); if (f) f(); } }); if (a) n++; return a; };
  s(BASE, 'cermin', ['key'], 'base', isiAwal_); s(CONF, 'gabung', ['id'], 'config'); s(DAY, 'cermin', ['d'], 'moka_days'); s(CRMB, 'cermin', ['key'], 'crmx', function () { st('CRM_STATUS'); }); s(AKQB, 'cermin', ['key'], 'akq', function () { st('AKQ_STATUS'); });
  for (var c in COL) if (c !== 'audit') s(COL[c], c === 'sync_logs' ? 'cermin' : 'gabung', ['id'], c);
  if (!p.getProperty('AUDIT_LAMA')) { s(COL.audit, 'gabung', ['id'], 'audit'); p.setProperty('AUDIT_LAMA', '1'); }
  var L = read_(DAY), a = L.reduce(function (x, y) { return Math.max(x, y.at || 0); }, 0); p.setProperty('MOKA_STATUS', JSON.stringify({ ok: true, msg: 'Disalin dari Dashboard Sales & Marketing', at: a || Date.now() }));
  G_.props().setProperty('waktu.ss_sm', t); return n ? n + ' sheet diperbarui' : '';
}
function tarik() { var s = tarikOtomatis(); if (!s.ok) throw new Error(s.msg); return s.msg; }
/* bahan hitung KPI departemen, dibaca langsung dari database modul ini */
function bahan() { var B = blobs_(BASE); if (!B.facts || !B.ref) return null; return { facts: JSON.parse(B.facts), ref: JSON.parse(B.ref), reg: B.register2026 ? JSON.parse(B.register2026) : null, days: read_(DAY), biaya: read_(COL.expenses), alokasi: read_(COL.alokasi), grafika: GRAFIKA }; }
/* satu hari penjualan untuk layar Direksi, SCM, dan Commercial */
function hari(d) { var x = read_(DAY).filter(function (r) { return r.d === d && Array.isArray(r.rows); })[0]; if (!x) return null; return { at: x.at, rows: x.rows, nota: x.nota || [], cat: x.cat || [], toko: JSON.parse(props_().getProperty('STORES') || '[]') }; }
function target27() { try { var R = blobs_(BASE).ref; return R ? JSON.parse(R).t27 || null : null; } catch (e) { return null; } }

return { handle: handle, siapkan: siapkan, salin: salin, tarik: tarik, target27: target27, bahan: bahan, hari: hari };
})({ users: function () { return users_(); }, boleh: function (u, d) { return boleh_(u, d); }, props: function () { return props_(); } });
