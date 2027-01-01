# Linverse

Linverse (Linear Universe) adalah kalkulator aljabar linear berbasis web yang saya buat untuk proyek akhir mata kuliah Aljabar Linear. Semuanya berjalan langsung di browser tanpa perlu install apa-apa, tanpa server, dan tanpa library matematika.

Semua hitungan disimpan dalam bentuk pecahan eksak pakai `BigInt`, jadi angka seperti `1/3` tidak berubah jadi `0.3333` di tengah proses. Selain hasil akhir, program juga menampilkan langkah pengerjaannya.

## Tautan

- Program: https://nafarrel-tns.github.io/linverse-proyek-akhir-alin-nafarrel/
- GitHub: https://github.com/nafarrel-tns/linverse-proyek-akhir-alin-nafarrel

## Fitur

- EBT / OBE: reduksi matriks maksimal 5 × 5 sampai bentuk eselon baris tereduksi, lengkap dengan rank dan langkah OBE.
- Determinan: untuk matriks persegi maksimal 5 × 5, bisa pakai metode reduksi baris atau ekspansi kofaktor.
- Invers: metode Gauss-Jordan `[A | I]` dengan pengecekan `A × A⁻¹ = I` dan keterangan kalau matriks tidak punya invers.
- SPL: maksimal 4 persamaan dan 5 variabel, tersedia metode Gauss-Jordan (solusi tunggal, tak hingga/parametrik, atau inkonsisten) dan aturan Cramer.
- Pilihan tampilan angka (pecahan atau desimal) dan langkah OBE (lihat semua atau satu per satu).

## Format Input

- Bilangan bulat, contoh: `3`, `-5`
- Pecahan, contoh: `2/3`, `-1/4`
- Desimal, contoh: `0.5` atau `0,5`
- Sel kosong dianggap `0`

## Struktur File

```text
index.html        kerangka halaman dan menu
style.css         tampilan dan responsif HP
fonts/            font Orbitron lokal
js/pecahan.js     kelas Pecahan berbasis BigInt
js/obe.js         fungsi OBE dan operasi matriks dasar
js/aljabar.js     algoritma EBT, determinan, invers, dan SPL
js/ui.js          animasi, sorot baris, dan tampilan UI
js/app.js         pengatur input, tombol, contoh, dan hasil
