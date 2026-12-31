# Portofolio — Muhammad Farid Farhan

Website portofolio pribadi untuk menampilkan profil, keahlian, riwayat pendidikan, dan arsip karya di bidang UI/UX, pengembangan web, serta penulisan teknis.

**Live Demo:** [dyrafff.github.io/Portofolio-Farid-Farhan](https://dyrafff.github.io/Portofolio-Farid-Farhan/)

---

## Fitur Utama

- **Charcoal Noir & Electric Vermilion (Dark / Light Mode):** Tema gelap (`#0c0b0a` / `#ff4d2e`) sebagai default dan tema terang (`#f6f3ee` / `#e03a1e`) dengan transisi melingkar via *View Transitions API*, tersimpan di `localStorage`.
- **Bilingual (ID / EN):** Pergantian Bahasa Indonesia dan Bahasa Inggris secara instan lewat `js/i18n.js`.
- **Layout & Animasi Scroll:**
  - Arsitektur *Sticky Curtain* (`Hero` → konten utama → `Sticky Footer`).
  - Preloader pembuka (`00%–100%`) dengan animasi *wipe*.
  - Floating logo **`FF.`** 3-zona (Hero → tengah-bawah sebagai *Quick Menu* → Footer).
  - Teks perkenalan *word-by-word scroll scrub* dan angka statistik *count-up*.
  - Marquee 2 baris berisi logo teknologi & tools yang menyala saat di-hover.
  - **Selected Work** 2-kolom dengan *pinned scroll switcher* dan tab nomor proyek (`01`–`04`).
  - **Keahlian** berbentuk accordion interaktif dengan kartu preview melayang mengikuti kursor (termasuk tampilan dual preview untuk kategori *Web & Pemrograman*).
  - *Rolling-text* per huruf pada tautan utama dan *custom cursor* adaptif di desktop.
- **Kontak Praktis:** Form kirim pesan langsung lewat Formspree, tautan sosial media, serta tombol salin email satu klik.
- **Responsif & Aksesibel:** Tampilan rapi di desktop maupun mobile (dengan drawer menu layar penuh), serta menghormati pengaturan `prefers-reduced-motion`.

---

## Arsip Proyek

1. **Kantin-Digital** (`Python`, `Flask`, `MySQL`)  
   Aplikasi web terintegrasi untuk Mahasiswa, Penjual (Tenant Lapak), dan Admin Kampus, dilengkapi *Display Antrian Real-Time*.  
   - Repository: [github.com/DYRAFFF/kantin-digital](https://github.com/DYRAFFF/kantin-digital)

2. **Perpustakaan-Digital** (`Java`, `Spring Boot`, `MySQL`, `JavaScript`)  
   Sistem Informasi Manajemen Perpustakaan Digital full-stack menggunakan REST API backend, basis data relasional, serta antarmuka Admin dan Anggota.  
   - Repository: [github.com/DYRAFFF/Perpustakaan-digital](https://github.com/DYRAFFF/Perpustakaan-digital)

3. **BIZIFA PAY** (`Figma`, `UI/UX Prototype`)  
   Prototype aplikasi e-wallet mahasiswa di Figma dengan fitur pengingat pengeluaran agar keuangan lebih terkontrol.  
   - Prototype: [Lihat di Figma](https://www.figma.com/design/DPNei6piLXqFMuFYCPTEyG/PROTOTYPE-BIZIFA-PAY?node-id=0-1&t=YvZIbf6Lkl0XyCJx-1)

4. **AksaraNetra — GEMASTIK XIX 2026 (Divisi VIII PPL)** (`UI/UX`, `Accessibility`, `Proposal`)  
   Aplikasi web audit dan perbaikan aksesibilitas otomatis untuk membantu pengguna tunanetra mengakses halaman publik dengan *screen reader* dan keyboard (Tim Cyber Gemash — Babak Penyisihan).  
   - Video Demo: [youtu.be/Dip3k0HAL2o](https://youtu.be/Dip3k0HAL2o)

---

## Teknologi yang Digunakan

- **Core:** HTML5, CSS3 (Custom Properties, Grid, Flexbox, View Transitions), Vanilla JavaScript
- **Animasi & Smooth Scroll:** [GSAP 3.12 + ScrollTrigger](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/)
- **Tipografi & Ikon:** Google Fonts (`Bebas Neue`, `Inter`, `JetBrains Mono`), Material Symbols, [Devicon](https://devicon.dev/)
- **Layanan:** [Formspree](https://formspree.io/) untuk formulir kontak, GitHub Pages untuk hosting

---

## Struktur Folder

```text
├── assets/
│   ├── BIZIFA PAY.jpeg
│   ├── CV Muhammad Farid Farhan.pdf
│   ├── gemastik.jpeg
│   ├── kantin.jpeg
│   ├── og-banner.jpeg
│   ├── perpus.webp
│   └── profile.jpeg
├── css/
│   └── style.css
├── js/
│   ├── i18n.js
│   └── main.js
├── index.html
└── README.md
```

---

## Menjalankan Secara Lokal

Proyek ini murni statis (tanpa *build step* atau instalasi paket):

1. Clone atau unduh repository ini.
2. Buka langsung file `index.html` di browser, atau jalankan lewat ekstensi **Live Server** di VS Code.

---

## Kontak & Tautan

- **Email:** [farid.farhan2019@gmail.com](mailto:farid.farhan2019@gmail.com)
- **LinkedIn:** [linkedin.com/in/farid-farhan-631143391](https://www.linkedin.com/in/farid-farhan-631143391/)
- **GitHub:** [github.com/DYRAFFF](https://github.com/DYRAFFF)
- **Medium:** [medium.com/@farid.farhan](https://medium.com/@farid.farhan)
- **Google Cloud Skill Badge:** [Google Cloud Essentials](https://www.skills.google/public_profiles/df3ec54c-3d77-4dcd-8615-53912c9af21b/badges/29270233)
