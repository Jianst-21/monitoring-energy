# Desain Dashboard Visualisasi Data: Transisi Energi dan Emisi Listrik ASEAN (2000-2024)

Tanggal: 2026-12-27
Status: Draft menunggu persetujuan
Workspace: `d:\A Kuliah\Semester 7\VISUALISASI DATA\Visualisasi Berbasis Web`

## 1. Tujuan dan Konteks

Tugas individu mata kuliah Visualisasi Data (Semester 7) ini bertujuan membangun satu halaman aplikasi dashboard visualisasi data berbasis web menggunakan HTML, CSS, JavaScript murni, dan library Chart.js, lalu mempublikasikannya melalui GitHub dan Vercel agar dapat diakses secara publik di desktop maupun smartphone.

Dashboard ini menjawab tiga pertanyaan analitis utama dari satu dataset publik yang terverifikasi:
1. Bagaimana pertumbuhan pembangkitan listrik fosil dibandingkan energi terbarukan di Indonesia (dan negara ASEAN lainnya) dari tahun 2000 hingga 2024?
2. Bagaimana perbandingan kapasitas pembangkitan, pangsa energi terbarukan, dan intensitas karbon antar 10 negara ASEAN pada tahun yang dipilih?
3. Bagaimana komposisi bauran sumber listrik (batu bara, gas, hidro, panas bumi/bioenergi, minyak, surya dan angin) di negara yang dipilih?

## 2. Tujuan, Non-Tujuan, dan Anti-Tujuan

### Tujuan (Goals)
- Memenuhi seluruh ketentuan tugas secara lengkap: satu halaman web HTML/CSS/JS + Chart.js, minimal tiga jenis chart (Bar Chart, Line Chart, Pie Chart) dengan judul dan label jelas, tata letak rapi serta responsif di desktop dan smartphone.
- Menggunakan 100% data riil dan terverifikasi dari Our World in Data (OWID) Energy Dataset (`owid-energy-data.csv`, bersumber dari Ember dan Energy Institute).
- Mematuhi seluruh standar kualitas anti-slop (`antislop`, `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-code`) dan WCAG 2.2 AA untuk kontras warna serta aksesibilitas keyboard.
- Siap di-upload ke GitHub, di-deploy ke Vercel, diuji pada desktop dan mobile, dilengkapi screenshot tampilan berjalan, serta `README.md` yang komprehensif.

### Non-Tujuan (Non-Goals)
- Tidak menggunakan framework frontend (React, Vue, Tailwind CLI, atau bundler) agar 100% sesuai ketentuan HTML, CSS, JavaScript, dan Chart.js murni serta bebas konfigurasi build saat deploy ke Vercel.
- Tidak menyediakan fitur autentikasi, backend database, atau ekspor PDF/Excel yang tidak diminta tugas.
- Tidak melakukan fetch langsung ke CSV penuh OWID (~45 MB) dari browser klien.

### Anti-Tujuan (Anti-Goals)
- Tidak boleh ada angka buatan, statistik palsu, atau delta pertumbuhan yang dikarang tanpa sumber dataset.
- Tidak boleh terlihat seperti template AI generik: bebas gradien biru-ungu, bebas bento grid seragam, bebas 4 stat card kaku dengan angka palsu, bebas emoji dekoratif, bebas tanda em dash, dan bebas tombol atau tautan mati.
- Tidak boleh rusak atau meluap ke samping (horizontal overflow) pada layar sempit (320px hingga 430px) maupun tablet (768px).

## 3. Batasan (Constraints)

- Stack wajib: HTML5, CSS3, JavaScript (ES6 modules/vanilla), dan Chart.js (versi 4.x via CDN dengan atribut `defer` agar tidak memblokir render awal).
- Hosting: Static site di Vercel yang terhubung dengan repository GitHub.
- Aksesibilitas: WCAG AA kontras >= 4.5:1 untuk teks normal, >= 3:1 untuk teks besar dan batas komponen UI; target sentuh minimal 44x44px; navigasi keyboard lengkap (`Tab`, `Enter`, `Space`, `Escape`) dengan indikator fokus yang terlihat jelas di mode terang maupun gelap.
- Bahasa antarmuka dan dokumentasi: Bahasa Indonesia yang natural, spesifik, dan bebas buzzword AI.

## 4. Pendekatan yang Dipertimbangkan (Approaches)

