SRAGEN MURAL 360 — LOCALHOST THREE.JS
====================================

ISI
- Virtual walkthrough 3D berbasis Three.js.
- Enam desain mural asli sudah dimasukkan sebagai tekstur.
- Dua jalur pendek entrance melewati sisi kiri dan kanan kolam/pulau pembatas, lalu bergabung ke satu lorong utama.
- Struktur atap dan rel berada di atas lorong utama.
- Bidang 01 dan 02 berada di dinding entrance; bidang 03–06 berada di dinding kiri dan kanan lorong utama.
- Model lokasi masih BLOCKOUT / PROPORSI SEMENTARA.

CARA MENJALANKAN (Windows 10/11)
1. Ekstrak folder SRAGEN-MURAL-360.
2. Pastikan Node.js versi LTS sudah terpasang.
3. Buka folder SRAGEN-MURAL-360 di VS Code atau File Explorer.
4. Buka Terminal pada folder tersebut.
5. Jalankan:
      npm install
      npm run dev
6. Buka alamat localhost yang muncul di terminal (biasanya http://localhost:5173).

KONTROL
- Klik MULAI JELAJAHI.
- W / panah atas: maju.
- S / panah bawah: mundur.
- A / D atau panah kiri/kanan: bergeser ke samping.
- Gerakkan mouse: lihat sekeliling; seret mouse jika pointer lock tidak tersedia.
- ESC: melepas kontrol mouse.
- Pilih jalur diagonal kiri atau kanan di entrance untuk mengitari kolam pembatas dan masuk ke lorong utama.

PEMETAAN DESAIN
Kanan dan kiri dihitung dari pengunjung yang menghadap masuk terowongan.
01 SMK 1 Sragen — dinding entrance kanan / depan, sebelum lorong utama
02 SMP 1 Sragen — dinding entrance kiri / depan, sebelum lorong utama
03 SMA 1 Sragen — dinding kanan lorong utama, posisi pertama
04 SMP 5 Sragen — dinding kiri lorong utama, posisi pertama
05 SMP 2 Sragen — dinding kanan lorong utama, posisi kedua
06 SMA 3 Sragen — dinding kiri lorong utama, posisi kedua

Jalur kiri dan kanan hanya berada di entrance; keduanya menyatu sebelum lorong
utama. Jarak tepi-ke-tepi antara panel 03–05 dan 04–06 sekitar 5 cm. Ukuran
bidang mural dipertahankan: 567 × 200 cm untuk
bidang 01–02, 565 × 157 cm untuk 03–04, dan 357 × 158 cm untuk 05–06.

CATATAN PENTING
- Ukuran panel mengikuti ukuran yang dikirim pengguna dengan skala 1 unit Three.js = 1 meter.
- Lebar plaza, bentuk entrance/kolam, lebar/tinggi lorong, panjang, dan posisi panel masih berupa blockout, bukan hasil ukur lokasi.
- Foto udara/referensi lokasi belum tersedia sebagai file lokal dalam paket ini. Untuk mencocokkan susunan bangunan secara akurat, tambahkan foto referensi dan ukuran lapangan.
- Gambar mural dipertahankan proporsinya dengan metode contain. Jika rasio desain berbeda dari rasio dinding, akan ada ruang netral di sisi/atas-bawah gambar; penyesuaian artwork final dapat dilakukan setelah disetujui.
- Untuk build statis: jalankan npm run build. Hasilnya berada di folder dist.

PUBLIKASI KE GITHUB PAGES
1. Buat repository GitHub bernama sragen-mural-360. Untuk GitHub Pages gratis,
   repository harus bersifat publik; file sumber dan gambar di folder assets
   akan dapat dilihat siapa saja.
2. Upload isi folder ini (folder yang berisi package.json), bukan folder induk
   SRAGEN-MURAL-360-ThreeJS. Folder node_modules dan dist tidak perlu diupload.
3. Pastikan branch utama bernama main, lalu buka Settings > Pages.
4. Pada Build and deployment, pilih GitHub Actions.
5. Setelah file di-push ke branch main, workflow .github/workflows/deploy.yml
   akan membangun dan menerbitkan situs. Alamat situs akan muncul di Settings > Pages.
