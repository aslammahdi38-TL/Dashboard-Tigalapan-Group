# Dashboard Tigalapan Group

Satu dashboard untuk Direksi, Produksi, Supply Chain, Sales & Marketing, Commercial, MAMU, HCGA, Finance & Accounting, dan Management Support. Setiap akun hanya menerima data departemennya. Direksi dan Admin membuka semua departemen.

Repositori ini hanya berisi kode. Data, target, nama pelanggan, token, dan ID spreadsheet tidak disimpan di sini.

## Susunan

| Bagian | Isi |
| --- | --- |
| `index.html`, `css/`, `js/` | Kerangka: login, menu per departemen, Beranda Group, KPI Semua Departemen, Kelengkapan Data KPI, KPI, MoM, Proposal, Pengguna, Status Data, Audit Trail |
| `modul/` | Halaman Direksi, Sales & Marketing, dan Produksi yang dibuka di dalam kerangka |
| `apps-script/` | Server (API) dan pengelola database. Dipasang di spreadsheet **Database Tigalapan Group** |

Database terdiri dari tiga spreadsheet: Database Tigalapan Group (akun, KPI, MoM, proposal, audit), Database Produksi, dan Database Sales & Marketing. Dua yang terakhir dibuat otomatis.

## Hubungan dengan dashboard lama

- Dashboard lama tetap berjalan. Server ini hanya **membaca** datanya, tiap 30 menit dan saat dashboard dibuka. Tidak ada yang ditulis balik.
- Data yang diubah atau dihapus di dashboard baru tidak ditimpa oleh salinan berikutnya. Perubahan di dashboard baru tidak muncul di dashboard lama.
- Riwayat penjualan, stok, dan lost sales dihitung oleh dashboard Direksi lama. Jangan matikan dashboard itu sebelum mesin datanya dipindahkan.
- Sales & Marketing dan Produksi bisa menarik langsung dari MOKA dan Mini ERP: menu Status Data, bagian Sumber data (Admin).

## Pemasangan

1. Buat spreadsheet **Database Tigalapan Group** dengan sheet `Sumber Data` (kolom `Kunci`, `Isi`, `Keterangan`). Kunci yang diperlukan: `ss_direksi`, `ss_sm`, `ss_produksi` (ID spreadsheet lama), `isi_mulai` (tanggal pencatatan pengisian vendor dimulai), `ss_ito` (ID spreadsheet Inventory Turnover PPIC), `nama_laporan_fat` (awal nama berkas laporan keuangan di Drive), dan `toko_lama` (nama toko untuk KPI AoV, dipisah koma).
2. Extensions, Apps Script. Buat berkas `Code`, `Direksi`, `Produksi`, `SalesMarketing`, `MesinProduksi`, `Kpi` dan tempel isi dari folder `apps-script/`. Salin juga `appsscript.json`.
3. Muat ulang spreadsheet, buka menu **Tigalapan Group**, pilih **1. Siapkan database**, lalu setujui izin Google. Catat kode aktivasi admin yang muncul.
4. Menu yang sama, **2. Simpan token MOKA**. Tanpa token, penjualan hari ini diambil dari salinan Dashboard Sales & Marketing, sehingga bisa terlambat sampai 30 menit.
5. Deploy, New deployment, Web app, Execute as **Me**, Who has access **Anyone**. Isi alamat `/exec` ke `js/config.js`.
6. Buka dashboard, buat akun Admin dengan kode aktivasi, lalu buat akun tiap departemen di menu Pengguna & Akses.

Setelah kode `apps-script/` berubah: Deploy, Manage deployments, edit, Version **New version**. Alamatnya tetap.

## Tingkat akses

| Tingkat | Bisa melihat | Bisa mengubah |
| --- | --- | --- |
| Admin sistem | Semua departemen | Semua, termasuk akun dan sumber data |
| Direksi | Semua departemen | Definisi KPI, target, keputusan proposal, MoM |
| Kepala departemen | Departemennya | Nilai KPI bulanan, MoM, proposal |
| Staf | Departemennya | Nilai KPI bulanan, MoM, proposal, dan input sesuai perannya |
| Hanya lihat | Departemennya | Tidak ada |

## KPI

- Nama KPI, target, bobot, dan pembagian target per bulan ada di sheet **KPI Departemen**; nilainya di sheet **Nilai KPI**. Keduanya bisa diubah dari dashboard.
- Kolom `Sumber Otomatis` menentukan KPI yang nilainya dihitung server (`apps-script/Kpi.gs`): penjualan MOKA, lost sales, Mini ERP, Laporan Keuangan Konsolidasi, dan Inventory Turnover. Nilai yang diisi orang tidak ditimpa. Mengosongkan isian mengembalikan nilai otomatis.
- Menu **Kelengkapan Data KPI** menunjukkan data yang belum ada dan siapa yang menyiapkannya.

## MoM & Action Plan

- Semua departemen memakai sheet **MoM dan Action Plan**. Nomor 1 dan seterusnya untuk hasil meeting, nomor 1001 dan seterusnya untuk PICA dari PDCA (tampil sebagai P-01).
- Tombol **Perbarui dari Excel** membaca sheet `MoM` di file Scorecard KPI departemen. Baris dicocokkan lewat nomornya, perubahannya diperlihatkan sebelum disimpan, dan tidak ada baris yang dihapus.
- Keterlambatan dihitung dari tenggat dan status, bukan dari tulisan Overdue di file.

## Kecepatan

- Data terakhir disimpan di perangkat (IndexedDB) dan ditampilkan lebih dulu, lalu server ditanya satu kali apakah ada versi baru. Hanya bagian yang berubah yang diunduh. Keluar dari akun menghapus simpanan itu.
- `sw.js` menyimpan berkas tampilan yang sudah berversi. Setelah berkas di repositori berubah, muat ulang halaman satu kali.
- Permintaan yang gagal tidak diulang terus. Coba lagi otomatis paling cepat 5 menit, atau lewat tombol Coba lagi.