1. **Pendekatan 1 (Dipilih): Vanilla HTML/CSS/JS + Subset Dataset Lokal OWID (`data/asean-energy-2000-2024.json`) dimuat melalui `fetch()`**
   - Kita mengekstrak subset resmi 10 negara ASEAN (Brunei, Cambodia, Indonesia, Laos, Malaysia, Myanmar, Philippines, Singapore, Thailand, Vietnam) untuk tahun 2000 sampai 2024 dari `https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv` menggunakan skrip Python yang disimpan di `scripts/extract_owid_data.py`.
   - File hasil ekstraksi (`data/asean-energy-2000-2024.json`, berukuran ~65 KB) dimuat secara dinamis oleh aplikasi menggunakan `fetch()`.
   - *Trade-off:* Sangat cepat di desktop dan HP, tahan terhadap gangguan jaringan ke server eksternal, tetap 100% dinamis berbasis data asli yang transparan dan bisa direproduksi ulang.

2. **Pendekatan 2 (Ditolak): Live Fetch langsung ke raw CSV GitHub OWID di browser**
   - Browser langsung mengunduh file CSV global OWID setiap kali halaman dibuka.
   - *Alasan ditolak:* File CSV global OWID berukuran puluhan megabyte sehingga sangat lambat di jaringan seluler dan rawan timeout saat dosen menguji tautan Vercel.

## 5. Arah Visual dan Sistem Desain (Anti-Slop)

### Design Read
> Reading this as: modern light-mode editorial data visualization dashboard for university data visualization reviewers and Indonesian energy readers, in a crisp contemporary Swiss-Nordic data publication style, dial `ENERGY 2 / RHYTHM 3 / MOTION 1`.

### Pilihan Desain dan Alasan (R-31)
- **Mode Terang Modern Terdedikasi (R-21, R-37):** Pengguna secara eksplisit memilih tampilan mode terang yang modern. Seluruh token permukaan, batas tipis, dan palet seri Chart.js dirancang khusus untuk keterbacaan optimal di atas kanvas terang modern (`#F7F8FA`) tanpa tombol tema gelap yang tidak diminta.
- **Palet Warna Terverifikasi WCAG AA (R-01, R-25, R-29):**
  - Kanvas `#F7F8FA`, Permukaan `#FFFFFF`, Garis Batas Halus `#DCE1E7`, Tinta Utama `#111827` (17.74:1), Tinta Sekunder `#4B5563` (7.56:1), Aksen Utama Energi Terbarukan/Fokus `#0F766E` (5.47:1), Aksen Semantik Fosil/Karbon `#B43B15` (5.87:1), Garis Batas Kontrol `#6B7280` (4.83:1).
  - Palet 6 Kategori Bauran Listrik (seluruhnya >= 4.99:1 terhadap `#FFFFFF`): Batu Bara `#1F2937`, Gas Alam `#B45309`, Hidro `#0369A1`, Bioenergi & Panas Bumi/Lainnya `#4D7C0F`, Surya & Angin `#0F766E`, Minyak `#B43B15`.
- **Tipografi Modern & Presisi (R-06):**
  - Judul & Angka Utama: `Bricolage Grotesque` (display sans modern berkarakter geometris-humanis yang tegas, bukan font default AI).
  - Isi, Label Kontrol, & Sumbu Chart: `Plus Jakarta Sans` dengan `font-variant-numeric: tabular-nums` agar deretan angka sejajar rapi.
- **Motif Identitas (Liveliness Toolkit):** Penomoran bab analitis (`01`, `02`, `03`) dan garis aksen struktural tipis di bagian atas setiap bab analisis untuk menciptakan ritme laporan data modern yang konsisten.
- **Radius dan Bayangan (R-11, R-12):** Radius terukur (`4px` untuk tombol/input kontrol, `10px` untuk panel grafik utama) tanpa tombol/kartu serba pil. Permukaan duduk rapi dengan batas presisi `1px solid #DCE1E7` dan bayangan halus hanya pada panel kontrol yang membutuhkan fokus serta menu mobile saat terbuka.
- **Gerakan (R-19, MOTION 1):** Hanya transisi hover/active ringan dan tooltip Chart.js standar. Tanpa fade-up scroll reveal, tanpa animasi mengambang, dan animasi chart otomatis dimatikan saat `prefers-reduced-motion: reduce`.

## 6. Struktur Halaman dan Visualisasi

Komposisi tiap bagian dibuat berbeda mengikuti dial `RHYTHM 3`:

