# Portofolio — Muhammad Farid Farhan

Website portofolio pribadi yang menampilkan profil, keahlian, riwayat pendidikan, dan arsip karya proyek pengembangan web maupun desain UI/UX.

**Live Demo:** [https://dyrafff.github.io/Portofolio-Farid-Farhan](https://dyrafff.github.io/Portofolio-Farid-Farhan)

---

## Fitur Utama

- **Bilingual (ID / EN):** Dukungan pergantian bahasa secara instan antara Bahasa Indonesia dan Bahasa Inggris (`js/i18n.js`).
- **Dark & Light Mode:** Tema gelap sebagai default (bergaya agensi digital premium), bisa diganti ke terang lewat tombol dan tersimpan di `localStorage`.
- **Responsive & Lightweight:** Dibangun menggunakan HTML5, CSS3 murni (Custom Properties & CSS Grid), dan Vanilla JavaScript tanpa framework berat.
- **Animasi Interaktif:** Efek *scroll-reveal* menggunakan `IntersectionObserver` marquee, angka statistik yang menghitung naik, judul muncul per kata (GSAP + Lenis), dan kartu proyek bergaya agensi.

---

## Arsip Proyek

1. **Kantin-Digital** (`Python`, `Flask`, `MySQL`)
   Sistem web terintegrasi yang menghubungkan Mahasiswa, Penjual (Tenant Lapak), dan Admin Kampus, dilengkapi *Display Antrian Real-Time*.
   - Repository: [github.com/DYRAFFF/kantin-digital](https://github.com/DYRAFFF/kantin-digital)

2. **Perpustakaan-Digital** (`Java`, `Spring Boot`, `MySQL`, `HTML/CSS/JS`)
   Sistem Informasi Manajemen Perpustakaan Digital berbasis full-stack dengan REST API untuk pengelolaan peminjaman buku Admin dan Anggota.
   - Repository: [github.com/DYRAFFF/Perpustakaan-digital](https://github.com/DYRAFFF/Perpustakaan-digital)

3. **GEMASTIK 2026** (`UI/UX`, `Figma`, `Dokumentasi Teknis`)
   Perancangan antarmuka pengguna aplikasi serta penyusunan proposal dan dokumen teknis tim.

4. **Prototype E-Wallet BIZIFA PAY** (`Figma`, `UI/UX Prototype`)
   Prototype aplikasi pembayaran digital mahasiswa dengan fitur pengingat pengeluaran.

---

## Struktur Folder

```text
├── assets/
│   ├── kantin.jpeg
│   ├── perpus.webp
│   └── profile.jpeg
├── css/
│   └── style.css
├── js/
│   ├── i18n.js
│   └── main.js
├── index.html
├── .gitignore
└── README.md