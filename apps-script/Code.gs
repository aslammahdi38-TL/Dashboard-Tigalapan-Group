/**
 * Dashboard Tigalapan Group: server.
 * Satu pintu masuk untuk semua departemen: login, hak akses, database, dan penyalin data.
 * Token MOKA dan kunci Mini ERP hanya disimpan di Script Properties, tidak pernah dikirim ke browser.
 * Dashboard lama (Direksi, Produksi, Sales & Marketing) hanya DIBACA. Tidak ada satu pun fungsi di sini yang menulis ke sana.
 */
var TZ = 'Asia/Makassar', APP = 'Dashboard Tigalapan Group';
var DEPT = { direksi: 'Direksi', produksi: 'Produksi', scm: 'Supply Chain', sm: 'Sales & Marketing', commercial: 'Commercial', mamu: 'MAMU', hrga: 'HCGA', fat: 'Finance & Accounting', ms: 'Management Support' };
var LEVEL = ['admin', 'direksi', 'manager', 'staff', 'viewer'];
var PERAN_SM = ['sales', 'marketing', 'crm'];

/* ---------- struktur sheet: [field, judul kolom, tipe]  s=teks n=angka b=ya/tidak j=JSON ---------- */
var AK = [['by', 'Diisi Oleh', 's'], ['at', 'Waktu Simpan', 'n']];
var COL = {
  kpi: { sheet: 'KPI Departemen', cols: [['id', 'ID', 's'], ['dept', 'Departemen', 's'], ['th', 'Tahun', 'n'], ['urut', 'Urutan', 'n'], ['name', 'Nama KPI', 's'], ['unit', 'Satuan', 's'], ['dir', 'Arah', 's'], ['target', 'Target', 'n'], ['weight', 'Bobot Persen', 'n'], ['desc', 'Rumus atau Sumber', 's']].concat(AK, [['persp', 'Perspektif', 's', 1], ['agg', 'Cara Akumulasi', 's', 1], ['pola', 'Target Kumulatif per Bulan (JSON)', 'j', 1], ['oto', 'Sumber Otomatis', 's', 1], ['butuh', 'Data yang Dibutuhkan', 's', 1], ['owner', 'Pemilik Data', 's', 1]]) },
  kpiv: { sheet: 'Nilai KPI', cols: [['id', 'ID', 's'], ['kpi', 'ID KPI', 's'], ['dept', 'Departemen', 's'], ['m', 'Bulan', 's'], ['val', 'Nilai Aktual', 'n'], ['note', 'Catatan', 's']].concat(AK, [['num', 'Pembilang', 'n', 1], ['den', 'Penyebut', 'n', 1]]) },
  mom: { sheet: 'MoM dan Action Plan', cols: [['id', 'ID', 's'], ['no', 'No', 'n'], ['dept', 'Departemen', 's'], ['date', 'Tanggal Meeting', 's'], ['meet', 'Jenis Meeting', 's'], ['topik', 'KPI atau Topik', 's'], ['issue', 'Issue atau Pembahasan', 's'], ['root', 'Akar Masalah', 's'], ['arah', 'Arahan atau Keputusan', 's'], ['action', 'Action Plan', 's'], ['pic', 'PIC', 's'], ['due', 'Tenggat', 's'], ['status', 'Status', 's'], ['done', 'Tanggal Selesai', 's'], ['note', 'Update Terakhir', 's']].concat(AK, [['part', 'Bagian', 's', 1], ['per', 'Periode', 's', 1], ['hasil', 'Hasil KPI', 's', 1], ['why', 'Analisa Why', 's', 1], ['m4', 'Kategori 4M+1E', 's', 1], ['duet', 'Tenggat Tertulis', 's', 1], ['src', 'Sumber', 's', 1]]) },
  proposal: { sheet: 'Proposal', cols: [['id', 'id', 's'], ['tgl', 'tanggal_masuk', 's'], ['departemen', 'departemen', 's'], ['judul', 'judul', 's'], ['ket', 'keterangan', 's'], ['pengaju', 'pengaju', 's'], ['nilai', 'nilai_rp', 'n'], ['link', 'link_dokumen', 's'], ['prio', 'prioritas', 's'], ['status', 'status', 's'], ['tglk', 'tanggal_keputusan', 's'], ['catatan', 'catatan_direktur', 's'], ['putus', 'diputuskan_oleh', 's'], ['by', 'diinput_oleh', 's'], ['file', 'file_id', 's'], ['fnama', 'file_nama', 's'], ['ttd', 'file_ttd_id', 's']] }
};
var AUDIT = { sheet: 'Audit Trail', cols: [['at', 'Waktu', 's'], ['by', 'User', 's'], ['act', 'Aksi', 's'], ['data', 'Data', 's'], ['sum', 'Ringkasan', 's']] };
var USERS = { sheet: 'Pengguna', cols: [['id', 'Username', 's'], ['name', 'Nama', 's'], ['level', 'Tingkat', 's'], ['dept', 'Departemen', 's'], ['peran', 'Peran Sales & Marketing', 's'], ['pic', 'Kode PIC Produksi', 's'], ['active', 'Aktif', 'b'], ['created', 'Dibuat', 's']] };
var SUMBER = { sheet: 'Sumber Data', cols: [['id', 'Kunci', 's'], ['value', 'Isi', 's'], ['ket', 'Keterangan', 's']] };
var LOGS = { sheet: 'Log Sinkron', cols: [['at', 'Waktu', 's'], ['bagian', 'Bagian', 's'], ['ok', 'Berhasil', 'b'], ['msg', 'Hasil', 's']] };
var HAPUS = { sheet: 'Catatan Hapus', cols: [['mod', 'Modul', 's'], ['sheet', 'Sheet', 's'], ['id', 'Kunci', 's'], ['at', 'Waktu', 's']] };