1. **Header & Navigasi Ringkas (`<header>` + `<nav>`):**
   - Nama publikasi dashboard (`Monitor Energi ASEAN`), tautan lompat ke 4 bagian nyata (`#tren`, `#perbandingan`, `#bauran`, `#metodologi`), dan tombol ganti tema (`Mode Gelap` / `Mode Terang`) dengan `aria-pressed`.
   - Pada mobile (`< 768px`), navigasi berubah menjadi tombol berlabel `"Menu"` (minimal 44x44px, `aria-expanded`) yang membuka panel tautan, dapat ditutup dengan `Escape`, dan mengembalikan fokus ke tombol pemicu.
   - Skip link (`Loncat ke konten utama`) di awal DOM untuk pengguna keyboard.

2. **Pembuka Analitis & Panel Filter (Grid Asimetris 7:5 di Desktop, 1 Kolom di Mobile):**
   - Kiri: Satu `<h1>` halaman (`Transisi Energi Listrik di Indonesia dan ASEAN`), subjudul ringkas cakupan data (2000-2024), serta 3 angka sorotan utama yang dihitung langsung dari dataset untuk negara dan tahun yang sedang dipilih (Total Pembangkitan TWh, Pangsa Terbarukan %, dan Intensitas Karbon gCO2/kWh) beserta pembanding eksplisit tahun sebelumnya (jika tahun > 2000).
   - Kanan: Panel filter interaktif berlabel jelas:
     - `Negara Fokus` (`<select>` berisi 10 negara ASEAN, default `Indonesia`).
     - `Tahun Snapshot` (`<select>` tahun 2000 sampai 2024, default `2024`, mempengaruhi Bar Chart, Pie Chart, dan angka sorotan).
     - `Rentang Tahun Tren` (grup tombol `2000-2024`, `2010-2024`, `2015-2024`, mempengaruhi Line Chart).
     - Tombol `Reset ke Indonesia 2024`.

3. **Bagian 1 (`#tren`): Line Chart (Lebar Penuh + Catatan Analitis Samping):**
   - Judul berbasis pertanyaan yang dinamis sesuai negara: *"Bagaimana tren pembangkitan listrik fosil dibanding energi terbarukan di [Negara]?"*
   - Kontrol tab metrik: `Fosil vs Terbarukan (TWh)` dan `Emisi Listrik (MtCO2e)`.
   - **Chart.js Line Chart:** Membandingkan seri `Energi Fosil (TWh)` (terracotta) dan `Energi Terbarukan (TWh)` (pine-teal), atau menampilkan tren `Emisi Gas Rumah Kaca Sektor Listrik (MtCO2e)` sepanjang rentang tahun terpilih. Sumbu Y mulai dari 0 dengan satuan eksplisit.
   - Catatan analitis di samping (di bawah pada mobile) yang merangkum perubahan riil dari tahun awal ke tahun akhir rentang terpilih.

4. **Bagian 2 (`#perbandingan`): Bar Chart (Asimetris 8:4 di Desktop):**
   - Judul berbasis pertanyaan: *"Bagaimana posisi [Negara] dibanding negara ASEAN lain pada [Tahun]?"*
   - Kontrol pilihan metrik perbandingan: `Total Listrik (TWh)`, `Pangsa Terbarukan (%)`, dan `Intensitas Karbon (gCO2/kWh)`.
   - **Chart.js Horizontal Bar Chart:** Menampilkan seluruh 10 negara ASEAN yang diurutkan dari nilai tertinggi ke terendah pada tahun snapshot. Negara fokus (`Indonesia` secara default) diberi sorotan warna aksen dan label tebal agar mudah ditemukan, sementara negara lain menggunakan warna abu mineral netral.
   - Panel peringkat ringkas di sisi kanan yang menampilkan peringkat negara fokus di ASEAN, negara tertinggi, dan negara terendah berdasarkan angka asli.

5. **Bagian 3 (`#bauran`): Pie Chart + Tabel Rincian Sumber (Asimetris 5:7 di Desktop):**
   - Judul berbasis pertanyaan: *"Dari sumber apa saja listrik [Negara] dibangkitkan pada [Tahun]?"*
   - Kiri: **Chart.js Pie Chart** (`type: 'pie'`) menampilkan proporsi 6 kelompok sumber listrik riil dari OWID:
     1. Batu Bara (`coal_electricity`)
     2. Gas Alam (`gas_electricity`)
     3. Hidro (`hydro_electricity`)
     4. Bioenergi & Panas Bumi/Lainnya (`biofuel_electricity + other_renewable_exc_biofuel_electricity`)
     5. Surya & Angin (`solar_electricity + wind_electricity`)
     6. Minyak (`oil_electricity`)
     (Sumber dengan nilai 0 pada negara/tahun tertentu tidak membingungkan grafik; tetap tercatat rapi di tabel rincian).
   - Kanan: Tabel semantik (`<table>` dengan `<caption>`, `<thead>`, `<th scope="col">`) berisi rincian Sumber Energi, Produksi (TWh), Pangsa (%), dan Perubahan vs Tahun Sebelumnya (TWh), dibungkus container responsif tanpa meluap ke samping.

