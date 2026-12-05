const INITIAL_DESTINATIONS = window.INITIAL_DESTINATIONS || [];

const REGIONS = [
  "Semua",
  "Sumatra",
  "Jawa",
  "Bali & Nusa Tenggara",
  "Kalimantan",
  "Sulawesi",
  "Papua & Maluku",
];

const CATEGORIES = [
  "Semua",
  "Warisan Budaya",
  "Kuliner Otentik",
  "Wisata Alam",
  "UMKM & Pengrajin",
];

const REGION_DEFAULT_COORDS = {
  Sumatra: { x: 176, y: 145 },
  Jawa: { x: 338, y: 280 },
  "Bali & Nusa Tenggara": { x: 487, y: 306 },
  Kalimantan: { x: 414, y: 154 },
  Sulawesi: { x: 558, y: 175 },
  "Papua & Maluku": { x: 860, y: 195 },
};

const DEFAULT_VIEWBOX = { x: 48, y: 16, w: 916, h: 322 };

const REGION_ZOOM_VIEWBOX = {
  Sumatra: { x: 35, y: 15, w: 340, h: 240 },
  Jawa: { x: 225, y: 218, w: 245, h: 112 },
  "Bali & Nusa Tenggara": { x: 410, y: 252, w: 235, h: 105 },
  Kalimantan: { x: 290, y: 38, w: 265, h: 195 },
  Sulawesi: { x: 470, y: 72, w: 245, h: 175 },
  "Papua & Maluku": { x: 635, y: 68, w: 365, h: 240 },
};

let currentViewBox = { ...DEFAULT_VIEWBOX };
let zoomAnimFrame = null;
let modalOpenTimer = null;
let modalCloseTimer = null;

function animateViewBox(target, duration = 780) {
  const svg = document.getElementById("nusantara-svg");
  if (!svg) return;

  if (zoomAnimFrame) cancelAnimationFrame(zoomAnimFrame);

  const start = { ...currentViewBox };
  const startTime = performance.now();

  const easeInOutQuart = (t) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutQuart(progress);

    currentViewBox = {
      x: start.x + (target.x - start.x) * eased,
      y: start.y + (target.y - start.y) * eased,
      w: start.w + (target.w - start.w) * eased,
      h: start.h + (target.h - start.h) * eased,
    };

    svg.setAttribute(
      "viewBox",
      `${currentViewBox.x.toFixed(2)} ${currentViewBox.y.toFixed(2)} ${currentViewBox.w.toFixed(2)} ${currentViewBox.h.toFixed(2)}`
    );

    if (progress < 1) {
      zoomAnimFrame = requestAnimationFrame(step);
    } else {
      zoomAnimFrame = null;
    }
  }

  zoomAnimFrame = requestAnimationFrame(step);
}

function zoomToRegion(region) {
  const target =
    region && region !== "Semua" && REGION_ZOOM_VIEWBOX[region]
      ? REGION_ZOOM_VIEWBOX[region]
      : DEFAULT_VIEWBOX;
  animateViewBox(target);
}

let destinations = [];
let selectedRegion = "Semua";
let selectedCategory = "Semua";
let searchQuery = "";
let sortBy = "featured";

function formatRupiah(amount) {
  return window.NusaLoka ? window.NusaLoka.formatRupiah(amount) : String(amount);
}

function loadDestinations() {
  destinations = window.NusaLoka ? window.NusaLoka.getAllSpots() : [...INITIAL_DESTINATIONS];
}

function getFiltered() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = destinations.filter((d) => {
    const matchRegion = selectedRegion === "Semua" || d.region === selectedRegion;
    const matchCategory = selectedCategory === "Semua" || d.category === selectedCategory;
    const matchSearch =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.province.toLowerCase().includes(q) ||
      d.umkm.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      (d.tagline || "").toLowerCase().includes(q);
    return matchRegion && matchCategory && matchSearch;
  });

  if (sortBy === "cost-asc") {
    return [...filtered].sort((a, b) => (a.estimatedCost || 0) - (b.estimatedCost || 0));
  }
  if (sortBy === "cost-desc") {
    return [...filtered].sort((a, b) => (b.estimatedCost || 0) - (a.estimatedCost || 0));
  }
  if (sortBy === "duration-asc") {
    return [...filtered].sort((a, b) => (a.durationHours || 3) - (b.durationHours || 3));
  }
  return [...filtered].sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
}