/* ---------- utilitas ---------- */
var _ss = null;
function ss_() { return _ss = _ss || SpreadsheetApp.getActiveSpreadsheet(); }
function props_() { return PropertiesService.getScriptProperties(); }
/* properti modul diberi awalan sendiri supaya tidak saling menimpa */
function propsAwalan_(a) {
  var p = PropertiesService.getScriptProperties();
  return { getProperty: function (k) { return p.getProperty(a + k); }, setProperty: function (k, v) { p.setProperty(a + k, v); return this; }, deleteProperty: function (k) { p.deleteProperty(a + k); return this; },
    getProperties: function () { var x = p.getProperties(), r = {}; for (var k in x) if (k.indexOf(a) === 0) r[k.slice(a.length)] = x[k]; return r; } };
}
function fail_(m) { var e = new Error(m); e.user = true; throw e; }
function has_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function now_() { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
function today_() { return now_().slice(0, 10); }
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function bump_(c) { props_().setProperty('rev_' + c, String(Date.now()) + Math.floor(Math.random() * 1000)); }
function locked_(f) { var l = LockService.getScriptLock(); l.waitLock(25000); try { var r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }
function strip_(o) { var r = {}; for (var k in o) if (k !== '_r') r[k] = o[k]; return r; }
function tell_(m) { try { SpreadsheetApp.getUi().alert(m); } catch (e) { console.log(m); } }

function sheet_(def) {
  var sh = ss_().getSheetByName(def.sheet), n = def.cols.length;
  if (!sh) {
    sh = ss_().insertSheet(def.sheet, ss_().getSheets().length);
    if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
    def.cols.forEach(function (c, i) { sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat(c[2] === 'n' ? 'General' : '@'); });
    sh.getRange(1, 1, 1, n).setNumberFormat('@').setValues([def.cols.map(function (c) { return c[1]; })]).setFontWeight('bold').setBackground('#393939').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
/* posisi kolom dibaca dari judulnya, jadi urutan kolom boleh diubah di spreadsheet */
function head_(sh, def) {
  var w = Math.max(1, sh.getLastColumn()), h = sh.getRange(1, 1, 1, w).getValues()[0].map(function (x) { return String(x).trim().toLowerCase(); });
  /* kolom tambahan (penanda ke-4 = 1) dibuat sendiri di ujung kanan bila sheet-nya dibuat oleh versi sebelumnya */
  def.cols.forEach(function (c) { if (!c[3] || h.indexOf(c[1].toLowerCase()) >= 0) return; w = h.length + 1; if (sh.getMaxColumns() < w) sh.insertColumnsAfter(sh.getMaxColumns(), 1); sh.getRange(1, w, sh.getMaxRows(), 1).setNumberFormat(c[2] === 'n' ? 'General' : '@'); sh.getRange(1, w, 1, 1).setNumberFormat('@').setValues([[c[1]]]).setFontWeight('bold').setBackground('#393939').setFontColor('#ffffff'); h.push(c[1].toLowerCase()); });
  var pos = def.cols.map(function (c) { return h.indexOf(c[1].toLowerCase()); });
  if (pos.indexOf(-1) >= 0) fail_('Judul kolom "' + def.cols[pos.indexOf(-1)][1] + '" tidak ada di sheet ' + def.sheet + '. Kembalikan judul kolomnya.');
  return { w: w, pos: pos };
}
function inCell_(v, ty) {
  if (ty === 'b') return v === true || /^(true|ya|1|benar)$/i.test(String(v));
  if (v === '' || v === null || v === undefined) return ty === 'j' ? null : '';
  if (ty === 'n') { if (typeof v === 'number') return v; var s = String(v).replace(/\s/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); return s !== '' && isFinite(s) ? Number(s) : ''; }
  if (ty === 'j') { try { return JSON.parse(v); } catch (e) { return null; } }
  if (Object.prototype.toString.call(v) === '[object Date]') { var d = Utilities.formatDate(v, TZ, "yyyy-MM-dd'T'HH:mm"); return /T00:00$/.test(d) ? d.slice(0, 10) : d.replace('T', ' '); }
  return String(v);
}
function aman_(v) { return typeof v === 'string' && /^[=+']/.test(v) ? "'" + v : v; }
function outCell_(v, ty) {
  if (ty === 'b') return v === true || v === 'true' ? 'TRUE' : 'FALSE';
  if (v === null || v === undefined || v === '') return '';
  if (ty === 'n') { var n = Number(v); return isFinite(n) ? n : ''; }
  var s = ty === 'j' ? JSON.stringify(v) : String(v);
  if (s.length > 49000) fail_('Isi terlalu panjang untuk satu sel spreadsheet.');
  return aman_(s);       // tanda petik di depan: spreadsheet menyimpannya sebagai teks, bukan rumus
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
function removeRow_(def, row) { var sh = sheet_(def); if (sh.getMaxRows() < 4) sh.insertRowsAfter(sh.getMaxRows(), 5); sh.deleteRow(row); }
function audit_(u, act, data, sum) { append_(AUDIT, [{ at: now_(), by: u.id, act: act, data: data, sum: String(sum || '').slice(0, 600) }]); }
function sumber_(k) { var r = read_(SUMBER).filter(function (x) { return x.id === k; })[0]; return r ? String(r.value).trim() : ''; }

/* ---------- menu spreadsheet & penyiapan ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tigalapan Group').addItem('1. Siapkan database', 'siapkan').addItem('2. Simpan token MOKA', 'simpanTokenMoka').addItem('3. Simpan kunci Mini ERP', 'simpanKunciErp')
    .addSeparator().addItem('Salin data sekarang', 'salinSekarang').addItem('Lihat kode aktivasi admin', 'lihatKode').addToUi();
}
function onEdit(e) { try { var n = e.range.getSheet().getName(); for (var c in COL) if (COL[c].sheet === n) bump_(c); if (n === USERS.sheet) lupaUser_(); } catch (x) { } }
function siapkan() {
  var kode = locked_(function () {
    var p = props_(); try { ss_().setSpreadsheetTimeZone(TZ); } catch (e) { }
    for (var k in COL) sheet_(COL[k]); [AUDIT, USERS, SUMBER, LOGS, HAPUS].forEach(sheet_);
    /* database tiap departemen berupa spreadsheet sendiri, dibuat di folder yang sama */
    [['prd.DB', 'Database Produksi (Tigalapan Group)'], ['sm.DB', 'Database Sales & Marketing (Tigalapan Group)']].forEach(function (x) {
      if (!p.getProperty(x[0])) { var s = SpreadsheetApp.create(x[1]); s.setSpreadsheetTimeZone(TZ); p.setProperty(x[0], s.getId()); }
    });
    SM.siapkan(); PRD.siapkan();
    if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
    if (!p.getProperty('ADMIN_READY') && !p.getProperty('SETUP_CODE')) p.setProperty('SETUP_CODE', Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase());
    ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'jadwal') ScriptApp.deleteTrigger(t); });
    ScriptApp.newTrigger('jadwal').timeBased().everyMinutes(30).create();
    return p.getProperty('SETUP_CODE');
  });
  var h = sinkron_(true, 240000);
  tell_('Database siap.\n\n' + h.map(function (x) { return (x.ok ? 'OK  ' : 'GAGAL  ') + x.bagian + ': ' + x.msg; }).join('\n') + (kode ? '\n\nKode aktivasi admin: ' + kode : ''));
}
function lihatKode() { var c = props_().getProperty('SETUP_CODE'); tell_(c ? 'Kode aktivasi admin: ' + c : 'Admin sudah dibuat. Kode tidak berlaku lagi.'); }
function simpanTokenMoka() {
  var ui = SpreadsheetApp.getUi(), r = ui.prompt('Token MOKA', 'Tempel access token MOKA. Token disimpan di Script Properties dan tidak tampil di sheet.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return; var t = r.getResponseText().trim().replace(/^Bearer\s+/i, ''); if (!t) return ui.alert('Token kosong, tidak ada yang disimpan.');
  var x = UrlFetchApp.fetch('https://api.mokapos.com/v1/profile/self', { headers: { Authorization: 'Bearer ' + t, Accept: 'application/json' }, muteHttpExceptions: true });
  if (x.getResponseCode() !== 200) return ui.alert('MOKA menolak token ini (HTTP ' + x.getResponseCode() + '). Token lama tidak diubah.');
  props_().setProperty('MOKA_ACCESS_TOKEN', t); propsAwalan_('sm.').setProperty('MOKA_ACCESS_TOKEN', t); ui.alert('Token diterima MOKA dan sudah disimpan.');
}
function simpanKunciErp() {
  var ui = SpreadsheetApp.getUi(), r = ui.prompt('Kunci Mini ERP', 'Tempel kunci API kinerja vendor. Kunci disimpan di Script Properties, tidak tampil di sheet. Kunci ini baru dipakai setelah sumber Produksi diganti ke "Langsung Mini ERP".', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return; var k = r.getResponseText().trim(); if (!k) return ui.alert('Kunci kosong, tidak ada yang disimpan.');
  propsAwalan_('prd.').setProperty('ERP_API_KEY', k); ui.alert('Kunci sudah disimpan.');
}
function salinSekarang() { var h = sinkron_(true, 300000); tell_(h.map(function (x) { return (x.ok ? 'OK  ' : 'GAGAL  ') + x.bagian + ': ' + x.msg; }).join('\n')); }

/* ---------- sinkron: dashboard lama -> database baru, satu arah ---------- */
function jadwal() { sinkron_(false, 270000); }
function sinkron_(paksa, batas) {
  var c = CacheService.getScriptCache(); if (c.get('sinkron_jalan')) return [{ ok: true, bagian: 'Sinkron', msg: 'sedang berjalan di permintaan lain' }]; c.put('sinkron_jalan', '1', 330);
  var t0 = Date.now(), p = props_(), out = [], prev = JSON.parse(p.getProperty('SINKRON') || '{}');
  try {
    [['sm', 'Sales & Marketing', function () { return p.getProperty('sumber.sm') === 'langsung' ? SM.tarik() : SM.salin(paksa); }],
     ['dir', 'Direksi, SCM, Commercial', function () { return DIR.salin(paksa, t0 + batas); }],
     ['prd', 'Produksi', function () { return p.getProperty('sumber.prd') === 'langsung' ? PRD.tarik() : PRD.salin(paksa); }],
     ['prop', 'Proposal', function () { return salinProposal_(); }],
     ['kpi', 'KPI departemen', function () { return KPI.hitung(paksa); }]].forEach(function (x) {
      var s = { ok: true, bagian: x[1], msg: '', at: now_() };
      if (Date.now() - t0 > batas) { s.ok = false; s.msg = 'waktu habis, dilanjutkan pada jadwal berikutnya'; }
      else try { s.msg = x[2]() || 'tidak ada perubahan'; } catch (e) { s.ok = false; s.msg = String(e.message || e).slice(0, 300); console.error(e && e.stack || e); }
      var q = prev[x[0]] || {}; if (s.msg !== 'tidak ada perubahan' && (!s.ok ? q.msg !== s.msg : true)) append_(LOGS, [{ at: s.at, bagian: s.bagian, ok: s.ok, msg: s.msg }]);
      prev[x[0]] = { ok: s.ok, msg: s.msg, at: s.at, sukses: s.ok ? s.at : q.sukses || '' }; out.push(s);
    });
    prev.at = Date.now(); prev.ms = Date.now() - t0; p.setProperty('SINKRON', JSON.stringify(prev)); rapikan_(LOGS, 1500); DIR.hangatkan(t0 + batas);
  } finally { c.remove('sinkron_jalan'); }
  return out;
}
function rapikan_(def, maks) { var sh = sheet_(def), n = sh.getLastRow() - 1; if (n > maks + 300) sh.deleteRows(2, n - maks); }
function md5_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s, Utilities.Charset.UTF_8)); }

