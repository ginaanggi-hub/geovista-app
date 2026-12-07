# GEOVISTA — Geometry Exploration, Visualization, and Interactive Study

Aplikasi pembelajaran matematika interaktif berbasis web untuk siswa kelas XII SMA/SMK pada materi **Transformasi Geometri** dengan pendekatan **Deep Learning** dan berbasis **STEM**.

## Fitur Utama

1. **Beranda**: Logo & identitas GEOVISTA, deskripsi pembelajaran, pratinjau visual objek geometri interaktif di bidang Kartesius, serta navigasi cepat.
2. **Materi Pembelajaran** (Translasi, Refleksi, Rotasi, Dilatasi): Pengertian, koneksi STEM, pertanyaan pemantik Deep Learning, sifat-sifat, rumus aljabar dan matriks $2 \times 2$, koordinat Kartesius interaktif, contoh soal & pembahasan, serta latihan soal interaktif.
3. **Eksplorasi GeoGebra**: 4 slot media GeoGebra siap pakai yang dapat disunting menggunakan tautan `geogebra.org/m/...` atau kode embed `<iframe>`, dilengkapi mode simulasi lokal.
4. **Kalkulator Transformasi**: Menghitung koordinat 1 titik atau bangun datar, mendukung komposisi 2 transformasi beruntun lengkap dengan langkah matriks dan grafik.
5. **Geo Design Lab**: Studio kreatif merancang pola geometris simetris menggunakan operasi translasi, refleksi, rotasi, dan dilatasi serta ekspor `.svg`.
6. **Evaluasi**: Kuis pilihan ganda (12 soal) dengan filter topik, skor otomatis, dan pembahasan lengkap.
7. **Refleksi Pembelajaran**: Jurnal metakognisi siswa dengan penilaian pemahaman diri per materi dan ekspor catatan `.txt`.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Publikasi via GitHub & Netlify

1. Unggah seluruh proyek ini ke repositori GitHub.
2. Di Netlify, pilih **Add new site → Import an existing project** dan hubungkan repositori GitHub.
3. Konfigurasi build otomatis terbaca dari `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Klik **Deploy site**.