function renderPins() {
  const pinsLayer = document.getElementById("map-pins-layer");
  const tooltip = document.getElementById("map-tooltip");
  if (!pinsLayer) return;

  pinsLayer.innerHTML = destinations
    .map((spot) => {
      const coords = spot.coords || REGION_DEFAULT_COORDS[spot.region] || { x: 500, y: 200 };
      const isMatch = selectedRegion === "Semua" || spot.region === selectedRegion;
      return `
        <g class="map-pin-group ${isMatch ? "opacity-100" : "opacity-25"}" data-pin-id="${spot.id}">
          <circle cx="${coords.x}" cy="${coords.y}" r="14" fill="url(#pin-beacon-glow)" pointer-events="none" />
          <circle cx="${coords.x}" cy="${coords.y}" r="6.5" fill="#d4a345" class="map-pin-pulse" />
          <circle cx="${coords.x}" cy="${coords.y}" r="4.2" fill="#f2c464" stroke="#111613" stroke-width="1.5" class="map-pin-core" />
        </g>
      `;
    })
    .join("");

  pinsLayer.querySelectorAll(".map-pin-group").forEach((pinEl) => {
    const spot = destinations.find((d) => d.id === pinEl.dataset.pinId);
    if (!spot) return;

    pinEl.addEventListener("mouseenter", (e) => {
      if (!tooltip) return;
      tooltip.innerHTML = `
        <span class="font-bold block text-alabaster">${spot.name}</span>
        <span class="font-mono text-[10px] text-lontar">${spot.province}</span>
      `;
      tooltip.classList.remove("hidden");
      const rect = pinEl.closest(".relative").getBoundingClientRect();
      tooltip.style.left = `${Math.min(e.clientX - rect.left + 12, rect.width - 190)}px`;
      tooltip.style.top = `${Math.max(e.clientY - rect.top - 52, 8)}px`;
    });

    pinEl.addEventListener("mouseleave", () => tooltip?.classList.add("hidden"));
    pinEl.addEventListener("click", (e) => {
      e.stopPropagation();
      tooltip?.classList.add("hidden");
      if (modalOpenTimer) clearTimeout(modalOpenTimer);

      selectedRegion = spot.region;
      renderControlsAndViews();
      zoomToRegion(spot.region);

      modalOpenTimer = setTimeout(() => {
        openDetailModal(spot.id);
      }, 520);
    });
  });
}

function renderRegionControls() {
  const pillContainer = document.getElementById("region-pills");
  if (pillContainer) {
    pillContainer.innerHTML = REGIONS.map((region) => {
      const isActive = selectedRegion === region;
      return `
        <button
          type="button"
          data-region="${region}"
          class="region-pill shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all ${
            isActive
              ? "bg-sienna text-white shadow-md"
              : "bg-[#111613]/75 backdrop-blur-md border border-white/10 text-alabaster/75 hover:bg-white/[0.14] hover:text-white"
          }"
        >
          ${region}
        </button>
      `;
    }).join("");

    pillContainer.querySelectorAll(".region-pill").forEach((btn) => {
      btn.addEventListener("click", () => setRegion(btn.dataset.region));
    });
  }

  document.querySelectorAll("[data-map-region]").forEach((el) => {
    el.classList.toggle("map-island-active", selectedRegion === el.dataset.mapRegion);
  });

  const resetBtn = document.getElementById("btn-reset-map");
  if (resetBtn) {
    resetBtn.classList.toggle("hidden", selectedRegion === "Semua");
  }
}

