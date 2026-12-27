# Dashboard Transisi Energi dan Emisi Listrik ASEAN Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun satu halaman web dashboard visualisasi data transisi energi dan emisi listrik 10 negara ASEAN (2000-2024) menggunakan vanilla HTML, CSS, JavaScript, dan Chart.js berbasis dataset asli Our World in Data, lengkap dengan pengujian otomatis, verifikasi browser desktop dan mobile, README, serta deployment ke GitHub dan Vercel.

**Architecture:** Aplikasi static web murni tanpa framework atau bundler. Skrip Python (`scripts/extract_owid_data.py`) mengekstrak subset 10 negara ASEAN (2000-2024) dari CSV resmi OWID ke `data/asean-energy-2000-2024.json`; modul logika murni (`js/data-utils.js`) menghitung KPI, seri tren, peringkat regional, dan komposisi bauran listrik secara deterministik dan diuji lewat `node --test`; kontroler UI (`js/app.js`) memuat JSON lewat `fetch()`, merender tiga visualisasi Chart.js (Line, Horizontal Bar, Pie), mengelola tema Terang/Gelap, filter, menu mobile, dan status loading/error/empty.

**Tech Stack:** HTML5, CSS3 (custom properties, mobile-first 3-state responsive grid), Vanilla JavaScript (ES Modules), Chart.js 4.4.x (`defer` CDN), Python 3.13 (ekstraksi dataset), Node.js built-in test runner (`node --test`), GitHub CLI (`gh`), Vercel CLI (`vercel`).

