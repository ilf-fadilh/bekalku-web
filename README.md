# BekalKu: prototype web interaktif

Uang saku digital, belajarnya bareng. Prototype ini dibuat Kelompok 6 (IT-07-01, Telkom University Surabaya) untuk mata kuliah Pengalaman Pengguna.

BekalKu adalah lapisan kontrol di atas dompet digital orang tua. Aplikasi tidak menyimpan uang, hanya mengatur "jatah".

## Coba
- Laptop: dua HP berdampingan (HP Rino dan HP Ibu) yang saling terhubung. Ketuk SOS di HP Rino, notifikasi langsung muncul di HP Ibu.
- Ponsel: satu HP dengan tombol pindah peran di atas (Rino atau Ibu).
- Tombol **Skenario** berisi urutan demo, **Prinsip** berisi 3 prinsip desain, **Reset** mengembalikan data awal.

## 3 prinsip desain yang diwujudkan
| Prinsip | Wujud di prototype |
|---|---|
| P1 Senyap | Ibu hanya dikabari saat jatah menyentuh batas (80%). Penghitung "jajan N kali, dikabari M kali". |
| P2 Susut | Koin di toples menyusut dengan suara setiap Rino membayar. |
| P3 Satu ketukan | Tombol SOS besar, hitung mundur 15 detik, notifikasi real-time ke Ibu, cadangan dana darurat. |

## Menjalankan
Tanpa instalasi: buka `index.html` di browser. Atau lewat GitHub Pages (lihat panduan). Data tersimpan di browser dan bisa direset.

## Catatan jujur
Ini prototype front-end. Perhitungan saldo dan komunikasi dua HP disimulasikan di satu halaman, tanpa server dan tanpa integrasi dompet digital sungguhan.
