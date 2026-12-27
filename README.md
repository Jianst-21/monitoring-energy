# Monitor Energi ASEAN (2000-2024)

Dashboard visualisasi data berbasis web untuk memantau perkembangan pembangkitan listrik, pangsa energi terbarukan, dan intensitas emisi karbon sektor ketenagalistrikan di Indonesia serta 9 negara ASEAN lainnya pada periode 2000 hingga 2024.

Proyek ini dibuat menggunakan HTML5, CSS3, JavaScript (ES Modules), dan Chart.js 4.4.7 tanpa framework eksternal agar ringan, responsif di desktop maupun smartphone, dan siap dipublikasikan melalui GitHub dan Vercel.

## Tujuan Dashboard

1. Membandingkan pertumbuhan pembangkitan listrik berbasis energi fosil terhadap energi terbarukan serta tren emisi sektor ketenagalistrikan dari tahun 2000 hingga 2024.
2. Menyajikan perbandingan langsung posisi Indonesia terhadap seluruh negara ASEAN pada total pembangkitan listrik (`TWh`), pangsa energi terbarukan (`%`), dan intensitas karbon (`gCO2/kWh`).
3. Memperlihatkan komposisi bauran sumber listrik negara terpilih (batu bara, gas alam, hidro, bioenergi & panas bumi, minyak, serta surya & angin) secara proporsional sekaligus terukur dalam tabel angka presisi.

## Sumber dan Deskripsi Dataset

- **Nama Dataset:** Our World in Data Energy Dataset (`owid-energy-data.csv`)
- **Sumber Resmi:** [https://github.com/owid/energy-data](https://github.com/owid/energy-data) (kompilasi resmi Ember Yearly Electricity Data dan Energy Institute Statistical Review of World Energy)
- **Cakupan Subset Lokal:** 10 negara ASEAN (Brunei Darussalam, Filipina, Indonesia, Kamboja, Laos, Malaysia, Myanmar, Singapura, Thailand, Vietnam) untuk tahun 2000 sampai 2024 (250 catatan tahunan) yang diekstrak ke [data/asean-energy-2000-2024.json](./data/asean-energy-2000-2024.json) menggunakan skrip [scripts/extract_owid_data.py](./scripts/extract_owid_data.py).
- **Variabel Utama:**
  - `electricityGeneration`, `fossilElectricity`, `renewablesElectricity` (TWh)
  - `coalElectricity`, `gasElectricity`, `oilElectricity`, `hydroElectricity`, `solarElectricity`, `windElectricity`, `biofuelElectricity`, `otherRenewableElectricity` (TWh)
  - `renewablesShareElec`, `fossilShareElec` (%)
  - `greenhouseGasEmissions` (MtCO2e) dan `carbonIntensityElec` (gCO2/kWh)
- **Integritas Data:** Nilai yang kosong pada dataset sumber dipertahankan sebagai `null` dan ditampilkan sebagai `Data tidak tersedia` atau `Tidak tercatat` tanpa pernah diubah menjadi angka nol.

## Penjelasan Visualisasi

### 1. Line Chart: Tren Pembangkitan Fosil vs Terbarukan dan Emisi Listrik
Menampilkan perubahan deret waktu pada rentang yang dapat dipilih (`2000-2024`, `2010-2024`, atau `2015-2024`). Pengguna dapat berpindah antara mode perbandingan `Fosil vs Terbarukan (TWh)` dan `Emisi Listrik (MtCO2e)`. Sumbu nilai selalu dimulai dari `0`, dan kedua seri dibedakan tidak hanya melalui warna semantik (terracotta untuk fosil, pine-teal untuk terbarukan) tetapi juga pola garis (solid vs putus-putus) serta bentuk penanda agar tetap terbaca oleh pembaca dengan keterbatasan penglihatan warna.

### 2. Horizontal Bar Chart: Perbandingan 10 Negara ASEAN
Membandingkan seluruh negara ASEAN pada tahun snapshot yang dipilih (2000 hingga 2024) dalam tiga pilihan metrik: `Total Listrik (TWh)`, `Terbarukan (%)`, dan `Intensitas Karbon (gCO2/kWh)`. Grafik menggunakan orientasi horizontal agar nama negara tetap mendatar dan mudah dibaca di smartphone, diurutkan dari nilai tertinggi ke terendah dengan baseline nol, serta menerapkan pendekatan *focus + context* (hanya negara fokus yang disorot warna aksen, sementara sembilan negara lain menggunakan warna abu mineral netral).

### 3. Pie Chart & Tabel Rincian: Bauran Sumber Pembangkitan Listrik
Menampilkan proporsi maksimal 6 kelompok sumber pembangkit listrik pada negara dan tahun terpilih. Irisan diurutkan dari pangsa terbesar searah jarum jam mulai pukul 12 dengan batas pemisah putih yang tegas. Karena mata manusia lebih presisi membaca angka dibanding sudut irisan kecil, grafik lingkaran didampingi tabel rincian berisi nilai produksi (`TWh`), pangsa (`%`), dan perubahan tahun ke tahun (`YoY`).

## Screenshot Tampilan Dashboard

### Tampilan Desktop (1440px)
![Tampilan utama desktop dashboard Monitor Energi ASEAN](./screenshots/desktop-overview.png)
![Grafik garis tren energi fosil dan terbarukan](./screenshots/desktop-line-chart.png)
![Grafik batang horizontal perbandingan 10 negara ASEAN](./screenshots/desktop-bar-chart.png)
![Grafik lingkaran bauran listrik dan tabel rincian](./screenshots/desktop-pie-chart.png)

### Tampilan Tablet (768px) & Smartphone (375px)
![Tampilan tablet dashboard Monitor Energi ASEAN](./screenshots/tablet-view.png)
![Tampilan mobile dashboard Monitor Energi ASEAN](./screenshots/mobile-view.png)

## Link Repository & Deployment

- **Repository GitHub:** *(akan diisi setelah proses push ke GitHub selesai)*
- **URL Publik Vercel:** *(akan diisi setelah proses deployment ke Vercel selesai)*

## Menjalankan Secara Lokal dan Pengujian

Karena aplikasi memuat file JSON lokal menggunakan `fetch()`, jalankan melalui server HTTP lokal:

```bash
python -m http.server 4173
```

Lalu buka `http://127.0.0.1:4173` di browser.

Untuk menjalankan unit test logika transformasi data:

```bash
node --test
```