6. **Bagian 4 (`#metodologi`): Catatan Sumber Data & Metodologi (`<footer>`):**
   - Penjelasan singkat sumber dataset (`Our World in Data Energy Dataset`, kompilasi Ember & Energy Institute), tautan langsung ke repository sumber (`https://github.com/owid/energy-data`), definisi satuan (`TWh`, `MtCO2e`, `gCO2/kWh`), dan catatan keterbatasan data jika suatu negara memiliki nilai kosong pada tahun tertentu.

### Prinsip Tata Cara Visualisasi Data yang Diterapkan
Seluruh grafik dibangun mengikuti kaidah visualisasi data akademik (Tufte, Few, dan Knaflic):
- **Integritas skala dan baseline nol:** Bar Chart dan Line Chart volume/emisi wajib memulai sumbu nilai dari `0` (`beginAtZero: true`) agar proporsi visual jujur dan tidak mendistorsi perubahan.
- **Data-ink ratio tinggi (bebas chartjunk):** Tanpa efek 3D, tanpa bayangan pada batang atau irisan pie, garis grid dibuat sangat halus hanya pada sumbu nilai (tanpa grid vertikal berlebih), dan fokus sepenuhnya diarahkan ke geometri data.
- **Pengurutan bermakna dan orientasi terbaca:** Horizontal Bar Chart selalu diurutkan dari nilai tertinggi ke terendah (peringkat) agar perbandingan instan, dan label negara tetap horizontal tanpa teks miring di desktop maupun smartphone. Pie Chart dibatasi maksimal 6 kelompok sumber yang diurutkan dari pangsa terbesar searah jarum jam mulai pukul 12, serta didampingi tabel angka presisi untuk memudahkan pembacaan irisan kecil.
- **Focus + Context dan semantik warna ramah buta warna:** Bar Chart menyorot hanya negara fokus dengan warna aksen sementara negara lain menggunakan abu netral; Line Chart menjaga konsistensi warna semantik (terracotta = fosil/emisi, pine-teal = terbarukan) disertai pembeda pola garis (`borderDash`) agar tidak bergantung pada warna semata (WCAG 1.4.1).
- **Konteks analitis lengkap di tiap chart:** Setiap grafik memiliki judul berbasis pertanyaan, keterangan satuan dan cakupan tahun, tooltip informatif (nilai + satuan + konteks persentase/peringkat), ringkasan wawasan otomatis berbasis angka riil, serta atribusi sumber data.

## 7. Aturan Integritas Data dan Penanganan Status (R-17, R-27)

### Audit Kelengkapan Dataset OWID (Terverifikasi)
Hasil audit langsung pada `owid-energy-data.csv` (2000-2024, 10 negara ASEAN = 250 baris):
- Seluruh 10 negara ASEAN memiliki cakupan penuh tahun 2000 sampai 2024 tanpa nilai kosong pada `electricity_generation`, `fossil_electricity`, `renewables_electricity`, `renewables_share_elec`, `fossil_share_elec`, `greenhouse_gas_emissions`, dan `carbon_intensity_elec`.
- Jumlah dari 6 kelompok sumber pembangkitan (`coal`, `gas`, `oil`, `hydro`, `solar + wind`, `biofuel + other_renewable_exc_biofuel`) cocok 100% dengan `electricity_generation` (selisih maksimum hanya galat floating-point `< 1e-13`).
- Nilai `null` hanya muncul pada teknologi yang tidak beroperasi/tidak tercatat di negara tertentu (misalnya `hydro_electricity` di Singapura dan Brunei, atau `other_renewable_exc_biofuel_electricity` di negara tanpa panas bumi).

### Kebijakan Nilai Kosong dan Rekonsiliasi (Keputusan Desain)
- **Tidak pernah mengarang nilai (R-17):** Nilai `null` pada metrik utama (Line Chart, Bar Chart, KPI) dipertahankan sebagai `null` (bukan diubah menjadi `0`).
  - Pada Line Chart: gunakan `spanGaps: false` agar celah data tampil jujur.
  - Pada Bar Chart dan panel peringkat: negara dengan nilai `null` pada metrik/tahun terpilih dikeluarkan dari peringkat dengan label dinamis (`#X dari N negara berdata`) dan dicantumkan pada catatan kaki (`Data tidak tersedia untuk ...`).
  - Pada KPI pembuka: jika metrik atau tahun pembanding tidak tersedia, tampilkan `Data tidak tersedia` (tanpa delta palsu).
