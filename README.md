# Linverse

Kalkulator aljabar linear berbasis web untuk menghitung matriks dan SPL dengan pecahan eksak (tanpa pembulatan dan tanpa library matematika eksternal).

## Fitur

- **EBT / OBE**: menampilkan langkah reduksi baris dalam mode berurutan (Lihat semua) maupun satu per satu (Prev / Next, mendukung tombol panah keyboard).
- **Determinan**: menggunakan metode reduksi baris (OBE) atau ekspansi kofaktor (baris/kolom).
- **Invers**: menggunakan metode Gauss-Jordan `[A | I]`, lengkap dengan verifikasi `A × A⁻¹ = I`.
- **SPL** (maks. 4 persamaan & 5 variabel): mendukung metode Gauss-Jordan dan Cramer, termasuk uji nilai parameter untuk solusi tak hingga.
- **Responsif**: nyaman dibuka di laptop, tablet, maupun HP. Sel input memakai `inputmode="decimal"` dengan tombol cepat (`−`, `/`, `.`, `0`, `Hapus`), dan langkah OBE yang panjang bisa digeser ke samping di HP.

## Struktur Folder

```text
index.html          halaman utama
style.css           tampilan & responsif
js/
  pecahan.js        aritmetika pecahan eksak berbasis BigInt
  obe.js            operasi baris elementer & matriks dasar
  aljabar.js        RREF, determinan, invers, dan solver SPL
  app.js            logika antarmuka & render hasil
  ui.js             animasi ringan & scroll otomatis
fonts/             huruf Orbitron lokal untuk judul (teks/angka pakai Exo 2 & Space Grotesk dari Google Fonts)
```

## Cara Menjalankan

Buka langsung file `index.html` di browser, atau jalankan server lokal:

```bash
python3 -m http.server 8000
```

Setelah itu buka `http://localhost:8000`.