function renderCategoryControls() {
  const catContainer = document.getElementById("category-pills");
  if (!catContainer) return;

  catContainer.innerHTML = CATEGORIES.map((cat) => {
    const isActive = selectedCategory === cat;
    return `
      <button
        type="button"
        data-category="${cat}"
        class="category-pill px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all ${
          isActive
            ? "bg-lontar text-obsidian shadow-md"
            : "bg-white/[0.06] text-alabaster/75 hover:bg-white/[0.14] hover:text-white"
        }"
      >
        ${cat}
      </button>
    `;
  }).join("");

  catContainer.querySelectorAll(".category-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextCat = btn.dataset.category;
      selectedCategory = selectedCategory === nextCat && nextCat !== "Semua" ? "Semua" : nextCat;
      renderControlsAndViews();
    });
  });
}

function renderMapSpotStrip() {
  const wrap = document.getElementById("map-spot-strip-wrap");
  const strip = document.getElementById("map-spot-strip");
  if (!wrap || !strip) return;

  if (selectedRegion === "Semua") {
    wrap.classList.add("hidden");
    strip.innerHTML = "";
    return;
  }

  const list = getFiltered();
  wrap.classList.remove("hidden");
  const fallbackImg = window.NusaLoka?.FALLBACK_IMAGE || "";

  strip.innerHTML = list
    .map(
      (spot) => `
      <button
        type="button"
        data-strip-spot="${spot.id}"
        class="shrink-0 flex items-center gap-3 px-3 py-2 rounded-2xl bg-[#111613]/88 hover:bg-[#1a211d] backdrop-blur-xl border border-white/10 hover:border-lontar/50 text-left transition-all max-w-[260px]"
      >
        <img
          src="${spot.image}"
          alt="${spot.name}"
          onerror="this.src='${fallbackImg}'"
          class="w-11 h-11 rounded-xl object-cover shrink-0 bg-obsidian"
        />
        <div class="min-w-0">
          <span class="font-mono text-[9px] uppercase tracking-wider text-lontar block truncate">${spot.province}</span>
          <span class="text-xs font-medium text-alabaster block truncate">${spot.name}</span>
          <span class="font-mono text-[10px] text-alabaster/60 block truncate">${spot.category}</span>
        </div>
      </button>
    `
    )
    .join("");

  strip.querySelectorAll("[data-strip-spot]").forEach((btn) => {
    btn.addEventListener("click", () => openDetailModal(btn.dataset.stripSpot));
  });
}

function renderControlsAndViews() {
  renderRegionControls();
  renderCategoryControls();
  renderPins();
  renderMapSpotStrip();
  renderGrid();
}

function setRegion(region) {
  selectedRegion = selectedRegion === region && region !== "Semua" ? "Semua" : region;
  renderControlsAndViews();
  zoomToRegion(selectedRegion);
}

function closeDetailModalAndResetZoom() {
  if (modalOpenTimer) {
    clearTimeout(modalOpenTimer);
    modalOpenTimer = null;
  }
  const modal = document.getElementById("detail-modal");
  if (modal) {
    modal.classList.remove("is-open");
    if (modalCloseTimer) clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(() => {
      modal.classList.add("hidden");
      modalCloseTimer = null;
    }, 360);
  }

  if (document.getElementById("nusantara-svg")) {
    selectedRegion = "Semua";
    renderControlsAndViews();
    zoomToRegion("Semua");
  }
}