- **Aturan penggabungan pasangan sumber pada Pie Chart & Tabel Bauran:**
  - Untuk kategori gabungan (`Surya & Angin` serta `Bioenergi & Panas Bumi/Lainnya`), jika kedua kolom `null` maka hasilnya `null`; jika salah satu bernilai numerik dan pasangannya `null`, nilai yang tersedia tetap dihitung tanpa membuang angka yang sah.
  - `Pangsa (%)` dihitung terhadap `electricity_generation` (yang telah terverifikasi cocok dengan jumlah 6 kelompok sumber; jika di masa depan ada pembaruan dataset dengan selisih `> 0.05 TWh`, selisih dicatat pada catatan kaki tabel).
  - Pie Chart hanya menggambar irisan sumber yang bernilai `> 0`, sedangkan tabel rincian menampilkan semua 6 kategori (menandai `0,00 TWh` untuk nilai nol dan `Tidak tercatat` untuk `null`).

### Penanganan Status UI (R-27)
- **Loading state:** Menampilkan status berlabel (`role="status"`, `aria-busy="true"`) *"Memuat dataset energi ASEAN 2000-2024 dari file lokal..."* sebelum data selesai diparse, dengan ruang tinggi chart yang sudah dicadangkan (`min-height`) agar tidak terjadi pergeseran tata letak (R-40).
- **Error state:** Jika `fetch()` gagal atau JSON rusak, tampilkan pesan error yang menjelaskan penyebabnya beserta tombol aktif `"Muat Ulang Dataset"`.
- **Empty state:** Jika filter menghasilkan kondisi tanpa data valid (baik pada Tren, Perbandingan ASEAN, maupun Bauran Listrik), tampilkan penjelasan jujur mengapa grafik kosong beserta tombol aktif `"Kembali ke Indonesia 2024"`.

### Batas Pengiriman dan Konfigurasi Deployment
- Aplikasi dibangun lengkap hingga terverifikasi di browser desktop dan mobile, disertai `.vercelignore` agar skrip ekstraksi (`scripts/`), unit test (`tests/`), dan dokumen desain (`docs/`) tidak ikut dipublikasikan ke situs produksi Vercel.
- Pengiriman mencakup pembuatan repository GitHub, deployment ke Vercel melalui CLI (setelah konfirmasi nama repo/proyek dari pengguna), pengambilan screenshot desktop dan mobile dari aplikasi berjalan, serta pembaruan tautan live di `README.md`.

## 8. Rencana File Proyek

- `index.html`: Dokumen HTML5 semantik (`lang="id"`, landmarks lengkap, kontrol aksesibel).
- `styles.css`: Token desain (terang & gelap), tata letak mobile-first 3 tingkat breakpoint (`< 640px`, `640px-1023px`, `>= 1024px`), base layer `cursor: pointer`, focus ring, dan tipografi fluid `clamp()`.
- `js/data-utils.js`: Fungsi murni untuk transformasi data (menghitung KPI, peringkat ASEAN, komposisi bauran, perubahan tahun ke tahun, dan teks catatan analitis) agar mudah diuji secara otomatis.
- `js/app.js`: Memuat JSON via `fetch()`, mengelola state filter/tema/menu mobile, merender dan memperbarui 3 chart Chart.js, serta menangani status loading/error/empty.
- `data/asean-energy-2000-2024.json`: Dataset bersih hasil ekstraksi OWID (2000-2024, 10 negara ASEAN) beserta metadata sumber dan tanggal ekstraksi.
- `scripts/extract_owid_data.py`: Skrip reproduksi ekstraksi CSV OWID ke JSON lokal.
- `tests/data-utils.test.mjs`: Unit test Node.js bawaan (`node --test`) untuk menguji logika perhitungan data, penanganan nilai `null`, dan pengurutan peringkat ASEAN.
- `README.md`: Dokumentasi tugas lengkap sesuai ketentuan (judul & tujuan, sumber & deskripsi dataset, penjelasan 3 visualisasi, screenshot, dan link deployment).
- `screenshots/`: Folder menyimpan tangkapan layar tampilan desktop dan mobile setelah aplikasi berjalan.

## 9. Keputusan yang Diserahkan ke Implementer

- Penyesuaian detail label sumbu Chart.js pada layar sempit (misalnya pemendekan satuan ribuan atau penempatan legenda di bawah chart pada viewport < 640px) agar grafik tetap lapang dan bebas tumpang tindih.
- Format nama repository GitHub dan proyek Vercel (akan dikonfirmasi bersama pengguna sebelum proses push dan deploy).