**Spec:** [2026-12-27-asean-energy-dashboard-design.md](file:///d:/A%20Kuliah/Semester%207/VISUALISASI%20DATA/Visualisasi%20Berbasis%20Web/docs/superpowers/specs/2026-12-27-asean-energy-dashboard-design.md)

## Global Constraints

- Stack wajib: HTML5, CSS3, JavaScript murni, dan Chart.js 4.x (tanpa React/Vue/bundler).
- Data 100% riil dari Our World in Data Energy Dataset (`owid-energy-data.csv`), tahun 2000-2024, 10 negara ASEAN; nilai `null` tidak pernah diubah menjadi `0`.
- Prinsip visualisasi data: baseline sumbu nilai mulai dari `0` (`beginAtZero: true`), data-ink ratio tinggi (tanpa 3D/bayangan/grid berlebih), Horizontal Bar Chart selalu urut peringkat tertinggi ke terendah dengan focus+context, Pie Chart maksimal 6 kategori urut terbesar searah jarum jam dari pukul 12 didampingi tabel angka presisi, pembeda garis (`borderDash`) selain warna pada Line Chart.
- Anti-slop wajib (`antislop` + `ui` + `copywriting` + `human` + `layoutmobile` + `code`): dial `ENERGY 2 / RHYTHM 3 / MOTION 1`; nol em dash; nol emoji dekoratif; nol buzzword AI; kontras WCAG AA >= 4.5:1 teks normal dan >= 3:1 teks besar/kontrol di mode Terang dan Gelap; target sentuh >= 44x44px; `cursor: pointer` base layer; `:focus-visible` jelas; `prefers-reduced-motion` dihormati; zero horizontal overflow pada 320px, 768px, 1024px, dan 1440px.
- Bahasa UI dan README: Bahasa Indonesia natural dengan pemformatan angka lokal (`id-ID`).

## Review Focus

1. **Nilai `null` pada salah satu komponen sumber gabungan (`solar_electricity` vs `wind_electricity` atau `biofuel_electricity` vs `other_renewable_exc_biofuel_electricity`):** Jika salah satu numerik dan pasangannya `null`, `buildElectricityMix()` harus menjumlahkan nilai yang tersedia tanpa membuang angka valid atau memalsukan `null + null` menjadi `0` (dipin oleh test di Task 2).
2. **Negara dengan metrik `null` pada Bar Chart peringkat ASEAN:** `buildAseanRanking()` harus mengeluarkan negara `null` dari daftar terurut agar tidak keliru masuk sebagai peringkat terendah (misalnya intensitas karbon `0`), lalu mencantumkan negara yang dikecualikan pada `missingCountries` (dipin oleh test di Task 2).
3. **Tahun awal `2000` tanpa data tahun sebelumnya (`1999`):** `buildCountrySummary()` dan `buildElectricityMix()` harus mengembalikan `delta: null` sehingga UI menampilkan keterangan jujur tanpa `NaN` atau `-100%` (dipin oleh test di Task 2).
4. **Kegagalan `fetch()` atau dataset kosong untuk kombinasi filter tertentu:** UI harus menampilkan error state dengan tombol aktif `"Muat Ulang Dataset"` serta empty state dengan tombol `"Kembali ke Indonesia 2024"` tanpa exception console (diverifikasi di Task 5).
5. **Pergantian tema Terang/Gelap dan menu mobile lewat keyboard:** Saat tema diubah, warna sumbu/label/tooltip/border semua 3 chart Chart.js ikut diperbarui agar kontras >= 4.5:1 tetap terjaga; menu mobile dapat ditutup lewat `Escape` dan mengembalikan fokus ke tombol `"Menu"` (diverifikasi di Task 5).

---

### Task 1: Ekstraksi Dataset Resmi OWID ASEAN (2000-2024) dan Konfigurasi Repo

**Files:**
- Create: `scripts/extract_owid_data.py`
- Create: `data/asean-energy-2000-2024.json`
- Create: `.gitignore`
- Create: `.vercelignore`

**Interfaces:**
- Produces: `data/asean-energy-2000-2024.json` dengan bentuk:
  ```json
  {
    "metadata": {
      "source": "Our World in Data Energy Dataset (Ember & Energy Institute)",
      "sourceUrl": "https://github.com/owid/energy-data",
      "extractedAt": "YYYY-MM-DD",
      "yearRange": [2000, 2024],
      "countries": ["Brunei", "Cambodia", "Indonesia", "Laos", "Malaysia", "Myanmar", "Philippines", "Singapore", "Thailand", "Vietnam"]
    },
    "records": [
      {
        "country": "Indonesia",
        "isoCode": "IDN",
        "year": 2024,
        "population": 283487936,
        "electricityGeneration": 371.54,
        "fossilElectricity": 304.33,
        "renewablesElectricity": 67.21,
        "coalElectricity": 228.43,
        "gasElectricity": 68.78,
        "oilElectricity": 7.12,
        "hydroElectricity": 27.29,
        "solarElectricity": 1.35,
        "windElectricity": 0.47,
        "biofuelElectricity": 21.14,
        "otherRenewableElectricity": 16.96,
        "renewablesShareElec": 18.09,
        "fossilShareElec": 81.91,
        "greenhouseGasEmissions": 252.74,
        "carbonIntensityElec": 680.25,
        "perCapitaElectricity": 1310.6
      }
    ]
  }
  ```

- [ ] **Step 1: Tulis skrip ekstraksi `scripts/extract_owid_data.py`**
  Unduh `https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv`, filter 10 negara ASEAN untuk `2000 <= year <= 2024`, konversi sel kosong menjadi `None` (JSON `null`) tanpa memaksa `0`, lalu tulis ke `data/asean-energy-2000-2024.json`.
- [ ] **Step 2: Jalankan skrip dan verifikasi integritas JSON**
  Run: `python scripts/extract_owid_data.py` lalu validasi jumlah record = 250, 10 negara, rentang 2000-2024, dan Indonesia 2024 `electricityGeneration === 371.54`.
- [ ] **Step 3: Buat `.gitignore` dan `.vercelignore`**
  `.vercelignore` mengecualikan `scripts/`, `tests/`, `docs/`, `screenshots/`, `.git/`, dan `*.test.mjs` agar hanya aset produksi yang di-deploy ke Vercel.
- [ ] **Step 4: Inisialisasi git dan commit Task 1**
  Run: `git init` (jika belum ada), lalu `git add scripts/extract_owid_data.py data/asean-energy-2000-2024.json .gitignore .vercelignore docs/` dan `git commit -m "chore: extract verified OWID ASEAN energy dataset 2000-2024"`.

---

### Task 2: Modul Transformasi Data Murni (`js/data-utils.js`) dengan TDD

**Files:**
- Create: `tests/data-utils.test.mjs`
- Create: `js/data-utils.js`

**Interfaces:**
- Consumes: `data/asean-energy-2000-2024.json` (`records` array).
- Produces (ES module exports dari `js/data-utils.js`):
  - `COUNTRY_LABELS_ID`: peta nama Inggris ke nama tampilan Indonesia (mis. `Cambodia -> Kamboja`, `Philippines -> Filipina`, `Singapore -> Singapura`).
  - `formatNumberId(value, decimals = 2) -> string` (mengembalikan `"Data tidak tersedia"` jika `value == null` atau `Number.isNaN(value)`).
  - `buildCountrySummary(records, country, year) -> { country, year, totalTwh, totalDeltaTwh, renewablesSharePct, renewablesDeltaPct, carbonIntensity, carbonDelta, hasData }`
  - `buildTrendSeries(records, country, startYear, endYear) -> { years, fossilTwh, renewablesTwh, emissionsMt, summary }` (mempertahankan `null`, tanpa mengganti ke `0`).
  - `buildAseanRanking(records, year, metricKey) -> { items, missingCountries, focusRank, highest, lowest }` (diurutkan menurun untuk semua metrik; `metricKey` mendukung `'electricityGeneration'`, `'renewablesShareElec'`, `'carbonIntensityElec'`).
  - `buildElectricityMix(records, country, year) -> { totalTwh, items, residualTwh, hasChartData }` (6 kelompok sumber, urut dari `twh` terbesar, menghitung `sharePct` terhadap `electricityGeneration`, menghitung `deltaTwh` terhadap `year - 1`, menggabungkan pasangan `solar+wind` dan `biofuel+otherRenewable` sesuai aturan null).

- [ ] **Step 1: Tulis failing tests di `tests/data-utils.test.mjs`**
  Tulis test menggunakan `node:test` dan `node:assert/strict` untuk:
  1. `formatNumberId` memformat desimal gaya `id-ID` dan menangani `null`/`undefined`.
  2. `buildCountrySummary` untuk Indonesia 2024 (membandingkan terhadap 2023) dan untuk tahun 2000 (`delta` harus `null`).
  3. `buildTrendSeries` memfilter rentang tahun dan mempertahankan `null` tanpa menggantinya menjadi `0`.
  4. `buildAseanRanking` mengurutkan 10 negara ASEAN tertinggi ke terendah, mengeluarkan negara bernilai `null` ke `missingCountries`, dan menghitung peringkat fokus dengan penyebut jumlah negara berdata.
  5. `buildElectricityMix` menggabungkan pasangan sumber saat salah satu `null` (mis. `solar=1.0, wind=null -> 1.0`, dan `null + null -> null`), mengurutkan terbesar ke terkecil, serta mendeteksi `hasChartData: false` jika total `<= 0` atau seluruh sumber `null`.
  6. Integration test terhadap file asli `data/asean-energy-2000-2024.json` untuk Indonesia 2024 memastikan total 371.54 TWh, pangsa batu bara ~61.48%, dan `Math.abs(residualTwh) < 0.05`.
- [ ] **Step 2: Jalankan test untuk memastikan gagal (RED)**
  Run: `node --test tests/data-utils.test.mjs`
  Expected: FAIL karena `js/data-utils.js` belum ada.
- [ ] **Step 3: Implementasikan `js/data-utils.js`**
  Tulis kode ES module bersih dan minimal hingga semua assertion lulus, patuh `antislop-code` (tanpa komentar basa-basi atau banner).
- [ ] **Step 4: Jalankan seluruh suite test untuk memastikan lulus (GREEN)**
  Run: `node --test`
  Expected: Semua test PASS dengan 0 kegagalan.
- [ ] **Step 5: Commit Task 2**
  `git add js/data-utils.js tests/data-utils.test.mjs && git commit -m "feat: add tested ASEAN energy data transformation utilities"`

---

### Task 3: Markup Semantik (`index.html`) dan Sistem Desain Responsif Anti-Slop (`styles.css`)

**Files:**
- Create: `index.html`
- Create: `styles.css`

**Interfaces:**
- Produces: ID elemen DOM yang terikat ke `js/app.js`:
  - Kontrol global: `#theme-toggle`, `#menu-toggle`, `#site-nav`, `#country-select`, `#year-select`, `#range-controls`, `#reset-filters-btn`.
  - Status & banner: `#app-status`, `#error-panel`, `#retry-load-btn`, `#dashboard-content`.
  - Sorotan pembuka: `#kpi-heading`, `#kpi-total`, `#kpi-total-delta`, `#kpi-renewables`, `#kpi-renewables-delta`, `#kpi-carbon`, `#kpi-carbon-delta`.
  - Section 1 (`#tren`): `#trend-title`, `#trend-subtitle`, `#trend-metric-tabs`, `#trend-chart`, `#trend-empty`, `#trend-insight`.
  - Section 2 (`#perbandingan`): `#bar-title`, `#bar-subtitle`, `#bar-metric-tabs`, `#bar-chart`, `#bar-empty`, `#bar-footnote`, `#ranking-summary`.
  - Section 3 (`#bauran`): `#pie-title`, `#pie-subtitle`, `#pie-chart`, `#pie-empty`, `#mix-table-body`, `#mix-table-caption`, `#mix-footnote`.

- [ ] **Step 1: Bangun `index.html`**
  - `<html lang="id">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0">` (tanpa memblokir zoom).
  - Muat Google Fonts `Newsreader` (optical size 6..72, 400-600) dan `Plus Jakarta Sans` (400-700) secara non-blocking (`preconnect` + `display=swap`), dan Chart.js 4.4.7 via jsDelivr dengan atribut `defer`.
  - Skip link ke `#konten-utama`, landmark `<header>`, `<nav aria-label="Navigasi bagian">`, `<main id="konten-utama">`, `<footer id="metodologi">`, tepat satu `<h1>`, hierarki heading berurutan tanpa lompatan.
  - Tanpa eyebrow pill badge di atas `<h1>`, tanpa emoji dekoratif, tanpa em dash, tanpa status dot palsu.
  - Semua kontrol memiliki `<label for>` terlihat atau `aria-label` lengkap, grup tab memakai `aria-pressed` pada `<button type="button">`, serta container chart punya ruang tinggi tetap agar mencegah layout shift (R-40).
- [ ] **Step 2: Bangun `styles.css` mobile-first (3 tingkat breakpoint)**
  - Definisikan seluruh token warna Terang (`:root`) dan Gelap (`[data-theme="dark"]`) sesuai rasio WCAG AA terverifikasi di spec.
  - Atur base layer `cursor: pointer` pada semua elemen interaktif aktif dan `cursor: not-allowed` pada `:disabled`, plus `:focus-visible` 2px solid kontras tinggi (R-32, R-39).
  - Terapkan motif identitas garis editorial ganda (`border-top: 2px solid var(--ink)` + pseudo-rule `1px solid var(--border)`).
  - Tata letak 3 tingkat: Mobile (`< 640px`, 1 kolom, tombol `"Menu"` 44x44px, padding rapat, fluid `clamp()`), Tablet (`640px-1023px`, 2 kolom kontrol & ringkasan), Desktop (`>= 1024px`, grid asimetris 7:5 pembuka, Line lebar penuh + catatan samping, Bar 8:4 + peringkat, Pie 5:7 + tabel rincian).
  - Bungkus transisi halus dengan `@media (prefers-reduced-motion: no-preference)`.
- [ ] **Step 3: Verifikasi kontras CSS dan tidak ada pelanggaran teks/em dash**
  Jalankan script Python pemeriksa cepat untuk memastikan 0 em dash (`—`) dan 0 emoji pada `index.html` & `styles.css`, serta memverifikasi ulang seluruh pasangan token warna Gelap & Terang lewat `contrast-check.py`.
- [ ] **Step 4: Commit Task 3**
  `git add index.html styles.css && git commit -m "feat: add accessible editorial dashboard markup and responsive styles"`

---

### Task 4: Aplikasi Interaktif Chart.js (`js/app.js`)

**Files:**
- Create: `js/app.js`

**Interfaces:**
- Consumes: `js/data-utils.js`, `data/asean-energy-2000-2024.json`, elemen DOM dari `index.html`, global `window.Chart`.

- [ ] **Step 1: Implementasikan loader data dan manajemen state di `js/app.js`**
  - State default: `{ country: 'Indonesia', year: 2024, trendStartYear: 2000, trendMetric: 'generation', barMetric: 'electricityGeneration', theme: savedOrLight }`.
  - Muat `./data/asean-energy-2000-2024.json` via `fetch()`, tangani loading state, error state (tombol `"Muat Ulang Dataset"` memanggil `loadDataset()` ulang), serta empty state per grafik dengan tombol pemulihan `"Kembali ke Indonesia 2024"`.
- [ ] **Step 2: Implementasikan ketiga visualisasi Chart.js sesuai kaidah visualisasi data**
  1. **Line Chart (`renderTrendChart`):**
     - Mode `generation`: dua seri (`Energi Fosil (TWh)` garis solid terracotta; `Energi Terbarukan (TWh)` garis pine-teal dengan pola dash `[6, 4]` agar dibedakan bukan hanya oleh warna).
     - Mode `emissions`: seri tunggal `Emisi Gas Rumah Kaca Sektor Listrik (MtCO2e)` warna terracotta dengan isian area sangat halus.
     - `beginAtZero: true`, `spanGaps: false`, tanpa grid vertikal, label sumbu dengan satuan eksplisit, tooltip presisi lokal `id-ID`.
  2. **Horizontal Bar Chart (`renderBarChart`):**
     - `indexAxis: 'y'`, selalu diurutkan dari nilai tertinggi ke terendah.
     - Focus + context: negara fokus disorot dengan aksen utama (`#0E6458` terang / `#4BC2AE` gelap; atau terracotta saat metrik `carbonIntensityElec`), 9 negara lain abu mineral netral (`#9BA4AC` terang / `#56636E` gelap).
     - `beginAtZero: true`, label negara tetap horizontal dan utuh di layar HP, tooltip menampilkan nilai + satuan + peringkat (`Peringkat #1 dari 10 negara ASEAN`).
  3. **Pie Chart (`renderPieChart`) + Tabel Rincian (`renderMixTable`):**
     - `type: 'pie'`, maksimal 6 irisan terurut terbesar searah jarum jam dari pukul 12 (`rotation: 0`), batas irisan 2px warna permukaan (`--surface`) untuk kontras non-teks >= 3:1, tanpa efek 3D/bayangan.
     - Tooltip menampilkan `TWh` dan persentase pangsa sekaligus.
     - Memperbarui tabel semantik di kanan (Sumber, TWh, Pangsa %, dan Perubahan vs tahun sebelumnya).
- [ ] **Step 3: Implementasikan aksesibilitas interaksi, tema, dan `prefers-reduced-motion`**
  - Toggle tema memperbarui `data-theme`, `aria-pressed`, `localStorage`, dan langsung menggambar ulang konfigurasi warna 3 chart tanpa memuat ulang halaman.
  - Menu mobile (`#menu-toggle`) menangani klik, `aria-expanded`, penutupan dengan `Escape` dan klik tautan, serta mengembalikan fokus ke tombol pemicu.
  - Menonaktifkan animasi Chart.js (`animation: false`) jika `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
- [ ] **Step 4: Commit Task 4**
  `git add js/app.js && git commit -m "feat: wire interactive Chart.js visualizations, filters, and theme toggle"`

---

### Task 5: Verifikasi Menyeluruh di Browser (Desktop & Mobile), Screenshot, dan Delivery Gate Anti-Slop

**Files:**
- Create: `screenshots/desktop-light.png`
- Create: `screenshots/desktop-dark.png`
- Create: `screenshots/mobile-light.png`

- [ ] **Step 1: Jalankan server lokal sementara dan verifikasi dengan subagent browser**
  Jalankan server HTTP lokal (`python -m http.server 4173`), lalu delegasikan pemeriksaan menyeluruh ke subagent `browser` untuk:
  - Memeriksa 0 console error dan 0 network error.
  - Klik dan uji setiap kontrol interaktif satu per satu (R-35): ganti Negara Fokus (`Indonesia -> Vietnam -> Laos`), ganti Tahun Snapshot (`2024 -> 2015 -> 2000`), klik semua tombol Rentang Tahun (`2000-2024`, `2010-2024`, `2015-2024`), ganti tab Line Chart (`Emisi Listrik`), ganti tab Bar Chart (`Pangsa Terbarukan`, `Intensitas Karbon`), klik `Reset ke Indonesia 2024`, uji toggle Mode Gelap dan kembali ke Mode Terang, uji tautan navigasi `#tren`, `#perbandingan`, `#bauran`, `#metodologi`.
  - Uji responsivitas pada 375px (mobile), 768px (tablet), dan 1440px (desktop): pastikan `document.documentElement.scrollWidth <= window.innerWidth` (nol horizontal overflow), tombol `Menu` mobile membuka/menutup panel dan `Escape` menutupnya.
  - Ambil screenshot tampilan Desktop (Terang & Gelap) dan Mobile (375px) lalu simpan ke folder `screenshots/`.
- [ ] **Step 2: Jalankan ulang unit test + audit Delivery Gate Anti-Slop**
  Run: `node --test` dan cek seluruh 4 blok Delivery Gate (`antislop`) + checklist UI/Copywriting/Human/Layoutmobile/Code. Perbaiki bila ada temuan sekecil apa pun sebelum lanjut.

---

### Task 6: Dokumentasi `README.md`, Upload ke GitHub, dan Deployment ke Vercel

**Files:**
- Create: `README.md`

- [ ] **Step 1: Tulis `README.md` lengkap sesuai ketentuan tugas**
  Mencakup:
  - Judul dan tujuan dashboard.
  - Sumber dan deskripsi singkat dataset (Our World in Data Energy Dataset, Ember & Energy Institute, 10 negara ASEAN 2000-2024, tautan sumber asli).
  - Penjelasan masing-masing visualisasi (Line Chart, Horizontal Bar Chart, Pie Chart) beserta kaidah visualisasi data yang diterapkan.
  - Screenshot tampilan dashboard desktop dan mobile.
  - Cara menjalankan secara lokal dan link deployment aplikasi Vercel + link repository GitHub.
- [ ] **Step 2: Buat repository GitHub dan push source code (setelah konfirmasi nama repo)**
  Gunakan `gh auth status` untuk cek login, buat repo publik via `gh repo create`, push branch `main`.
- [ ] **Step 3: Deploy ke Vercel dan verifikasi URL publik**
  Deploy dengan `vercel --prod`, perbarui tautan live Vercel & GitHub di `README.md`, commit + push pembaruan terakhir, lalu uji URL publik Vercel di browser untuk memastikan aplikasi live berjalan mulus tanpa error.