/* Menyalin satu sheet. src = spreadsheet lama (hanya dibaca), dst = sheet baru.
   cermin : isi dibuat sama persis bila sumbernya berubah.
   gabung : baris baru dan perubahan dari sumber ikut masuk, tetapi baris yang sudah diubah atau dihapus di dashboard baru tidak ditimpa.
            Penandanya kolom "Jejak Salin": berisi sidik baris sumber, dan kosong begitu baris itu disimpan dari dashboard baru. */
var JEJAK = 'Jejak Salin';
function salinSheet_(o) {
  var s = o.src.getSheetByName(o.def.sheet); if (!s) return 0; var ls = s.getLastRow(), ws = s.getLastColumn(); if (ls < 1 || ws < 1) return 0;
  var A = s.getRange(1, 1, ls, ws).getValues(), hs = A[0].map(function (x) { return String(x).trim().toLowerCase(); });
  var fmt = function (v) { if (Object.prototype.toString.call(v) !== '[object Date]') return v; var d = Utilities.formatDate(v, TZ, "yyyy-MM-dd'T'HH:mm:ss"); return /T00:00:00$/.test(d) ? d.slice(0, 10) : o.def.sheet === 'Proposal' ? d.slice(0, 16).replace('T', ' ') : d; };
  var ambil = o.def.cols.map(function (c) { return hs.indexOf(c[1].toLowerCase()); }), wajib = ambil[0]; if (wajib < 0) throw new Error('Kolom "' + o.def.cols[0][1] + '" tidak ada di sheet ' + o.def.sheet + ' sumber');
  var B = A.slice(1).map(function (r) { return ambil.map(function (i) { return i < 0 ? '' : fmt(r[i]); }); }).filter(function (r) { return r.some(function (x) { return x !== '' && x !== null; }); });
  var P = props_(), kp = 'sidik.' + o.mod + '.' + o.def.sheet, sidik = md5_(JSON.stringify(B)); if (P.getProperty(kp) === sidik) return 0;
  var d = o.sheet(o.def), n = locked_(function () {
    var w = Math.max(d.getLastColumn(), 1), H = d.getRange(1, 1, 1, w).getValues()[0].map(function (x) { return String(x).trim().toLowerCase(); }), ld = d.getLastRow();
    var ke = o.def.cols.map(function (c) { var i = H.indexOf(c[1].toLowerCase()); if (i < 0) throw new Error('Kolom "' + c[1] + '" tidak ada di sheet ' + o.def.sheet + ' database baru'); return i; });
    if (o.cara === 'cermin') { var M = B.map(function (r) { var x = new Array(w).fill(''); r.forEach(function (v, i) { x[ke[i]] = aman_(v); }); return x; }); tulisSemua_(d, M, w, ld); return M.length || 1; }
    var j = H.indexOf(JEJAK.toLowerCase()); if (j < 0) { j = w++; if (d.getMaxColumns() < w) d.insertColumnsAfter(d.getMaxColumns(), 1); d.getRange(1, w, d.getMaxRows(), 1).setNumberFormat('@'); d.getRange(1, w, 1, 1).setValues([[JEJAK]]); }
    var kunci = o.key.map(function (k) { for (var i = 0; i < o.def.cols.length; i++) if (o.def.cols[i][0] === k) return i; }), kS = function (r) { return kunci.map(function (i) { return String(r[i]); }).join('|'); }, kD = function (r) { return kunci.map(function (i) { return String(fmt(r[ke[i]])); }).join('|'); };
    var cur = ld > 1 ? d.getRange(2, 1, ld - 1, w).getValues().filter(function (r) { return r.some(function (x) { return x !== '' && x !== null; }); }) : [], at = {}; cur.forEach(function (r, i) { at[kD(r)] = i; });
    var buang = {}; read_(HAPUS).forEach(function (x) { if (x.mod === o.mod && x.sheet === o.def.sheet) buang[x.id] = 1; });
    var ada = {}, ubah = 0, baris = function (r, sd) { var x = new Array(w).fill(''); r.forEach(function (v, i) { x[ke[i]] = v; }); x[j] = sd; return x; };
    B.forEach(function (r) { var k = kS(r), sd = md5_(JSON.stringify(r)); if (ada[k]) return; ada[k] = 1; if (has_(at, k)) { var c = cur[at[k]]; if (c[j] && c[j] !== sd) { cur[at[k]] = baris(r, sd); ubah++; } } else if (!buang[k]) { cur.push(baris(r, sd)); ubah++; } });
    var sisa = cur.filter(function (r) { return !(r[j] && !ada[kD(r)]); }); ubah += cur.length - sisa.length;
    if (ubah) tulisSemua_(d, sisa.map(function (r) { return r.map(function (v) { return aman_(fmt(v)); }); }), w, ld); return ubah;
  });
  P.setProperty(kp, sidik); if (n && o.ubah) o.ubah(); return n;
}
function tulisSemua_(d, M, w, lama) {
  var kurang = M.length + 1 - d.getMaxRows(); if (kurang > 0) d.insertRowsAfter(d.getMaxRows(), kurang);
  for (var i = 0; i < M.length; i += 2000) { var P = M.slice(i, i + 2000); d.getRange(i + 2, 1, P.length, w).setValues(P); }
  if (lama - 1 > M.length) d.getRange(M.length + 2, 1, lama - 1 - M.length, w).clearContent();   // sisa baris lama dikosongkan setelah yang baru tertulis
}
/* baris hasil salinan yang dihapus di dashboard baru dicatat, supaya tidak muncul lagi pada salinan berikutnya */
function catatHapus_(mod, sheet, id) { append_(HAPUS, [{ mod: mod, sheet: sheet, id: id, at: now_() }]); }
function bukaLama_(k) { var id = sumber_(k); if (!id) throw new Error('ID "' + k + '" belum diisi di sheet Sumber Data'); return SpreadsheetApp.openById(id); }
function berubah_(k, paksa) { var id = sumber_(k); if (!id) throw new Error('ID "' + k + '" belum diisi di sheet Sumber Data'); var t = String(DriveApp.getFileById(id).getLastUpdated().getTime()), p = props_(); if (!paksa && p.getProperty('waktu.' + k) === t) return null; return t; }
function salinProposal_() {
  var n = salinSheet_({ src: bukaLama_('ss_direksi'), mod: 'grup', def: COL.proposal, cara: 'gabung', key: ['id'], sheet: sheet_, ubah: function () { bump_('proposal'); } });
  return n ? n + ' proposal diperbarui' : '';
}

