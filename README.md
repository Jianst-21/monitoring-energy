# Monitor Energi ASEAN (2000-2024)

Dashboard visualisasi data berbasis web untuk memantau perkembangan pembangkitan listrik, pangsa energi terbarukan, dan intensitas emisi karbon sektor ketenagalistrikan di Indonesia serta sembilan negara ASEAN lainnya pada periode 2000 hingga 2024.

Aplikasi ini dibangun menggunakan HTML5, CSS3 modular, JavaScript (ES Modules), dan Chart.js 4.4.7 tanpa framework tambahan agar ringan, mudah dimodifikasi per komponen, responsif di desktop maupun smartphone, dan siap di-deploy melalui Vercel.

## Tujuan Dashboard

1. Membandingkan pertumbuhan pembangkitan listrik berbasis energi fosil terhadap energi terbarukan serta tren emisi sektor listrik di masing-masing negara ASEAN (2000-2024).
2. Membandingkan posisi Indonesia terhadap sembilan negara ASEAN lain pada total pembangkitan listrik (`TWh`), pangsa energi terbarukan (`%`), dan intensitas karbon (`gCO2/kWh`).
3. Memperlihatkan komposisi bauran sumber pembangkitan listrik (batu bara, gas alam, hidro, bioenergi dan panas bumi, minyak, serta surya dan angin) secara proporsional disertai tabel angka presisi.

## Sumber dan Deskripsi Dataset

