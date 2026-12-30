/**
 * KPI semua departemen: nilai bulanan yang bisa dihitung sendiri oleh server.
 * Sumber: penjualan MOKA (modul Sales & Marketing), lost sales dan performa (berkas Direksi), modul Produksi,
 * Laporan Keuangan Konsolidasi (Finance), dan database Inventory Turnover (PPIC). Semua sumber hanya DIBACA.
 * Nama KPI, target, bobot, dan ID berkas sumber hanya ada di spreadsheet database, tidak di kode ini.
 */
var KPI = (function () {
var BLN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
var BL3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var OTO = 'Otomatis', TAHUN0 = 2026;
function p2_(n) { return (n < 10 ? '0' : '') + n; }
function bulanN_(d) { var s = String(d); return s.slice(0, 4) + '-' + s.slice(4, 6); }
function tglN_(d) { var s = String(d); return Number(s.slice(6, 8)) + ' ' + BL3[Number(s.slice(4, 6)) - 1] + ' ' + s.slice(0, 4); }
function angka_(v) { if (typeof v === 'number') return v; var s = String(v === null || v === undefined ? '' : v).replace(/\s/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) || /,\d+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return s !== '' && isFinite(s) ? Number(s) : 0; }

/* ---------- penjualan: fakta yang sama dengan modul Sales & Marketing ---------- */
function penjualan_() {
  var B = SM.bahan(); if (!B) return null; var S = B.ref.stores, ada = {}, F = [], N = [], ig = -1, akhir = 0, tutup = 0;
  S.forEach(function (s, i) { if (String(s.id) === B.grafika) ig = i; });
  B.days.forEach(function (x) { if (x.d && Array.isArray(x.rows)) ada[x.d] = x; });
  B.facts.rows.forEach(function (r) { if (!ada[r[0]]) F.push(r); }); B.facts.nota.forEach(function (r) { if (!ada[r[0]]) N.push(r); });
  for (var d in ada) { ada[d].rows.forEach(function (t) { var r = t.split('|').map(Number); F.push([Number(d)].concat(r)); }); (ada[d].nota || []).forEach(function (t) { var r = t.split('|').map(Number); N.push([Number(d), r[0], r[1]]); }); }
  F = F.filter(function (r) { return r[0] >= TAHUN0 * 1e4 && (r[1] !== ig || r[0] >= 20270101); }); N = N.filter(function (r) { return r[0] >= TAHUN0 * 1e4; });
  F.forEach(function (r) { if (r[0] > akhir) akhir = r[0]; if (!(ada[r[0]] && ada[r[0]].partial) && r[0] > tutup) tutup = r[0]; });
  return { F: F, N: N, B: B, akhir: akhir, tutup: tutup, toko: S };
}
function hitungJual_(J, R) {
  var M = {}, lama = {}, daftar = sumber_('toko_lama').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String);
  J.toko.forEach(function (s, i) { if (daftar.indexOf(String(s.n).toLowerCase()) >= 0) lama[i] = 1; });
  var g = function (m) { return M[m] = M[m] || { net: [0, 0, 0, 0], gp: [0, 0, 0, 0], tc: 0, ln: 0, lt: 0 }; };
  J.F.forEach(function (r) { var x = g(bulanN_(r[0])); x.net[r[2]] += r[3]; x.gp[r[2]] += r[3] - r[4]; if (lama[r[1]]) x.ln += r[3]; });
  J.N.forEach(function (r) { var x = g(bulanN_(r[0])); x.tc += r[2]; if (lama[r[1]]) x.lt += r[2]; });
  var ini = bulanN_(J.akhir);
  for (var m in M) { var x = M[m], n3 = x.net[0] + x.net[1] + x.net[2], c = 'MOKA' + (m === ini ? ' s.d. ' + tglN_(J.akhir) : '');
    R('sm.rev', m, n3, null, null, c); R('sm.gp', m, x.gp[0] + x.gp[1] + x.gp[2], null, null, c); R('sm.porsi', m, null, x.net[1] + x.net[2], n3, c);
    R('mm.rev', m, x.net[3], null, null, c); R('mm.gp', m, x.gp[3], null, null, c); R('op.tc', m, x.tc, null, null, c);
    if (Object.keys(lama).length === daftar.length && daftar.length) R('op.aov', m, null, x.ln, x.lt, c + ', ' + daftar.length + ' toko lama'); }
}
/* biaya marketing: catatan yang sama dengan menu Marketing OPEX. Dinilai bila realisasi minimal 90% pengajuan sudah tercatat */
function hitungBiaya_(J, R) {
  var A = {}, M = {}, isM = function (b) { var L = String(b || '').split(',').map(function (x) { return x.trim(); }).filter(String); return L.length ? L.filter(function (x) { return /^(MM|MAMU)$/i.test(x); }).length / L.length : 0; };
  J.B.alokasi.forEach(function (a) { A[a.id] = a; });
  var add = function (m, act, brand) { var x = M[m] = M[m] || { n: 0, r: 0, a: 0, mn: 0, mr: 0, ma: 0 }, w = isM(brand); x.n++; if (act !== null) { x.r++; x.a += act; } if (w) { x.mn++; if (act !== null) { x.mr++; x.ma += act * w; } } };
  var num = function (v) { return typeof v === 'number' && isFinite(v) ? v : null; };
  (J.B.reg ? J.B.reg.rows : []).forEach(function (x) { if (x.cancel) return; var th = x.y || 2026, d = String(x.date || '').slice(0, 10), m = d.slice(0, 4) === String(th) ? d.slice(0, 7) : th + '-' + p2_(x.m || 1), al = A['reg-' + x.no]; add(m, num(x.act), al && al.brand || x.brand); });
  J.B.biaya.forEach(function (x) { if (x.status === 'Ditolak' || !/^\d{4}-\d\d/.test(x.date)) return; add(x.date.slice(0, 7), ['Disetujui', 'Dibayar'].indexOf(x.status) >= 0 ? Number(x.amount) || 0 : null, x.brand); });
  var tulis = function (k, m, n, r, a) { if (!n) return; if (r / n >= .9) R(k, m, a, null, null, 'Marketing OPEX, ' + r + ' dari ' + n + ' catatan sudah ada realisasinya'); else R(k, m, '', null, null, 'Belum dinilai: realisasi baru tercatat ' + r + ' dari ' + n + ' pengajuan'); };
  for (var m in M) { var x = M[m]; tulis('sm.opex', m, x.n, x.r, x.a); tulis('mm.opex', m, x.mn, x.mr, x.ma); }
}
/* lost sales karena stok dibagi penjualan bersih semua brand, sama dengan menu Lost Sales */
function hitungLost_(J, R) {
  var t = DIR.baca('lost'); if (!t) return; var L = JSON.parse(t), dasar = Date.parse(L.base + 'T00:00:00Z'), hari = function (n) { return Number(new Date(dasar + n * 864e5).toISOString().slice(0, 10).replace(/-/g, '')); };
  var lo = {}, nt = {}, maks = 0, C = {}; L.rows.forEach(function (r) { var d = C[r[0]] = C[r[0]] || hari(r[0]); if (r[1] < 2 && d > maks) maks = d; });
  var batas = Math.min(maks, J.tutup), batasJual = J.tutup;
  L.rows.forEach(function (r) { if (r[1] < 2 && L.reasons[r[8]][1] === 'Stok' && C[r[0]] <= batasJual) { var m = bulanN_(C[r[0]]); lo[m] = (lo[m] || 0) + r[7]; } });
  J.F.forEach(function (r) { if (r[0] <= batasJual) { var m = bulanN_(r[0]); nt[m] = (nt[m] || 0) + r[3]; } });
  for (var m in nt) if (m <= bulanN_(maks) && lo[m] !== undefined) R('scm.loss', m, null, lo[m], nt[m], 'Lost sales karena stok' + (m === bulanN_(batas) ? ' s.d. ' + tglN_(batas) : ''));
}
/* ---------- produksi: memakai mesin hitung modul Produksi apa adanya ---------- */
function hitungProduksi_(R) {
  var raw = PRD.bahan(), D = MESIN_PRD.index(raw); if (!D.lastData) return; var a = MESIN_PRD.asOf(D);
  MESIN_PRD.months(D.mulai || a, a).forEach(function (m) {
    var X = MESIN_PRD.kpis(D, MESIN_PRD.period(D, { mode: 'month', month: m }), {});
    X.list.forEach(function (k) { if (k.actual === null || k.actual === undefined) return; var persen = k.den !== null && k.den !== undefined; R('prd.' + k.id, m, persen ? null : k.actual, persen ? k.num : null, persen ? k.den : null, 'Modul Produksi' + (m === a.slice(0, 7) ? ' s.d. ' + tglN_(a.replace(/-/g, '')) : '')); });
  });
}
/* ---------- PPIC: ITO disetahunkan = COGS kumulatif ÷ rata-rata persediaan × 12 ÷ jumlah bulan ---------- */
function hitungIto_(R, paksa) {
  if (!sumber_('ss_ito')) return; var A = simpan_('ito', DriveApp.getFileById(sumber_('ss_ito')), paksa, function () {
    var sh = SpreadsheetApp.openById(sumber_('ss_ito')).getSheetByName('DASH_KATEGORI'), v = sh.getDataRange().getValues(), h = v[0].map(String), i = { b: h.indexOf('Bulan'), s: h.indexOf('Segmen'), c: h.indexOf('COGS'), t: h.indexOf('Total Inventory') }, o = {};
    for (var k in i) if (i[k] < 0) throw new Error('kolom sheet DASH_KATEGORI berubah');
    v.slice(1).forEach(function (r) { var b = r[i.b], m = ''; if (Object.prototype.toString.call(b) === '[object Date]') m = Utilities.formatDate(b, TZ, 'yyyy-MM'); else { var z = String(b).match(/^(\w{3})\w*[- ](\d{4})$/), n = z ? BL3.indexOf(z[1]) : -1; if (n >= 0) m = z[2] + '-' + p2_(n + 1); } if (!m) return; var x = o[m] = o[m] || {}; [String(r[i.s]), '*'].forEach(function (s) { x[s] = x[s] || [0, 0]; x[s][0] += angka_(r[i.c]); x[s][1] += angka_(r[i.t]); }); });
    for (var q in o) for (var s in o[q]) o[q][s] = o[q][s].map(Math.round); return o;
  });
  if (!A) return; var ito = function (th, n, s) { var c = 0, t = 0; for (var j = 1; j <= n; j++) { var x = (A.isi[th + '-' + p2_(j)] || {})[s]; if (!x) return null; c += x[0]; t += x[1]; } return t > 0 ? c / (t / n) * 12 / n : null; };
  Object.keys(A.isi).sort().forEach(function (m) { var x = A.isi[m]['*'], n = Number(m.slice(5)), th = m.slice(0, 4), v = ito(th, n, '*'); if (v === null || !(x[0] > 0)) return;
    var r2 = function (y) { return y === null ? '–' : String(Math.round(y * 100) / 100).replace('.', ','); }; R('scm.ito', m, v, null, null, 'Tigalapan ' + r2(ito(th, n, 'TIGALAPAN')) + '×, MAMU ' + r2(ito(th, n, 'MAMU')) + '×. Disetahunkan dari Januari'); });
}
/* ---------- Finance: Laporan Keuangan Konsolidasi, sheet LABA RUGI ---------- */
function berkasFat_(th) {
  var nama = sumber_('nama_laporan_fat') || 'Laporan Keuangan Konsolidasi', it = DriveApp.searchFiles("title contains '" + nama.replace(/'/g, "\\'") + "' and trashed = false"), f = null;
  while (it.hasNext()) { var x = it.next(); if (x.getName().indexOf(nama) === 0 && new RegExp('\\b' + th + '\\b').test(x.getName()) && (!f || x.getLastUpdated().getTime() > f.getLastUpdated().getTime())) f = x; } return f;
}
function xml_(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(n); }).replace(/&amp;/g, '&'); }
function kolom_(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; }
function lembar_(f, nama) {
  if (f.getMimeType() === 'application/vnd.google-apps.spreadsheet') { var g = SpreadsheetApp.openById(f.getId()).getSheetByName(nama); if (!g) throw new Error('sheet ' + nama + ' tidak ada'); return g.getDataRange().getValues(); }
  var Z = {}; Utilities.unzip(f.getBlob().setContentType('application/zip')).forEach(function (b) { Z[b.getName()] = b; }); var isi = function (n) { if (!Z[n]) throw new Error('berkas Excel tidak lengkap'); return Z[n].getDataAsString('UTF-8'); };
  var w = isi('xl/workbook.xml'), rel = isi('xl/_rels/workbook.xml.rels'), id = null; w.replace(/<sheet\b[^>]*>/g, function (t) { if (xml_((t.match(/ name="([^"]*)"/) || [])[1] || '').trim().toUpperCase() === nama) id = (t.match(/ r:id="([^"]*)"/) || [])[1]; return t; }); if (!id) throw new Error('sheet ' + nama + ' tidak ada');
  var tujuan = ''; rel.replace(/<Relationship\b[^>]*>/g, function (t) { if ((t.match(/ Id="([^"]*)"/) || [])[1] === id) tujuan = (t.match(/ Target="([^"]*)"/) || [])[1]; return t; });
  var S = []; if (Z['xl/sharedStrings.xml']) isi('xl/sharedStrings.xml').replace(/<si>([\s\S]*?)<\/si>|<si\/>/g, function (_, x) { var t = ''; (x || '').replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<t[^>]*>([\s\S]*?)<\/t>/g, function (_, y) { t += y; return ''; }); S.push(xml_(t)); return ''; });
  var A = []; isi('xl/' + tujuan.replace(/^\/?(xl\/)?/, '')).replace(/<row\b[^>]*? r="(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g, function (_, n, x) { var r = A[n - 1] = []; (x || '').replace(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, function (_, k, a, c) { if (!c) return ''; var v = (c.match(/<v[^>]*>([\s\S]*?)<\/v>/) || [])[1], t = (a.match(/ t="(\w+)"/) || [])[1]; if (t === 'inlineStr') v = (c.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1]; if (v === undefined) return ''; r[kolom_(k)] = t === 's' ? S[Number(v)] : t === 'str' || t === 'inlineStr' ? xml_(v) : t === 'e' ? '' : Number(v); return ''; }); return ''; });
  for (var i = 0; i < A.length; i++) A[i] = A[i] || []; return A;
}
/* baris dibaca dari namanya, bukan dari nomor barisnya, supaya tetap benar bila Finance menambah akun */
function bacaFat_(f) {
  var A = lembar_(f, 'LABA RUGI'), nm = A.map(function (r) { return String(r[0] === undefined || r[0] === null ? '' : r[0]).trim(); }), kol = null, i, bagi = {};
  for (i = 0; i < Math.min(30, A.length) && !kol; i++) { var k = {}; A[i].forEach(function (v, j) { var b = BLN.indexOf(String(v).trim().toLowerCase()); if (b >= 0 && k[b] === undefined) k[b] = j; }); if (Object.keys(k).length >= 6) kol = k; } if (!kol) throw new Error('baris nama bulan tidak ditemukan');
  var satu = function (re) { var L = []; nm.forEach(function (x, j) { if (re.test(x)) L.push(j); }); if (L.length !== 1) throw new Error('baris ' + re.source + ' ditemukan ' + L.length + ' kali'); return L; };
  var net = satu(/^penjualan bersih\b/i), opex = satu(/^total beban operasional\b/i), laba = satu(/^laba bersih setelah pajak\b/i), ops = function (re, dari) { var L = []; nm.forEach(function (x, j) { if (j >= (dari || net[0]) && j < opex[0] && re.test(x)) L.push(j); }); return L; };
  var toko = ops(/^beban gaji store\b/i); if (!toko.length) throw new Error('baris Beban Gaji Store tidak ditemukan'); var mulai = toko[0]; while (mulai > net[0] && !/^beban air minum galon/i.test(nm[mulai])) mulai--;
  var G = { net: net, opex: opex, laba: laba, gajitoko: toko, gaji: ops(/^beban gaji\b/i), kirim: ops(/^beban pengiriman\b/i), util: ops(/^beban (listrik|air pdam|kantongan plastik|plastik (opp|packing|wrapping)|lakban|stiker packing)\b/i, mulai) }, o = {};
  for (var b in kol) { var x = {}; for (var g in G) x[g] = Math.round(G[g].reduce(function (a, j) { var v = A[j][kol[b]]; return a + (typeof v === 'number' ? v : 0); }, 0)); if (x.net > 0 && x.opex > 0) o[Number(b) + 1] = x; } return o;
}
function hitungFat_(R, paksa) {
  var th = Number(today_().slice(0, 4)), pesan = [];
  for (var y = TAHUN0; y <= Math.max(2027, th); y++) { var f = null, A = simpan_('fat.' + y, function () { f = berkasFat_(y); return f; }, paksa, function (x) { return bacaFat_(x); }); if (!A) { if (y <= th) pesan.push('laporan ' + y + ' belum ada'); continue; }
    for (var n in A.isi) { var x = A.isi[n], m = y + '-' + p2_(Number(n)), c = 'Laporan Keuangan Konsolidasi, diperbarui ' + tglN_(A.tgl);
      R('fat.opex', m, null, x.opex, x.net, c); R('fat.npm', m, null, x.laba, x.net, c); R('fat.ecr', m, null, x.gaji, x.net, c + '. Semua akun Beban Gaji'); R('fat.ecrtoko', m, null, x.gajitoko, x.net, c + '. Akun Beban Gaji Store'); R('fat.util', m, null, x.util, x.net, c); R('fat.kirim', m, null, x.kirim, x.net, c); } }
  return pesan.join(', ');
}
/* hasil baca berkas besar disimpan; berkas dibaca ulang hanya bila sudah berubah. Pengecekan paling sering tiap 6 jam */
function simpan_(k, berkas, paksa, baca) {
  var p = props_(), c = JSON.parse(p.getProperty('kpi.' + k) || 'null'), now = Date.now(); if (c && !paksa && now - c.cek < 6 * 36e5) return c.isi ? c : null;
  var f = typeof berkas === 'function' ? berkas() : berkas; if (!f) { if (!c) p.setProperty('kpi.' + k, JSON.stringify({ cek: now })); return c && c.isi ? c : null; }
  var t = f.getLastUpdated().getTime(), id = f.getId(); if (c && c.isi && c.t === t && c.id === id && c.v === 1) { c.cek = now; p.setProperty('kpi.' + k, JSON.stringify(c)); return c; }
  c = { v: 1, id: id, t: t, cek: now, tgl: Number(Utilities.formatDate(new Date(t), TZ, 'yyyyMMdd')), isi: baca(f) }; p.setProperty('kpi.' + k, JSON.stringify(c)); return c;
}

/* ---------- hitung semua lalu simpan ke sheet Nilai KPI ---------- */
function sidik_() { var P = props_().getProperties(), a = []; Object.keys(P).sort().forEach(function (k) { if (/^(sm\.rev_(base|moka_days|expenses|alokasi)|dir\.rev\.lost|prd\.rev_\w+|rev_kpi)$/.test(k)) a.push(k + P[k]); }); return md5_(a.join('|') + today_() + sumber_('toko_lama')); }
function hitung(paksa) {
  var p = props_(), K = read_(COL.kpi).filter(function (k) { return k.oto; }), at = Number(p.getProperty('kpi.at') || 0), s = sidik_(); if (!K.length) return '';
  if (!paksa && (Date.now() - at < 2 * 36e5 || (s === p.getProperty('kpi.sidik') && Date.now() - at < 12 * 36e5))) return '';
  var H = {}, galat = [], pakai = function (x) { return K.some(function (k) { return x.test(k.oto); }); }, R = function (k, m, v, n, d, c) { if (m < TAHUN0 + '-01' || (v === null && !(d > 0))) return; (H[k] = H[k] || {})[m] = { val: v, num: n === null ? '' : Math.round(n * 1e4) / 1e4, den: d === null ? '' : Math.round(d * 1e4) / 1e4, note: c }; };
  var coba = function (n, f) { try { return f(); } catch (e) { console.error(e && e.stack || e); galat.push(n + ': ' + String(e.message || e).slice(0, 120)); return null; } };
  var J = pakai(/^(sm|mm|op)\.|^scm\.loss/) ? coba('MOKA', penjualan_) : null;
  if (J) { coba('MOKA', function () { hitungJual_(J, R); }); coba('Biaya marketing', function () { hitungBiaya_(J, R); }); coba('Lost sales', function () { hitungLost_(J, R); }); }
  if (pakai(/^prd\./)) coba('Produksi', function () { hitungProduksi_(R); });
  if (pakai(/^fat\./)) coba('Laporan Finance', function () { hitungFat_(R, paksa); });
  if (pakai(/^scm\.ito/)) coba('ITO', function () { hitungIto_(R, paksa); });
  var n = locked_(function () { return simpanNilai_(K, H); });
  p.setProperty('kpi.at', String(Date.now())); p.setProperty('kpi.sidik', s);
  if (galat.length) throw new Error((n ? n + ' nilai diperbarui. ' : '') + 'Belum terbaca: ' + galat.join('; ')); return n ? n + ' nilai KPI diperbarui' : '';
}
/* nilai yang diisi orang tidak pernah ditimpa. Bila isiannya dikosongkan, nilai otomatis kembali dipakai */
function simpanNilai_(K, H) {
  var L = read_(COL.kpiv).map(strip_), at = {}, n = 0; L.forEach(function (x, i) { at[x.id] = i; });
  K.forEach(function (k) { var o = H[k.oto]; if (!o) return; for (var m in o) { var x = o[m], v = x.val; if (v === null) v = x.num / x.den * (k.unit === '%' ? 100 : 1); if (v !== '') v = Math.round(v * 1e4) / 1e4;
    var b = { id: k.id + '_' + m, kpi: k.id, dept: k.dept, m: m, val: v, note: x.note, num: x.num, den: x.den, by: OTO, at: Date.now() }, i = at[b.id], c = i === undefined ? null : L[i];
    if (c && c.by !== OTO && c.val !== '') continue; if (c && c.val === b.val && c.note === b.note && c.num === b.num && c.den === b.den && c.by === OTO) continue; n++; if (c) L[i] = b; else { at[b.id] = L.length; L.push(b); } } });
  if (!n) return 0; var sh = sheet_(COL.kpiv), h = head_(sh, COL.kpiv), lama = sh.getLastRow(); tulisSemua_(sh, L.map(function (o) { return line_(COL.kpiv, h, o); }), h.w, lama); bump_('kpiv'); return n;
}
return { hitung: hitung, bacaFat: bacaFat_ };
})();