/* ---------- login ---------- */
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function mac_(s) { return hex_(Utilities.computeHmacSha256Signature(s, props_().getProperty('SECRET'), Utilities.Charset.UTF_8)); }
function uname_(u) { u = String(u || '').trim().toLowerCase(); if (!/^[a-z0-9._-]{3,40}$/.test(u)) fail_('Username 3 sampai 40 karakter: huruf, angka, titik, garis bawah, atau strip.'); return u; }
function cred_(u) { var c = props_().getProperty('pw_' + u); return c ? JSON.parse(c) : null; }
function setCred_(u, salt, dk) { if (!/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{64}$/.test(dk)) fail_('Data password tidak valid.'); var c = cred_(u); props_().setProperty('pw_' + u, JSON.stringify({ s: salt, h: sha_(salt + dk + props_().getProperty('SECRET')), v: (c ? c.v : 0) + 1 })); }
var _us = null;
/* daftar pengguna dibaca di setiap permintaan, jadi disimpan di cache dan dikosongkan setiap kali ada perubahan */
function users_() { if (_us) return _us; var c = CacheService.getScriptCache(), t = c.get('pengguna'); if (t) return _us = JSON.parse(t); _us = read_(USERS); try { c.put('pengguna', JSON.stringify(_us), 600); } catch (e) { } return _us; }
function lupaUser_() { _us = null; CacheService.getScriptCache().remove('pengguna'); }
function user_(u) { return users_().filter(function (x) { return x.id === u; })[0] || null; }
function token_(u, long) { var c = cred_(u), b = Utilities.base64EncodeWebSafe(JSON.stringify({ u: u, v: c.v, e: Date.now() + (long ? 30 * 864e5 : 12 * 36e5) })); return b + '.' + mac_(b); }
function auth_(t) {
  var p = String(t || '').split('.'); if (p.length !== 2 || mac_(p[0]) !== p[1]) fail_('SESI'); var d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());
  var c = cred_(d.u); if (d.e < Date.now() || !c || c.v !== d.v) fail_('SESI'); var u = user_(d.u); if (!u || !u.active || LEVEL.indexOf(u.level) < 0) fail_('SESI'); return u;
}
function depts_(u) { return u.level === 'admin' || u.level === 'direksi' ? Object.keys(DEPT) : String(u.dept || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return DEPT[x] && x !== 'direksi'; }); }
/* KPI Sales & Marketing memuat revenue tiga brand, jadi tidak dikirim ke staff tim Sales, Marketing, dan CRM */
function bolehKpi_(u, d) { return boleh_(u, d) && !(d === 'sm' && u.level === 'staff'); }
function boleh_(u, d) { return depts_(u).indexOf(d) >= 0; }
function pub_(u) { return { id: u.id, name: u.name, level: u.level, dept: depts_(u), peran: u.peran, pic: u.pic }; }
function login_(q) {
  var u = uname_(q.user), ch = CacheService.getScriptCache(), k = 'try_' + u, n = Number(ch.get(k) || 0); if (n >= 8) fail_('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  var c = cred_(u), x = user_(u); if (!c || !x || !x.active || sha_(c.s + String(q.dk) + props_().getProperty('SECRET')) !== c.h) { ch.put(k, String(n + 1), 900); fail_('Username atau password salah.'); }
  ch.remove(k); audit_(x, 'Masuk', 'login', ''); return { token: token_(u, q.long === true), me: pub_(x), awal: dataGrup_({}, x) };
}
function aktivasi_(q) {
  var p = props_(), ch = CacheService.getScriptCache(), t = Number(ch.get('akt') || 0); if (t >= 10) fail_('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  if (p.getProperty('ADMIN_READY')) fail_('Admin sudah dibuat.'); if (!p.getProperty('SETUP_CODE') || String(q.kode || '').trim().toUpperCase() !== p.getProperty('SETUP_CODE')) { ch.put('akt', String(t + 1), 900); fail_('Kode aktivasi salah.'); }
  var id = uname_(q.user); setCred_(id, q.salt, q.dk); append_(USERS, [{ id: id, name: String(q.name || id).trim().slice(0, 60), level: 'admin', dept: '', peran: '', pic: '', active: true, created: today_() }]); lupaUser_();
  p.setProperty('ADMIN_READY', '1'); p.deleteProperty('SETUP_CODE'); audit_({ id: id }, 'Aktivasi', 'pengguna', 'Admin pertama: ' + id); return { token: token_(id, false), me: pub_(user_(id)) };
}
function admin_(u) { if (u.level !== 'admin') fail_('Hanya admin yang bisa melakukan ini.'); }
function userPut_(q, u) {
  admin_(u); lupaUser_(); var id = uname_(q.id), old = user_(id); if (LEVEL.indexOf(q.level) < 0) fail_('Tingkat akses tidak dikenal.'); if (!String(q.name || '').trim()) fail_('Nama kosong.'); if (!old && !q.dk) fail_('Password awal wajib diisi.');
  if (q.create && old) fail_('Username sudah dipakai.'); if (id === u.id && (q.level !== 'admin' || q.active === false)) fail_('Anda tidak dapat menurunkan akses atau menonaktifkan akun sendiri.');
  var D = q.level === 'admin' || q.level === 'direksi' ? [] : (q.dept || []).filter(function (x) { return DEPT[x] && x !== 'direksi'; }); if (!D.length && q.level !== 'admin' && q.level !== 'direksi') fail_('Pilih minimal satu departemen.');
  if (D.indexOf('sm') >= 0 && q.level === 'staff' && PERAN_SM.indexOf(q.peran) < 0) fail_('Pilih peran Sales & Marketing untuk staff ini.');
  var n = { id: id, name: String(q.name).trim().slice(0, 60), level: q.level, dept: D.join(','), peran: PERAN_SM.indexOf(q.peran) >= 0 ? q.peran : '', pic: String(q.pic || '').trim().slice(0, 20), active: q.active !== false, created: old ? old.created : today_() };
  if (q.dk) setCred_(id, q.salt, q.dk); if (old) writeAt_(USERS, old._r, n); else append_(USERS, [n]); lupaUser_();
  audit_(u, old ? 'Ubah' : 'Tambah', 'pengguna', id + ', ' + n.level + (n.dept ? ', ' + n.dept : '') + (n.active ? '' : ', nonaktif') + (q.dk ? ', password diatur' : '')); return { users: users_().map(strip_) };
}

/* ---------- KPI, MoM, proposal ---------- */
/* siapa boleh menulis: definisi dan target KPI hanya Admin dan Direksi; nilai bulanan dan MoM oleh departemennya */
function tulis_(u, coll, dept, old) {
  if (u.level === 'admin') return; if (!DEPT[dept]) fail_('Departemen tidak dikenal.');
  if (coll === 'kpi') { if (u.level !== 'direksi') fail_('Definisi, target, dan bobot KPI hanya bisa diubah Direksi atau Admin.'); return; }
  if (coll === 'mom' && u.level === 'direksi') return;
  if (['manager', 'staff'].indexOf(u.level) >= 0 && (coll === 'kpiv' ? bolehKpi_ : boleh_)(u, dept) && (!old || boleh_(u, old.dept))) return; fail_('Akun Anda tidak mengizinkan perubahan ini.');
}
function dataGrup_(q, u) {
  var known = q.revs || {}, P = props_().getProperties(), R = {}, out = {}, D = depts_(u), semua = u.level === 'admin' || u.level === 'direksi';
  Object.keys(COL).forEach(function (c) { R[c] = P['rev_' + c] || '1'; if (String(known[c]) === R[c]) return; var L = read_(COL[c]).map(strip_);
    out[c] = c === 'proposal' ? L.filter(function (x) { return x.judul && (semua || D.indexOf(deptTeks_(x.departemen)) >= 0); }).map(function (x) { x.dept = deptTeks_(x.departemen); x.lama = !/^PG/.test(x.id); if (!x.status) x.status = 'Menunggu'; return x; }) : L.filter(function (x) { return c === 'mom' ? D.indexOf(x.dept) >= 0 : bolehKpi_(u, x.dept); }); });
  var S = JSON.parse(P.SINKRON || '{}'); return { revs: R, data: out, me: pub_(u), sinkron: S, token: !!P.MOKA_ACCESS_TOKEN };
}
function deptTeks_(t) { t = String(t || '').toUpperCase(); return /MARKETING/.test(t) ? 'sm' : /MAMU/.test(t) ? 'mamu' : /MANAGEMENT SUPPORT/.test(t) ? 'ms' : /COMMERCIAL|OPERA/.test(t) ? 'commercial' : /SCM|SUPPLY/.test(t) ? 'scm' : /PRODUKSI/.test(t) ? 'produksi' : /HR|HC/.test(t) ? 'hrga' : /FAT|FINANCE/.test(t) ? 'fat' : 'direksi'; }
var TGL = /^\d{4}-\d\d-\d\d$/;
function put_(q, u) {
  var coll = String(q.coll), def = COL[coll], set = q.data || {}, id = String(q.id || ''); if (!def || coll === 'proposal') fail_('Jenis data tidak dikenal.');
  var L = read_(def), old = id ? L.filter(function (o) { return o.id === id; })[0] || null : null; if (id && !old && coll !== 'kpiv') fail_('Data ini sudah dihapus pengguna lain.');
  var o = {}; def.cols.forEach(function (c) { var k = c[0], v = has_(set, k) ? set[k] : old ? old[k] : ''; if (c[2] === 'n') { if (v !== '' && v !== null && !isFinite(Number(v))) fail_(c[1] + ' harus angka.'); v = v === '' || v === null ? '' : Number(v); } else if (c[2] !== 'j') v = String(v === null || v === undefined ? '' : v).trim().slice(0, 4000); o[k] = v; });
  if (coll === 'kpiv') { var K = read_(COL.kpi).filter(function (x) { return x.id === o.kpi; })[0]; if (!K) fail_('KPI tidak ditemukan.'); if (!/^\d{4}-\d\d$/.test(o.m)) fail_('Bulan tidak valid.'); o.dept = K.dept; o.id = o.kpi + '_' + o.m; o.num = o.den = ''; old = L.filter(function (x) { return x.id === o.id; })[0] || null; }
  tulis_(u, coll, o.dept, old);
  if (coll === 'kpi') { if (!o.name) fail_('Nama KPI kosong.'); if (['jumlah', 'rasio', 'rata', 'akhir'].indexOf(o.agg) < 0) o.agg = 'rata'; if (o.pola === '') o.pola = null; if (o.pola !== null && !(Array.isArray(o.pola) && o.pola.length === 12 && o.pola.every(function (x) { return x === null || (typeof x === 'number' && isFinite(x)); }))) fail_('Target kumulatif per bulan tidak valid.');
    /* target setahun berubah: pembagian per bulan ikut diskalakan */ if (old && old.pola && Number(old.target) > 0 && o.target !== old.target && JSON.stringify(o.pola) === JSON.stringify(old.pola)) o.pola = old.pola.map(function (x) { return x === null ? null : Math.round(x * o.target / old.target * 100) / 100; }); if (['naik', 'turun'].indexOf(o.dir) < 0) fail_('Arah KPI tidak valid.'); if (!(o.th >= 2026 && o.th <= 2040)) fail_('Tahun tidak valid.'); if (o.target === '' || o.weight === '' || o.weight < 0 || o.weight > 100) fail_('Target dan bobot wajib diisi, bobot 0 sampai 100.');
    var tot = L.filter(function (x) { return x.dept === o.dept && x.th === o.th && x.id !== id; }).reduce(function (a, x) { return a + (Number(x.weight) || 0); }, 0) + o.weight; if (tot > 100.001) fail_('Total bobot KPI ' + DEPT[o.dept] + ' ' + o.th + ' menjadi ' + Math.round(tot * 100) / 100 + '%. Maksimal 100%.'); }
  if (coll === 'mom') momCek_(o, old, L);
  if (!o.id) o.id = newId_(); o.by = u.id; o.at = Date.now();
  if (old) writeAt_(def, old._r, o); else append_(def, [o]); bump_(coll);
  audit_(u, old ? 'Ubah' : 'Tambah', coll, DEPT[o.dept] + ': ' + ({ kpi: o.name + ', target ' + o.target + ', bobot ' + o.weight, kpiv: o.m + ' = ' + o.val, mom: 'No ' + o.no + ' ' + (o.action || o.issue) }[coll]) + (old ? ' | ' + beda_(def, old, o) : '')); return { doc: o };
}
var ST_MOM = ['Belum mulai', 'Berjalan', 'Selesai', 'Batal'];
function momCek_(o, old, L) {
  if (o.date ? !TGL.test(o.date) : !o.per) fail_('Tanggal meeting tidak valid.'); if (o.due && !TGL.test(o.due)) fail_('Tenggat tidak valid.'); if (!o.issue && !o.action) fail_('Isi masalah atau action plan.'); if (o.status && ST_MOM.indexOf(o.status) < 0) fail_('Status tidak valid.');
  o.done = o.status !== 'Selesai' ? '' : TGL.test(o.done) ? o.done : old && old.status === 'Selesai' ? '' : today_();
  /* nomor 1001 ke atas dipakai untuk PICA dari PDCA, jadi catatan baru melanjutkan nomor MoM biasa */
  if (old) o.no = old.no; else if (!(o.no > 0) || L.some(function (x) { return x.dept === o.dept && Number(x.no) === Number(o.no); })) o.no = L.filter(function (x) { return x.dept === o.dept && x.no < 1000; }).reduce(function (a, x) { return Math.max(a, Number(x.no) || 0); }, 0) + 1;
}
/* banyak baris MoM sekaligus dari berkas Scorecard KPI. Baris dicocokkan lewat nomornya, tidak ada yang dihapus */
function momBanyak_(q, u) {
  var dept = String(q.dept), rows = q.rows || []; tulis_(u, 'mom', dept, null); if (!rows.length || rows.length > 500) fail_('Jumlah baris tidak valid.'); var L = read_(COL.mom), ada = {}, baru = 0, ubah = 0, isi = ['date', 'meet', 'part', 'topik', 'issue', 'arah', 'action', 'pic', 'due', 'duet', 'status', 'done', 'note', 'src'];
  L.forEach(function (x, i) { if (x.dept === dept && x.no < 1000) ada[x.no] = i; }); var M = L.map(strip_);
  rows.forEach(function (r) { var no = Number(r.no); if (!(no > 0 && no < 1000)) fail_('Nomor MoM tidak valid.'); var i = ada[no], old = i === undefined ? null : M[i], o = {}; COL.mom.cols.forEach(function (c) { o[c[0]] = old ? old[c[0]] : ''; }); isi.forEach(function (k) { if (has_(r, k)) o[k] = String(r[k] === null || r[k] === undefined ? '' : r[k]).trim().slice(0, 4000); }); o.dept = dept; o.no = no; if (!o.date) o.per = o.per || 'Tanggal belum diisi'; momCek_(o, old, L); o.no = no; if (r.done && o.status === 'Selesai') o.done = String(r.done); else if (o.status === 'Selesai' && !r.done) o.done = old ? old.done : ''; if (!o.id) o.id = 'mom-' + dept + '-' + (no < 10 ? '0' : '') + no; o.by = u.id; o.at = Date.now(); if (old) { M[i] = o; ubah++; } else { ada[no] = M.length; M.push(o); baru++; } });
  var sh = sheet_(COL.mom), h = head_(sh, COL.mom), lama = sh.getLastRow(); tulisSemua_(sh, M.map(function (o) { return line_(COL.mom, h, o); }), h.w, lama); bump_('mom'); audit_(u, 'Impor', 'mom', DEPT[dept] + ': ' + baru + ' baru, ' + ubah + ' diperbarui'); return { baru: baru, ubah: ubah };
}
function beda_(def, a, b) { return def.cols.map(function (c) { var k = c[0]; return k === 'at' || k === 'by' || String(a[k]) === String(b[k]) ? null : c[1] + ': ' + String(a[k]).slice(0, 40) + ' → ' + String(b[k]).slice(0, 40); }).filter(Boolean).join('; '); }
function del_(q, u) {
  var def = COL[q.coll]; if (!def || q.coll === 'proposal' || q.coll === 'kpiv') fail_('Jenis data tidak dikenal.'); var o = read_(def).filter(function (x) { return x.id === q.id; })[0]; if (!o) return { ok: 1 };
  tulis_(u, q.coll, o.dept, o); if (q.coll === 'mom' && ['admin', 'direksi', 'manager'].indexOf(u.level) < 0) fail_('Hanya Manager, Direksi, atau Admin yang bisa menghapus.');
  if (q.coll === 'kpi' && read_(COL.kpiv).some(function (x) { return x.kpi === o.id && x.val !== '' && x.by !== 'Otomatis'; })) fail_('KPI ini sudah punya nilai bulanan, jadi tidak bisa dihapus. Ubah bobotnya menjadi 0 bila tidak dipakai lagi.');
  removeRow_(def, o._r); bump_(q.coll); audit_(u, 'Hapus', q.coll, DEPT[o.dept] + ': ' + (o.name || o.issue)); return { ok: 1 };
}
/* ---- proposal: departemen mengajukan, Direksi memutuskan ---- */
var BERKAS = { 'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx' };
function folder_() { var p = props_(), f = p.getProperty('FOLDER'); if (f) return f; f = Drive.Files.create({ name: 'Dashboard Tigalapan Group (berkas)', mimeType: 'application/vnd.google-apps.folder' }).id; p.setProperty('FOLDER', f); return f; }
function simpanBerkas_(f, nama) {
  if (!BERKAS[f.type]) fail_('Berkas harus PDF, JPG, PNG, Word, Excel, atau PowerPoint.'); if (String(f.b64 || '').length > 14e6) fail_('Ukuran berkas maksimum 10 MB.'); var b = Utilities.base64Decode(f.b64), h = b.slice(0, 4).map(function (x) { return (x + 256) % 256; }).join(',');
  var ok = { 'application/pdf': '37,80,68,70', 'image/png': '137,80,78,71' }[f.type]; if (ok ? h !== ok : f.type === 'image/jpeg' ? h.indexOf('255,216') !== 0 : h.indexOf('80,75') !== 0) fail_('Isi berkas tidak sesuai jenisnya.');
  return Drive.Files.create({ name: nama.replace(/[\\\/:*?"<>|]+/g, '_').slice(0, 140) + BERKAS[f.type], parents: [folder_()] }, Utilities.newBlob(b, f.type, f.name || 'berkas')).id;
}
function propAmbil_(id, u) { var o = read_(COL.proposal).filter(function (x) { return x.id === id; })[0]; if (!o || !boleh_(u, deptTeks_(o.departemen))) fail_('Proposal tidak ditemukan.'); return o; }
function propPut_(q, u) {
  var d = String(q.dept), old = q.id ? propAmbil_(q.id, u) : null, s = q.data || {}; if (old) d = deptTeks_(old.departemen); if (u.level === 'viewer' || !boleh_(u, d) || (d === 'direksi' && u.level !== 'admin' && u.level !== 'direksi')) fail_('Akun Anda tidak bisa mengajukan proposal untuk departemen ini.');
  if (old && !/^PG/.test(old.id)) fail_('Proposal ini masuk lewat formulir Dashboard Direksi lama. Ubah di sana supaya statusnya tetap sama.'); if (old && ['Menunggu', 'Revisi'].indexOf(old.status) < 0) fail_('Proposal yang sudah diputuskan tidak bisa diubah.');
  var judul = String(s.judul || '').trim().slice(0, 200), link = String(s.link || '').trim(); if (!judul) fail_('Judul proposal kosong.'); if (link && !/^https?:\/\/\S+$/i.test(link)) fail_('Link dokumen harus diawali http:// atau https://'); if (s.nilai !== '' && s.nilai != null && !(Number(s.nilai) >= 0)) fail_('Nilai harus angka.');
  var o = old ? strip_(old) : { id: 'PG' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + newId_().slice(0, 6).toUpperCase(), departemen: DEPT[d].toUpperCase(), by: u.id };
  o.tgl = now_().slice(0, 16).replace('T', ' '); o.judul = judul; o.ket = String(s.ket || '').trim().slice(0, 2000); o.pengaju = String(s.pengaju || u.name).trim().slice(0, 80); o.nilai = s.nilai === '' || s.nilai == null ? '' : Math.round(Number(s.nilai)); o.link = link; o.prio = ['Normal', 'Tinggi', 'Mendesak'].indexOf(s.prio) >= 0 ? s.prio : 'Normal'; o.status = 'Menunggu'; o.tglk = ''; o.putus = '';
  if (q.file) { o.file = simpanBerkas_(q.file, o.id + ' - ' + judul); o.fnama = String(q.file.name || '').slice(0, 120); }
  if (old) writeAt_(COL.proposal, old._r, o); else append_(COL.proposal, [o]); bump_('proposal'); audit_(u, old ? 'Ajukan ulang' : 'Ajukan', 'proposal', o.id + ' ' + judul); return { ok: 1, id: o.id };
}
function propPutus_(q, u) {
  if (u.level !== 'direksi' && u.level !== 'admin') fail_('Hanya Direksi yang bisa memutuskan proposal.'); var o = propAmbil_(q.id, u), st = String(q.status); if (['Disetujui', 'Revisi', 'Ditolak', 'Menunggu'].indexOf(st) < 0) fail_('Status tidak dikenal.');
  if (!/^PG/.test(o.id)) fail_('Proposal ini masuk lewat formulir Dashboard Direksi lama. Putuskan di sana supaya statusnya tetap sama.'); var c = String(q.catatan || '').trim().slice(0, 1000); if (['Revisi', 'Ditolak'].indexOf(st) >= 0 && !c) fail_('Tuliskan alasan untuk keputusan ini.');
  if (q.file) o.ttd = simpanBerkas_(q.file, o.id + ' - DISETUJUI - ' + o.judul); if (st === 'Menunggu') o.ttd = '';
  o.status = st; o.catatan = c; o.tglk = st === 'Menunggu' ? '' : now_().slice(0, 16).replace('T', ' '); o.putus = st === 'Menunggu' ? '' : u.name; var r = o._r; writeAt_(COL.proposal, r, strip_(o)); bump_('proposal'); audit_(u, 'Putuskan', 'proposal', o.id + ' → ' + st); return { ok: 1 };
}
function propBerkas_(q, u) {
  var o = propAmbil_(q.id, u), f = q.ttd ? o.ttd : o.file; if (!f) fail_('Berkas tidak ada.'); var b = DriveApp.getFileById(f).getBlob(), y = b.getBytes(); if (y.length > 25 * 1048576) fail_('Berkas terlalu besar untuk dibuka di dashboard.');
  return { name: (q.ttd ? 'Bertanda tangan - ' : '') + (o.fnama || o.judul), type: b.getContentType(), b64: Utilities.base64Encode(y) };
}

/* ---------- peran di dalam modul ---------- */
function userSm_(u) { return { id: u.id, name: u.name, active: u.active, created: u.created, role: { admin: 'admin', direksi: 'bod', manager: 'manager', staff: u.peran || 'marketing', viewer: 'bod' }[u.level] }; }
function userPrd_(u) { return { id: u.id, name: u.name, active: u.active, created: u.created, pic: u.pic || null, role: { admin: 'ms', direksi: 'bod', manager: 'head', staff: 'pic', viewer: 'viewer' }[u.level] }; }

/* ---------- pintu masuk web ---------- */
function doGet() { return json_('{"ok":true,"app":' + JSON.stringify(APP) + ',"siap":' + !!props_().getProperty('SECRET') + '}'); }
function doPost(e) {
  try { var r = handle_(JSON.parse(e.postData.contents)); return json_('{"ok":true,"r":' + (r && r._teks !== undefined ? r._teks : JSON.stringify(r === undefined ? null : r)) + '}'); }
  catch (x) { if (!x.user) console.error(x && x.stack || x); return json_(JSON.stringify({ ok: false, e: x.user ? x.message : /lock/i.test(String(x)) ? 'Server sedang sibuk. Coba lagi.' : 'Server gagal memproses permintaan. ' + String(x.message || x).slice(0, 160) })); }
}
function json_(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.JSON); }
function handle_(q) {
  var p = props_(); if (!p.getProperty('SECRET')) fail_('Database belum disiapkan. Buka spreadsheet Database Tigalapan Group, menu Tigalapan Group, Siapkan database.');
  if (q.a === 'status') return { admin: !!p.getProperty('ADMIN_READY') };
  if (q.a === 'salt') { var n = uname_(q.user), c = cred_(n); return { salt: c ? c.s : mac_('salt' + n).slice(0, 32) }; }
  if (q.a === 'login') return login_(q);
  if (q.a === 'aktivasi') return locked_(function () { return aktivasi_(q); });
  var u = auth_(q.t0);
  if (q.m === 'sm') { if (!boleh_(u, 'sm')) fail_('Akun Anda tidak punya akses ke Sales & Marketing.'); return SM.handle(q, userSm_(u)); }
  if (q.m === 'prd') { if (!boleh_(u, 'produksi')) fail_('Akun Anda tidak punya akses ke Produksi.'); return PRD.handle(q, userPrd_(u)); }
  if (q.m === 'dir') return DIR.handle(q, u);
  if (q.a === 'data') return dataGrup_(q, u);
  if (q.a === 'put') return locked_(function () { return put_(q, u); });
  if (q.a === 'momBanyak') return locked_(function () { return momBanyak_(q, u); });
  if (q.a === 'del') return locked_(function () { return del_(q, u); });
  if (q.a === 'propPut') return locked_(function () { return propPut_(q, u); });
  if (q.a === 'propPutus') return locked_(function () { return propPutus_(q, u); });
  if (q.a === 'propBerkas') return propBerkas_(q, u);
  if (q.a === 'segar') { var s = JSON.parse(p.getProperty('SINKRON') || '{}'), umur = Date.now() - (s.at || 0); if (q.paksa) admin_(u); if (umur < (q.paksa ? 60000 : 40 * 60000)) return { jalan: false, sinkron: s }; sinkron_(false, 240000); return { jalan: true, sinkron: JSON.parse(p.getProperty('SINKRON') || '{}') }; }
  if (q.a === 'users') { admin_(u); lupaUser_(); return { users: users_().map(strip_) }; }
  if (q.a === 'user') return locked_(function () { return userPut_(q, u); });
  if (q.a === 'audit') { if (['admin', 'direksi'].indexOf(u.level) < 0) fail_('Hanya Admin dan Direksi.'); return { audit: read_(AUDIT, 300).map(strip_), log: read_(LOGS, 150).map(strip_) }; }
  if (q.a === 'sumber') { admin_(u); if (q.set) return locked_(function () { gantiSumber_(q.set, u); return sumberStatus_(); }); return sumberStatus_(); }
  if (q.a === 'password') return locked_(function () { var c = cred_(u.id); if (sha_(c.s + String(q.lama) + p.getProperty('SECRET')) !== c.h) fail_('Password lama salah.'); setCred_(u.id, q.salt, q.dk); audit_(u, 'Ganti', 'password', ''); return { token: token_(u.id, false), me: pub_(u) }; });
  fail_('Permintaan tidak dikenal.');
}
/* sumber tiap modul: "lama" = menyalin dari dashboard lama, "langsung" = server ini menarik sendiri. Dipakai saat dashboard lama nanti dimatikan */
function sumberStatus_() { var p = props_(); return { sm: p.getProperty('sumber.sm') || 'lama', prd: p.getProperty('sumber.prd') || 'lama', token: !!p.getProperty('MOKA_ACCESS_TOKEN'), erp: !!p.getProperty('prd.ERP_API_KEY') }; }
function gantiSumber_(s, u) {
  var p = props_(); for (var k in s) {
    if (['sm', 'prd'].indexOf(k) < 0 || ['lama', 'langsung'].indexOf(s[k]) < 0) fail_('Pilihan tidak dikenal.');
    if (s[k] === 'langsung' && k === 'sm' && !p.getProperty('MOKA_ACCESS_TOKEN')) fail_('Simpan token MOKA dulu lewat menu spreadsheet.'); if (s[k] === 'langsung' && k === 'prd' && !p.getProperty('prd.ERP_API_KEY')) fail_('Simpan kunci Mini ERP dulu lewat menu spreadsheet.');
    p.setProperty('sumber.' + k, s[k]); audit_(u, 'Ganti sumber', k, s[k]);
    /* kembali ke dashboard lama: semua sheet disalin ulang supaya isinya sama lagi dengan sumbernya */
    if (s[k] === 'lama') { var P = p.getProperties(); for (var x in P) if (x.indexOf('sidik.' + k + '.') === 0) p.deleteProperty(x); p.deleteProperty(k === 'sm' ? 'waktu.ss_sm' : 'waktu.ss_produksi'); } }
}