- **Nama Dataset:** Our World in Data Energy Dataset (`owid-energy-data.csv`)
- **Sumber Resmi:** [https://github.com/owid/energy-data](https://github.com/owid/energy-data) (kompilasi resmi Ember Yearly Electricity Data dan Energy Institute Statistical Review of World Energy)
- **Cakupan Subset Lokal:** 10 negara ASEAN (Brunei Darussalam, Filipina, Indonesia, Kamboja, Laos, Malaysia, Myanmar, Singapura, Thailand, dan Vietnam) untuk periode 2000 sampai 2024 (250 catatan tahunan) pada [data/asean-energy-2000-2024.json](./data/asean-energy-2000-2024.json), diekstrak menggunakan skrip [scripts/extract_owid_data.py](./scripts/extract_owid_data.py).
- **Variabel Utama:**
  - `electricityGeneration`, `fossilElectricity`, `renewablesElectricity` (TWh)
  - `coalElectricity`, `gasElectricity`, `oilElectricity`, `hydroElectricity`, `solarElectricity`, `windElectricity`, `biofuelElectricity`, `otherRenewableElectricity` (TWh)
  - `renewablesShareElec`, `fossilShareElec` (%)
  - `greenhouseGasEmissions` (MtCO2e) dan `carbonIntensityElec` (gCO2/kWh)
- **Integritas Data:** Nilai kosong pada dataset sumber dipertahankan sebagai `null` dan ditampilkan apa adanya sebagai `Data tidak tersedia` atau `Tidak tercatat` tanpa pernah diubah menjadi nol.

## Penjelasan Visualisasi

### 1. Line Chart: Tren Fosil vs Terbarukan dan Emisi Listrik
Menampilkan deret waktu pada rentang yang dapat dipilih (`2000-2024`, `2010-2024`, atau `2015-2024`) dengan pilihan metrik `Fosil vs Terbarukan` dan `Emisi Listrik`. Sumbu nilai dimulai dari `0`, kedua seri dibedakan lewat warna semantik sekaligus pola garis (solid vs putus-putus), dan garis terbuka mulus dari kiri ke kanan saat masuk layar. Klik titik tahun mana pun pada garis untuk mengubah `Tahun Snapshot` di seluruh dashboard.

### 2. Horizontal Bar Chart: Perbandingan 10 Negara ASEAN
Membandingkan seluruh negara ASEAN pada tahun snapshot terpilih untuk metrik `Total Listrik (TWh)`, `Terbarukan (%)`, atau `Intensitas Karbon (gCO2/kWh)`. Batang diurutkan dari nilai tertinggi ke terendah dengan baseline `0` dan orientasi horizontal agar nama negara terbaca utuh di smartphone. Saat muncul, seluruh batang tumbuh dari kiri ke kanan dengan warna abu-abu seragam lalu warna highlight negara fokus muncul secara halus. Klik batang negara mana pun untuk langsung mengganti `Negara Fokus`.

### 3. Pie Chart dan Tabel Rincian: Bauran Sumber Pembangkitan Listrik
Menampilkan proporsi maksimal enam kelompok sumber listrik terurut searah jarum jam dari pukul 12, didampingi tabel rincian `TWh`, `Pangsa`, dan perubahan tahun ke tahun (`YoY`). Saat kursor diarahkan ke irisan atau baris tabel, irisan pie bergeser terpisah secara halus dari badan utama dan kembali rapat ketika kursor keluar. Klik irisan atau baris tabel untuk mengunci sorotan.

## Struktur Modular Proyek

```text
.
├── index.html                        # Kerangka semantik halaman utama
├── favicon.svg                       # Ikon aplikasi
├── styles.css                        # Entry point stylesheet modular
├── css/
│   ├── tokens.css                    # Token warna, tipografi, dan radius
│   ├── base.css                      # Reset, tombol, fokus keyboard, dan status UI
│   ├── header.css                    # Navigasi atas dan menu mobile
│   ├── hero.css                      # Ringkasan KPI dan panel filter
│   ├── sections.css                  # Tata letak tiga bagian grafik dan tabel
│   └── footer.css                    # Footer sumber data dan definisi satuan
├── js/
│   ├── app.js                        # Orchestrator mount komponen dan fetch JSON
│   ├── state.js                      # Central store untuk sinkronisasi antar-grafik
│   ├── data-utils.js                 # Fungsi murni transformasi dan agregasi data
│   ├── charts/
│   │   └── chart-helpers.js          # Helper Chart.js, clip reveal 60fps, observer
│   └── components/
│       ├── header.js                 # Komponen header dan menu responsif
│       ├── hero-summary.js           # Komponen KPI utama dan filter
│       ├── trend-section.js          # Komponen Line Chart interaktif
│       ├── comparison-section.js     # Komponen Horizontal Bar Chart interaktif
│       ├── mix-section.js            # Komponen Pie Chart dan tabel sorot silang
│       └── footer.js                 # Komponen footer sumber data
├── data/
│   └── asean-energy-2000-2024.json   # Dataset subset OWID (10 negara ASEAN, 2000-2024)
├── scripts/
│   └── extract_owid_data.py          # Skrip ekstraksi CSV OWID ke JSON
├── tests/
│   └── data-utils.test.mjs           # Unit test menggunakan Node.js test runner
└── screenshots/                      # Tangkapan layar tampilan desktop, tablet, mobile
```

## Screenshot Tampilan Dashboard

### Desktop (1440px)
![Ringkasan utama desktop dashboard Monitor Energi ASEAN](./screenshots/desktop-overview.png)
![Grafik garis tren energi fosil dan terbarukan](./screenshots/desktop-line-chart.png)
![Grafik batang horizontal perbandingan 10 negara ASEAN](./screenshots/desktop-bar-chart.png)
![Grafik lingkaran bauran listrik dan tabel rincian](./screenshots/desktop-pie-chart.png)

### Tablet (768px) dan Smartphone (375px)
![Tampilan tablet dashboard Monitor Energi ASEAN](./screenshots/tablet-view.png)
![Tampilan mobile dashboard Monitor Energi ASEAN](./screenshots/mobile-view.png)

## Link Repository dan Deployment

- **Repository GitHub:** [https://github.com/Jianst-21/monitoring-energy](https://github.com/Jianst-21/monitoring-energy)
- **URL Publik Vercel:** [https://monitoring-energy.vercel.app/](https://monitoring-energy.vercel.app/)

## Menjalankan Secara Lokal dan Pengujian

Jalankan melalui server HTTP lokal agar browser dapat memuat file JSON via `fetch()`:

```bash
python -m http.server 4173
```

Buka `http://127.0.0.1:4173` di browser.

Untuk menjalankan seluruh unit test:

```bash
node --test
```
