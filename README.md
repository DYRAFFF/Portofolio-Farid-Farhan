# Portofolio — Muhammad Farid Farhan

Website portofolio pribadi untuk menampilkan profil, pengalaman, keahlian, pendidikan, dan arsip karya di bidang UI/UX, pengembangan web, serta penulisan teknis.

**Live Demo:** [dyrafff.github.io/Portofolio-Farid-Farhan](https://dyrafff.github.io/Portofolio-Farid-Farhan/)

---

## Fitur Utama

- **Pure Light & Shadow (Dark / Light Mode):** Tema hitam–putih murni (*Shadow Canvas* `#0a0a0a` default & *Light Canvas* `#ffffff`) dengan transisi melingkar via *View Transitions API* dan tersimpan di `localStorage`.
- **Bilingual (ID / EN):** Pergantian Bahasa Indonesia dan Bahasa Inggris secara instan lewat `js/i18n.js`.
- **Hero Magazine-Cover & Floating Glass Pill Navbar:**
  - Masthead serif editorial **`FARID`** (`Cormorant Garamond`) di belakang foto cutout dengan efek *layered parallax* GSAP.
  - Navbar kapsul kaca (*Floating Glass Pill*) di tengah atas dengan animasi *rolling-text* per huruf.
  - Floating logo **`FF.`** 3-zona (Hero → tengah-bawah sebagai *Quick Menu* → Footer).
- **Interactive Stack Matrix (Bi-Directional):** Grid simetris 16 logo teknologi (`8×2` desktop / `4×4` mobile) di dalam bagian **Keahlian** yang terhubung 2 arah dengan 4 kartu proyek ber-thumbnail dan strip pengalaman/sertifikasi — hover atau klik logo untuk menyorot proyek terkait, atau hover proyek untuk menyalakan seluruh logo yang dipakai.
- **Layout & Animasi Scroll:**
  - Arsitektur *Sticky Curtain* (`Hero` → konten utama → `Sticky Footer`) dengan Preloader pembuka (`00%–100%`).
  - Section **Tentang Saya + 4 Statistik** kompak dengan animasi *count-up*.
  - **Selected Work** 2-kolom dengan *pinned scroll switcher*, tab nomor proyek (`01`–`04`), dan blok peran terstruktur sesuai CV.
  - **Keahlian** berbentuk accordion interaktif dengan kartu preview melayang mengikuti kursor (termasuk dual preview untuk kategori *Web & Pemrograman*).
  - *Custom cursor* adaptif di desktop, form kontak Formspree, serta tombol salin email satu klik.
- **Responsif & Aksesibel:** Tampilan adaptif desktop dan mobile (dengan drawer menu layar penuh), serta menghormati `prefers-reduced-motion`.

---

## Arsip Proyek (Sinkron dengan CV)

1. **BIZIFA PAY — Prototype Aplikasi E-Wallet** (`Figma`, `Cavalry`, `UI/UX Prototype`)  
   - **Peran:** UI/UX Designer (End-to-End Prototype) · 2026  
   - Bertanggung jawab penuh menyusun prototipe aplikasi dompet digital BizifaPay dari konsep awal hingga selesai menggunakan Figma.  
   - Prototype: [Lihat di Figma](https://www.figma.com/design/DPNei6piLXqFMuFYCPTEyG/PROTOTYPE-BIZIFA-PAY?node-id=0-1&t=PFNAnoQ6D8q0WIt0-1)

2. **AksaraNetra — GEMASTIK XIX 2026 (Divisi VIII PPL)** (`Microsoft Word`, `Proposal`, `Technical Docs`)  
   - **Peran:** Technical Writer · Tim Cyber Gemash · 2026 (Babak Penyisihan)  
   - Menyusun proposal, dokumen teknis, dan surat pernyataan tim pada ajang GEMASTIK XIX 2026 Divisi VIII Pengembangan Perangkat Lunak.  
   - Video Demo: [youtu.be/Dip3k0HAL2o](https://youtu.be/Dip3k0HAL2o) · Dokumen: [Google Drive](https://drive.google.com/drive/folders/1xB2MqoK4xSh21jTNI0mTvUzT-M1yi7xu?usp=sharing)

3. **Website Kantin-Digital** (`Python`, `Flask`, `MySQL`, `HTML/CSS`, `JavaScript`)  
   - **Peran:** Project Lead & Full-Stack Developer · 2026  
   - Memimpin pengembangan full-stack aplikasi web Kantin-Digital yang mengintegrasikan mahasiswa, tenant, dan admin kampus lengkap dengan *display* antrean *real-time*.  
   - Repository: [github.com/DYRAFFF/kantin-digital](https://github.com/DYRAFFF/kantin-digital)

4. **Website Perpustakaan-Digital** (`Java`, `Spring Boot`, `MySQL`, `HTML/CSS`, `JavaScript`)  
   - **Peran:** Project Lead, Full-Stack Developer & Penulis Laporan · 2026  
   - Pengembangan full-stack dan penyusunan laporan proyek Sistem Manajemen Perpustakaan Digital dengan REST API backend serta antarmuka Admin dan Anggota.  
   - Repository: [github.com/DYRAFFF/Perpustakaan-digital](https://github.com/DYRAFFF/Perpustakaan-digital)

---

## Teknologi yang Digunakan

- **Core:** HTML5, CSS3 (Custom Properties, Grid, Flexbox, View Transitions), Vanilla JavaScript
- **Animasi & Smooth Scroll:** [GSAP 3.12 + ScrollTrigger](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/)
- **Tipografi & Ikon:** Google Fonts (`Bebas Neue`, `Cormorant Garamond`, `Inter`, `JetBrains Mono`), Material Symbols, [Devicon](https://devicon.dev/)
- **Layanan:** [Formspree](https://formspree.io/) untuk formulir kontak, GitHub Pages untuk hosting

---

## Struktur Folder

```text
├── assets/
│   ├── BIZIFA PAY.jpeg
│   ├── CV-Muhammad-Farid-Farhan-2026.pdf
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