function renderGrid() {
  const grid = document.getElementById("peta-spots-grid");
  const emptyEl = document.getElementById("peta-empty-state");
  const list = getFiltered();

  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML = "";
    emptyEl?.classList.remove("hidden");
    return;
  }
  emptyEl?.classList.add("hidden");

  const fallbackImg = window.NusaLoka?.FALLBACK_IMAGE || "";

  grid.innerHTML = list
    .map(
      (item) => `
      <article class="card-3d-tilt glass-card-premium rounded-3xl overflow-hidden flex flex-col">
        <div class="relative h-52 overflow-hidden bg-obsidian cursor-pointer" data-detail-trigger="${item.id}">
          <img
            src="${item.image}"
            alt="${item.name}"
            loading="lazy"
            onerror="this.src='${fallbackImg}'"
            class="card-img w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#131714] via-[#131714]/20 to-transparent"></div>
          <span class="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-[#111613]/75 backdrop-blur-md font-mono text-[10px] text-alabaster/90">
            ★ ${item.rating || "4.8"}
          </span>
          <span class="absolute bottom-3 left-5 font-mono text-[11px] text-alabaster/80">
            ${item.province}
          </span>
        </div>

        <div class="p-6 pt-3 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="font-mono text-[10px] uppercase tracking-widest text-sienna font-semibold truncate">${item.category}</span>
                ${
                  item.isCustom
                    ? '<span class="px-2 py-0.5 rounded-full bg-sienna/20 text-lontar font-mono text-[9px] uppercase tracking-wider shrink-0">Komunitas</span>'
                    : ""
                }
              </div>
              <span class="font-mono text-[10px] text-alabaster/55 shrink-0">${item.durationHours || 3} Jam</span>
            </div>
            <h3 class="text-xl font-medium text-alabaster mt-1">${item.name}</h3>
            <p class="text-xs sm:text-sm text-alabaster/70 mt-2 line-clamp-2 leading-relaxed">${item.tagline}</p>
            <p class="text-[11px] font-mono text-alabaster/60 mt-2 truncate">UMKM: ${item.umkm}</p>
          </div>

          <div class="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <span class="font-mono text-xs text-lontar font-bold">${formatRupiah(item.estimatedCost)}</span>
            <div class="flex items-center gap-1.5">
              ${
                item.isCustom
                  ? `<button type="button" data-delete-custom="${item.id}" title="Hapus spot komunitas" class="px-3 py-2 rounded-full bg-white/[0.06] hover:bg-red-600/80 text-alabaster/75 hover:text-white text-[11px] font-semibold transition-colors">Hapus</button>`
                  : ""
              }
              <button
                type="button"
                data-detail-trigger="${item.id}"
                class="px-4 py-2 rounded-full bg-white/[0.08] hover:bg-sienna text-alabaster hover:text-white text-xs font-semibold transition-colors"
              >
                Baca Cerita →
              </button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-detail-trigger]").forEach((el) => {
    el.addEventListener("click", () => openDetailModal(el.dataset.detailTrigger));
  });

  grid.querySelectorAll("[data-delete-custom]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      window.NusaLoka?.removeCustomSpot(btn.dataset.deleteCustom);
    });
  });

  // 3D Tilt on Hover
  grid.querySelectorAll(".card-3d-tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 1024) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function openDetailModal(spotId) {
  const spot = destinations.find((d) => d.id === spotId);
  const modal = document.getElementById("detail-modal");
  const content = document.getElementById("detail-modal-content");
  if (!spot || !modal || !content) return;

  const fallbackImg = window.NusaLoka?.FALLBACK_IMAGE || "";
  const mapsUrl = window.NusaLoka ? window.NusaLoka.getGoogleMapsUrl(spot) : "#";
  const highlights = (spot.highlights || [])
    .map((h) => `<span class="px-3.5 py-1.5 rounded-full bg-white/[0.07] font-mono text-[11px] uppercase tracking-wider text-alabaster/85">${h}</span>`)
    .join("");

  content.innerHTML = `
    <div class="relative h-64 sm:h-72 overflow-hidden bg-obsidian">
      <img src="${spot.image}" alt="${spot.name}" onerror="this.src='${fallbackImg}'" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#141815] via-[#141815]/25 to-transparent"></div>
      <span class="absolute bottom-4 left-6 sm:left-8 px-3 py-1 rounded-full bg-[#111613]/70 backdrop-blur-md font-mono text-[10px] uppercase tracking-widest text-lontar">
        ${spot.province}
      </span>
    </div>
    <div class="p-6 sm:p-8 pt-4 space-y-5 text-alabaster">
      <div>
        <span class="font-mono text-[11px] uppercase tracking-widest text-sienna font-semibold">${spot.category} • ★ ${spot.rating || "4.8"}</span>
        <h3 class="text-2xl sm:text-4xl font-medium tracking-[-0.02em] text-alabaster leading-tight mt-1">${spot.name}</h3>
      </div>

      <p class="text-sm sm:text-base text-alabaster/80 leading-relaxed">${spot.story}</p>

      <div class="flex flex-wrap gap-2 pt-1">${highlights}</div>

      <div class="grid sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-white/[0.04] text-xs">
        <div>
          <span class="font-mono text-[10px] uppercase text-alabaster/50 block">UMKM LOKAL</span>
          <span class="font-semibold text-alabaster mt-1 block">${spot.umkm}</span>
        </div>
        <div>
          <span class="font-mono text-[10px] uppercase text-alabaster/50 block">ESTIMASI BIAYA</span>
          <span class="font-mono font-bold text-lontar mt-1 block">${formatRupiah(spot.estimatedCost)}</span>
        </div>
        <div>
          <span class="font-mono text-[10px] uppercase text-alabaster/50 block">DURASI KUNJUNGAN</span>
          <span class="font-mono font-bold text-alabaster mt-1 block">${spot.durationHours || 3} Jam</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-modal-share"
            class="px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-alabaster text-xs font-semibold transition-colors"
          >
            Bagikan Spot
          </button>
          ${
            spot.isCustom
              ? `<button type="button" id="btn-modal-delete-custom" class="px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-red-600/80 text-xs font-semibold text-alabaster/80 hover:text-white transition-colors">Hapus Spot</button>`
              : ""
          }
        </div>

        <a
          href="${mapsUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sienna hover:bg-sienna-dark text-white text-xs font-semibold transition-colors"
        >
          <span>Buka di Google Maps</span>
          <span>↗</span>
        </a>
      </div>
    </div>
  `;

  document.getElementById("btn-modal-share")?.addEventListener("click", () => {
    window.NusaLoka?.shareSpot(spot);
  });

  document.getElementById("btn-modal-delete-custom")?.addEventListener("click", () => {
    window.NusaLoka?.removeCustomSpot(spot.id);
    closeDetailModalAndResetZoom();
  });

  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }
  modal.classList.remove("hidden");
  void modal.offsetWidth;
  requestAnimationFrame(() => {
    modal.classList.add("is-open");
  });
}

function resetAllFilters() {
  selectedRegion = "Semua";
  selectedCategory = "Semua";
  searchQuery = "";
  sortBy = "featured";
  const searchInput = document.getElementById("explore-search");
  const sortSelect = document.getElementById("explore-sort");
  if (searchInput) searchInput.value = "";
  if (sortSelect) {
    sortSelect.value = "featured";
    sortSelect.dispatchEvent(new Event("change"));
  }
  renderControlsAndViews();
}

document.addEventListener("DOMContentLoaded", () => {
  loadDestinations();

  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get("kategori");
  const urlRegion = params.get("region");
  if (urlCat && CATEGORIES.includes(urlCat)) selectedCategory = urlCat;
  if (urlRegion && REGIONS.includes(urlRegion)) selectedRegion = urlRegion;

  renderControlsAndViews();

  document.querySelectorAll("[data-map-region]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      setRegion(el.dataset.mapRegion);
    });
  });

  document.getElementById("nusantara-svg")?.addEventListener("click", () => {
    if (selectedRegion !== "Semua") {
      setRegion("Semua");
    }
  });

  document.getElementById("btn-reset-map")?.addEventListener("click", (e) => {
    e.stopPropagation();
    setRegion("Semua");
  });

  document.getElementById("explore-search")?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  document.getElementById("explore-sort")?.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderGrid();
  });

  document.getElementById("btn-reset-filters")?.addEventListener("click", resetAllFilters);

  document.getElementById("btn-close-detail")?.addEventListener("click", closeDetailModalAndResetZoom);
  document.getElementById("detail-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "detail-modal") closeDetailModalAndResetZoom();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("detail-modal");
      if (modal && !modal.classList.contains("hidden")) {
        closeDetailModalAndResetZoom();
      } else if (selectedRegion !== "Semua") {
        setRegion("Semua");
      }
    }
  });

  const mobileMenuBtn = document.getElementById("btn-mobile-menu");
  const mobileMenu = document.getElementById("mobile-menu");
  mobileMenuBtn?.addEventListener("click", () => {
    mobileMenu?.classList.toggle("hidden");
  });

  window.addEventListener("nusaloka:spots-changed", () => {
    loadDestinations();
    renderControlsAndViews();
  });
});
