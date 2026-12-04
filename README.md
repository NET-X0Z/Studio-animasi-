# Studio Animasi

Editor animasi 2D berbasis web yang dirancang untuk Android dan desktop.

## Fitur versi 0.3
- Format kanvas 16:9, 9:16, dan 1:1.
- Beberapa scene dalam satu proyek.
- Pustaka karakter sederhana: manusia kartun, robot, kucing, dan anjing.
- Banyak karakter dalam satu scene; pilih karakter dari daftar dan geser pada kanvas.
- Timeline frame dasar, duplikasi, hapus, dan playback.
- Latar warm studio, langit, malam, dan putih.
- Mode kode JavaScript untuk menghasilkan frame gerakan.
- Simpan lokal, ekspor/impor proyek melalui JSON.
- Ekspor video WebM menggunakan MediaRecorder browser.
- PWA dengan cache offline dasar.

## Menjalankan
Aktifkan GitHub Pages melalui Settings → Pages → Deploy from a branch → main → /(root).

URL: https://net-x0z.github.io/Studio-animasi-/

## Catatan teknis
- Proyek disimpan di localStorage browser perangkat ini. Unduh JSON sebagai cadangan.
- Ekspor video saat ini menghasilkan WebM, bukan MP4. Kompatibilitas MediaRecorder bergantung pada browser.
- Karakter saat ini adalah aset vektor sederhana yang dibuat dengan Canvas; belum mendukung rigging tulang, impor SVG/PNG, dialog, atau audio.
- Mode kode menjalankan JavaScript lokal melalui Function constructor. Jalankan hanya skrip yang kamu pahami dan percayai.
- Ini fondasi editor yang dapat dikembangkan, bukan pengganti penuh software animasi profesional.
