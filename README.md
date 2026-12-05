# NusaLoka — Platform Eksplorasi Budaya & Pemberdayaan UMKM Nusantara

**NusaLoka** adalah aplikasi web interaktif yang memetakan warisan budaya, kuliner otentik, wisata alam, dan sanggar UMKM lokal di enam gugus kepulauan Indonesia (*Sumatra*, *Jawa*, *Bali & Nusa Tenggara*, *Kalimantan*, *Sulawesi*, serta *Papua & Maluku*).

Proyek ini dikembangkan untuk cabang **Web Development** bertema **"Empowering Innovation Through Technology"**, dengan fokus menghubungkan wisatawan secara langsung kepada pengrajin daerah serta membantu perencanaan perjalanan berbasis dampak ekonomi lokal.

---

## Fitur Utama

1. **Beranda Editorial & Sorotan Budaya (`index.html`)**
   - *Cinematic preloader* dengan opsi **Lewati Intro** (tersimpan per sesi via `sessionStorage`).
   - *Scroll choreography* multi-scene di desktop dan tata letak responsif di layar mobile/tablet.
   - Kartu **Tiga Pilar Pelestarian Lokal** yang terhubung langsung ke filter kategori katalog.
2. **Peta Nusantara Interaktif (`peta.html`)**
   - Peta vektor kepulauan Indonesia dengan animasi *smooth viewBox zoom* per gugus wilayah.
   - Filter cepat per wilayah kepulauan, tombol **Reset Zoom**, serta strip daftar spot aktif yang muncul otomatis saat wilayah dipilih.
3. **Katalog Eksplorasi Terkurasi (`eksplorasi.html`)**
   - Pencarian *real-time* berdasarkan nama destinasi, provinsi, kategori, maupun nama UMKM lokal.
   - Filter berdasarkan **Wilayah Kepulauan** & **Kategori**, serta pengurutan (*Rating*, *Biaya Termurah*, *Biaya Tertinggi*, *Durasi Tercepat*) dengan komponen dropdown *frosted glass*.
   - Aksi langsung di modal detail untuk **Buka di Google Maps** dan **Bagikan Spot**.
4. **Usulkan Spot Budaya & Zoomable Mini-Map Picker (`usulkan.html`)**
   - Formulir kontribusi komunitas untuk menambahkan destinasi budaya & UMKM baru beserta pratinjau foto URL/preset.
   - **Mini-Map SVG Pin Picker** yang mendukung **Zoom In/Out, Reset, Auto-Zoom wilayah, dan Drag-to-Pan** untuk menentukan koordinat lokasi secara presisi di peta kepulauan.
   - Tersimpan persisten di browser (`localStorage`) dan langsung muncul di Peta Nusantara serta Eksplorasi.

---

## Teknologi yang Digunakan

- **Struktur & Styling:** HTML5, CSS3 (`css/style.css`), Tailwind CSS (CDN), Google Fonts (*Playfair Display*, *Plus Jakarta Sans*, *JetBrains Mono*)
- **Interaktivitas:** Vanilla JavaScript ES6+ (`app.js`, `peta.js`, `usulkan.js`, `shared.js`, `dropdown.js`, `transitions.js`)
- **Penyimpanan Data Klien:** `data.js` (kurasi awal) + Web Storage API (`localStorage` & `sessionStorage`)
- **Visual Peta:** Vektor SVG interaktif (`viewBox="0 0 1000 368"`)

---

## Struktur Direktori

```text
.
├── index.html          # Beranda editorial, preloader, 3 pilar & sorotan budaya
├── peta.html           # Peta Nusantara interaktif + floating HUD & strip spot
├── eksplorasi.html     # Katalog pencarian, filter kategori/wilayah & sorting
├── usulkan.html        # Formulir kontribusi komunitas + Mini-Map Pin Picker
├── assets/
│   └── id.svg          # Peta SVG Indonesia (digunakan untuk Mini-Map Picker)
├── css/
│   └── style.css       # Design system, frosted glass, animasi modal & drawer
├── js/
│   ├── data.js         # Dataset awal destinasi budaya & UMKM Nusantara
│   ├── shared.js       # Helper bersama, toast, Google Maps link & Share
│   ├── dropdown.js     # Komponen custom frosted-glass dropdown
│   ├── app.js          # Logika preloader, scroll choreography & modal beranda
│   ├── peta.js         # Logika zoom peta SVG, filter, pencarian & modal detail
│   ├── usulkan.js      # Logika form kontribusi, preset/URL foto & zoomable mini-map
│   └── transitions.js  # Transisi halus antar halaman
└── README.md
```

---

## Petunjuk Instalasi & Menjalankan Secara Lokal

Proyek ini bersifat *zero-build* (tidak memerlukan instalasi dependency Node.js atau bundler), sehingga dapat langsung dijalankan dalam beberapa langkah:

### Prasyarat
- Browser modern (Chrome, Edge, Firefox, atau Safari)
- Salah satu dari: **Python 3**, **Node.js**, atau ekstensi **VS Code Live Server** (opsional, untuk menjalankan HTTP server lokal)
- Koneksi internet untuk memuat CDN Tailwind CSS, Google Fonts, dan gambar pratinjau Unsplash

### Langkah Menjalankan

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/duldeldol/apaaja.git
   cd apaaja
   ```

2. **Jalankan melalui HTTP server lokal (direkomendasikan):**
   - Menggunakan **Python 3**:
     ```bash
     python -m http.server 8000
     ```
     Lalu buka `http://localhost:8000` di browser.
   - Atau menggunakan **Node.js (`npx`)**:
     ```bash
     npx serve .
     ```
   - Atau di **VS Code**: klik kanan `index.html` → pilih **Open with Live Server**.

3. **Alternatif tanpa server:**
   Buka langsung file `index.html` di browser (klik dua kali di File Explorer).

### Deployment (Live Demo via GitHub Pages)
1. Buka tab **Settings** → **Pages** pada repositori GitHub.
2. Pada bagian **Source**, pilih **Deploy from a branch**.
3. Pilih branch `main` dengan folder `/ (root)`, lalu klik **Save**.

---

## Atribusi & Lisensi Pihak Ketiga

- **Peta SVG Indonesia (`assets/id.svg` & layer peta pada `peta.html`):**  
  Copyright (c) 2024 Pareto Software, LLC DBA Simplemaps.com — *Free for Commercial Use* ([Simplemaps SVG License](https://simplemaps.com/resources/svg-license)).
- **Tailwind CSS (Play CDN):** Lisensi MIT — [tailwindcss.com](https://tailwindcss.com/)
- **Google Fonts (*Playfair Display*, *Plus Jakarta Sans*, *JetBrains Mono*):** Lisensi SIL Open Font License (OFL) — [fonts.google.com](https://fonts.google.com/)
- **Foto Ilustrasi Destinasi:** [Unsplash](https://unsplash.com/) (Unsplash License)

---

## Informasi Tim
- **Nama Tim:** Lari Ada Bedul
- **Perguruan Tinggi:** STT Terpadu Nurul Fikri
- **Ketua Tim:** Alzafran Nobel Dwi Ari Putra
- **Anggota:** Haydar Ali Ayyubi, Muhamad Iqbal
