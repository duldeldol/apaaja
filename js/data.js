// Data destinasi budaya, kuliner, wisata alam, dan UMKM lokal Nusantara
// Dilengkapi koordinat (x, y) pada peta SVG viewBox 1000x380
window.INITIAL_DESTINATIONS = [
  {
    id: "jawa-batik-laweyan",
    name: "Kampung Batik Laweyan",
    region: "Jawa",
    province: "Surakarta, Jawa Tengah",
    category: "Warisan Budaya",
    estimatedCost: 75000,
    durationHours: 3,
    rating: 4.9,
    umkm: "Sanggar Batik Tulis Mbok Mase",
    coords: { x: 344, y: 282 },
    image: "https://images.unsplash.com/photo-1559628233-100c798642d4?auto=format&fit=crop&w=900&q=80",
    tagline: "Lorong saudagar batik tertua di Nusantara sejak abad ke-16.",
    story:
      "Kampung Batik Laweyan bukan sekadar pusat belanja kain, melainkan museum hidup arsitektur Jawa-Eropa dan tradisi membatik tulis. Pengunjung dapat belajar mencanting langsung bersama pengrajin generasi keempat dan mendengar kisah filosofi di balik motif Parang serta Sidomukti.",
    highlights: ["Workshop Batik Tulis", "Arsitektur Indis-Jawa", "Wedangan Tradisional"]
  },
  {
    id: "jawa-bromo-tengger",
    name: "Desa Adat Ngadisari & Bromo",
    region: "Jawa",
    province: "Probolinggo, Jawa Timur",
    category: "Wisata Alam",
    estimatedCost: 250000,
    durationHours: 6,
    rating: 4.9,
    umkm: "Kopi Tengger & Tenun Ikat Bromo",
    coords: { x: 392, y: 286 },
    image: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=900&q=80",
    tagline: "Harmoni spiritual Suku Tengger di bawah megahnya kaldera Bromo.",
    story:
      "Selain panorama matahari terbit yang mendunia, kawasan Ngadisari menyimpan tradisi Yadnya Kasada dan penghormatan Suku Tengger terhadap alam gunung berapi. Wisatawan diajak mencicipi kopi arabika lereng Bromo hasil panen petani lokal.",
    highlights: ["Kaldera Tengger", "Tradisi Yadnya Kasada", "Kopi Lereng Gunung"]
  },
  {
    id: "bali-penglipuran",
    name: "Desa Adat Penglipuran",
    region: "Bali & Nusa Tenggara",
    province: "Bangli, Bali",
    category: "Warisan Budaya",
    estimatedCost: 50000,
    durationHours: 3,
    rating: 4.8,
    umkm: "Anyaman Bambu & Loloh Cemcem",
    coords: { x: 446, y: 299 },
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
    tagline: "Desa adat berkonsep Tri Hita Karana dengan hutan bambu lestari.",
    story:
      "Penglipuran mempertahankan pola permukiman tradisional Bali yang selaras antara manusia, alam, dan Sang Pencipta. Di sepanjang jalan batu tanpa kendaraan bermotor, warga menjajakan minuman herbal Loloh Cemcem dan kerajinan bambu.",
    highlights: ["Gerbang Angkul-Angkul", "Hutan Bambu Adat", "Minuman Herbal Loloh"]
  },
  {
    id: "bali-tenun-sade",
    name: "Dusun Sasak Sade",
    region: "Bali & Nusa Tenggara",
    province: "Lombok Tengah, NTB",
    category: "UMKM & Pengrajin",
    estimatedCost: 60000,
    durationHours: 2,
    rating: 4.7,
    umkm: "Kelompok Penenun Putri Sasak",
    coords: { x: 472, y: 304 },
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80",
    tagline: "Rumah adat beratap ilalang dan ketekunan perempuan penenun Sasak.",
    story:
      "Setiap perempuan Suku Sasak di Dusun Sade mewarisi keahlian menenun kain songket dengan pewarna alami dari kulit kayu dan daun. Membeli langsung dari pengrajin membantu menjaga regenerasi penenun muda di Lombok Tengah.",
    highlights: ["Tenun Songket Alami", "Rumah Bale Tani", "Tari Peresean"]
  },
  {
    id: "sumatra-minang-gadang",
    name: "Nagari Pariangan",
    region: "Sumatra",
    province: "Tanah Datar, Sumatra Barat",
    category: "Kuliner Otentik",
    estimatedCost: 85000,
    durationHours: 3,
    rating: 4.8,
    umkm: "Dapur Randang & Kopi Kawa Daun",
    coords: { x: 162, y: 152 },
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
    tagline: "Nagari tertua Minangkabau dengan aroma rendang tungku & kawa daun.",
    story:
      "Terletak di lereng Gunung Marapi, Nagari Pariangan menyuguhkan rumah gadang berukir khas dan tradisi minum Kawa Daun—seduhan daun kopi sangrai dalam tempurung kelapa yang menemani santap rendang autentik.",
    highlights: ["Kopi Kawa Daun", "Masjid Tua Ishlah", "Rendang Tungku Kayu"]
  },
  {
    id: "sumatra-pempek-palembang",
    name: "Kampung Pempek 26 Ilir",
    region: "Sumatra",
    province: "Palembang, Sumatra Selatan",
    category: "Kuliner Otentik",
    estimatedCost: 55000,
    durationHours: 2,
    rating: 4.9,
    umkm: "Sentra Pengrajin Pempek Sungai Musi",
    coords: { x: 210, y: 202 },
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
    tagline: "Lorong kuliner khas Palembang dengan cita rasa ikan tenggiri & cuko gula aren.",
    story:
      "Berlokasi tak jauh dari tepian Sungai Musi, Kampung Pempek 26 Ilir menjadi pusat puluhan keluarga perajin pempek turun-temurun. Pengunjung dapat mencicipi ragam pempek lenggang, kapal selam, hingga tekwan hangat sambil menyaksikan langsung proses pembuatan cuko autentik berbasis gula batok Lubuklinggau.",
    highlights: ["Pempek Ikan Tenggiri", "Cuko Gula Batok", "Sentra Kuliner Musi"]
  },
  {
    id: "kalimantan-lok-baintan",
    name: "Pasar Terapung Lok Baintan",
    region: "Kalimantan",
    province: "Banjar, Kalimantan Selatan",
    category: "UMKM & Pengrajin",
    estimatedCost: 90000,
    durationHours: 3,
    rating: 4.8,
    umkm: "Paguyuban Acil Jukung Martapura",
    coords: { x: 445, y: 196 },
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
    tagline: "Denyut ekonomi sungai Banjar di atas perahu jukung sejak abad ke-16.",
    story:
      "Di atas perahu kayu jukung saat fajar, para Acil (ibu-ibu pedagang) mengenakan tanggui—topi anyaman lebar—dan bertransaksi hasil kebun serta kue tradisional Banjar secara hangat, bahkan masih mempertahankan sistem barter.",
    highlights: ["Susur Sungai Fajar", "Kue Wadai Banjar", "Budaya Jukung"]
  },
  {
    id: "sulawesi-toraja-kete",
    name: "Desa Adat Kete Kesu",
    region: "Sulawesi",
    province: "Toraja Utara, Sulawesi Selatan",
    category: "Warisan Budaya",
    estimatedCost: 100000,
    durationHours: 4,
    rating: 4.9,
    umkm: "Ukiran Kayu Pa'ssura & Kopi Toraja",
    coords: { x: 540, y: 186 },
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    tagline: "Deretan Tongkonan berusia ratusan tahun di jantung Tanah Toraja.",
    story:
      "Kete Kesu merupakan kawasan cagar budaya yang menjaga kelestarian rumah adat Tongkonan, lumbung padi alang, serta situs pemakaman tebing batu. Pengunjung juga dapat mendukung pengrajin ukiran kayu Toraja dan petani kopi lokal.",
    highlights: ["Rumah Adat Tongkonan", "Ukiran Pa'ssura", "Kopi Arabika Toraja"]
  },
  {
    id: "papua-raja-ampat-arborek",
    name: "Desa Wisata Arborek",
    region: "Papua & Maluku",
    province: "Raja Ampat, Papua Barat Daya",
    category: "Wisata Alam",
    estimatedCost: 180000,
    durationHours: 5,
    rating: 5.0,
    umkm: "Mama-Mama Pengrajin Anyaman Pandan",
    coords: { x: 752, y: 148 },
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80",
    tagline: "Ekowisata bahari berbasis masyarakat adat dengan terumbu karang lestari.",
    story:
      "Arborek membuktikan bagaimana pariwisata berkelanjutan memberdayakan warga lokal. Selain menyelam di dermaga yang jernih, wisatawan disambut tarian tradisional dan dapat membeli noken serta topi anyaman daun pandan karya mama-mama Papua.",
    highlights: ["Snorkeling Dermaga", "Anyaman Noken & Pandan", "Ekowisata Bahari"]
  }
];
