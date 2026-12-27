# Monitor Energi ASEAN (2000-2024)

Dashboard visualisasi data berbasis web untuk memantau perkembangan pembangkitan listrik, pangsa energi terbarukan, dan intensitas emisi karbon sektor ketenagalistrikan di Indonesia serta 9 negara ASEAN lainnya pada periode 2000 hingga 2024.

Proyek ini dibangun menggunakan HTML5, CSS3 modular, JavaScript (ES Modules), dan Chart.js 4.4.7 tanpa framework eksternal agar ringan, mudah diubah per komponen, responsif di desktop maupun smartphone, dan siap di-deploy ke Vercel.

## Tujuan Dashboard

1. Membandingkan pertumbuhan pembangkitan listrik fosil terhadap energi terbarukan serta tren emisi sektor listrik (2000-2024).
2. Membandingkan posisi Indonesia terhadap 9 negara ASEAN lain pada total pembangkitan (`TWh`), pangsa terbarukan (`%`), dan intensitas karbon (`gCO2/kWh`).
3. Menampilkan proporsi bauran sumber listrik (batu bara, gas alam, hidro, bioenergi & panas bumi, minyak, surya & angin) secara visual dan terukur dalam tabel presisi.

## Struktur Modular Proyek

```text
.
├── index.html                        # Kerangka semantik utama
├── styles.css                        # Entry point CSS modular
├── css/
│   ├── tokens.css                    # Token warna, tipografi, dan radius
│   ├── base.css                      # Reset, tombol, aksesibilitas fokus, status
│   ├── header.css                    # Navigasi sticky dan menu mobile
│   ├── hero.css                      # Ringkasan KPI dan panel filter
│   ├── sections.css                  # Tata letak 3 bab grafik dan tabel rincian
│   └── footer.css                    # Footer sumber data dan definisi satuan
├── js/
│   ├── app.js                        # Orchestrator mount komponen dan fetch JSON
│   ├── state.js                      # Central reactive store untuk sinkronisasi antar-grafik
│   ├── data-utils.js                 # Fungsi murni transformasi & agregasi dataset
│   ├── charts/
│   │   └── chart-helpers.js          # Warna Chart.js, animasi gambar grafik, IntersectionObserver
│   └── components/
│       ├── header.js                 # Komponen header & menu responsif
│       ├── hero-summary.js           # Komponen KPI utama & filter
│       ├── trend-section.js          # Bab 01: Line Chart interaktif
│       ├── comparison-section.js     # Bab 02: Horizontal Bar Chart interaktif
│       ├── mix-section.js            # Bab 03: Pie Chart & tabel sorot silang
│       └── footer.js                 # Komponen footer sumber data
├── data/
│   └── asean-energy-2000-2024.json   # Subset resmi OWID (10 negara ASEAN, 2000-2024)
├── scripts/
│   └── extract_owid_data.py          # Skrip reproduksi ekstraksi CSV OWID ke JSON
├── tests/
│   └── data-utils.test.mjs           # Unit test (Node.js built-in test runner)
└── screenshots/                      # Tangkapan layar desktop, tablet, dan mobile
```

## Sumber dan Deskripsi Dataset

- **Nama Dataset:** Our World in Data Energy Dataset (`owid-energy-data.csv`)
- **Sumber Resmi:** [https://github.com/owid/energy-data](https://github.com/owid/energy-data) (Ember Yearly Electricity Data dan Energy Institute Statistical Review of World Energy)
- **Cakupan:** 10 negara ASEAN (Brunei Darussalam, Filipina, Indonesia, Kamboja, Laos, Malaysia, Myanmar, Singapura, Thailand, Vietnam) tahun 2000 sampai 2024 (250 catatan tahunan).
- **Integritas Data:** Nilai yang kosong pada dataset sumber dipertahankan sebagai `null` dan ditampilkan sebagai `Data tidak tersedia` atau `Tidak tercatat` tanpa diubah menjadi nol.

## Penjelasan Visualisasi & Interaktivitas

### 1. Line Chart: Tren Pembangkitan Fosil vs Terbarukan & Emisi Listrik
Menampilkan deret waktu pada rentang pilihan (`2000-2024`, `2010-2024`, `2015-2024`) dengan tombol ganti metrik (`Fosil vs Terbarukan` dan `Emisi Listrik`). Sumbu nilai dimulai dari `0`, kedua seri dibedakan lewat warna sekaligus pola garis (solid vs putus-putus), dan grafik digambar halus dari kiri ke kanan saat masuk layar. **Interaktif:** klik titik tahun mana pun pada garis untuk mengubah `Tahun Snapshot` di seluruh dashboard.

### 2. Horizontal Bar Chart: Perbandingan 10 Negara ASEAN
Mengurutkan seluruh negara ASEAN dari nilai tertinggi ke terendah pada metrik `Total Listrik (TWh)`, `Terbarukan (%)`, atau `Intensitas Karbon (gCO2/kWh)` dengan baseline nol dan sorotan *focus + context* pada negara aktif. Batang tumbuh berurutan halus saat masuk layar. **Interaktif:** klik batang negara mana pun untuk langsung mengganti `Negara Fokus` di seluruh dashboard.

### 3. Pie Chart & Tabel Rincian: Bauran Sumber Pembangkitan Listrik
Menampilkan proporsi maksimal 6 kelompok sumber listrik terurut searah jarum jam dari pukul 12 dengan batas putih yang jelas, didampingi tabel rincian `TWh`, `Pangsa (%)`, dan `YoY`. **Interaktif:** klik irisan Pie Chart atau baris pada tabel untuk menyorot sumber yang sama secara dua arah lengkap dengan tooltip nilai presisi.

## Screenshot Tampilan Dashboard

### Desktop (1440px)
![Ringkasan utama desktop dashboard Monitor Energi ASEAN](./screenshots/desktop-overview.png)
![Grafik garis tren energi fosil dan terbarukan](./screenshots/desktop-line-chart.png)
![Grafik batang horizontal perbandingan 10 negara ASEAN](./screenshots/desktop-bar-chart.png)
![Grafik lingkaran bauran listrik dan sorot silang tabel](./screenshots/desktop-pie-chart.png)

### Tablet (768px) & Smartphone (375px)
![Tampilan tablet dashboard Monitor Energi ASEAN](./screenshots/tablet-view.png)
![Tampilan mobile dashboard Monitor Energi ASEAN](./screenshots/mobile-view.png)

## Link Repository & Deployment

- **Repository GitHub:** *(akan diisi setelah proses push ke GitHub selesai)*
- **URL Publik Vercel:** *(akan diisi setelah proses deployment ke Vercel selesai)*

## Menjalankan Secara Lokal dan Pengujian

```bash
python -m http.server 4173
```

Buka `http://127.0.0.1:4173` di browser.

Untuk menjalankan seluruh unit test:

```bash
node --test
```
