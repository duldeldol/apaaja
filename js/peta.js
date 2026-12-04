const INITIAL_DESTINATIONS = window.INITIAL_DESTINATIONS || [];
const STORAGE_KEY = "nusaloka_custom_spots_v1";

const REGIONS = [
  "Semua",
  "Sumatra",
  "Jawa",
  "Bali & Nusa Tenggara",
  "Kalimantan",
  "Sulawesi",
  "Papua & Maluku",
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

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function loadDestinations() {
  try {
    const custom = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    destinations = [...custom, ...INITIAL_DESTINATIONS];
  } catch {
    destinations = [...INITIAL_DESTINATIONS];
  }
}

function getFiltered() {
  return destinations.filter(
    (d) => selectedRegion === "Semua" || d.region === selectedRegion
  );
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
      tooltip.innerHTML = `<span class="font-bold block text-alabaster">${spot.name}</span><span class="font-mono text-[10px] text-lontar">${spot.province}</span>`;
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
      renderRegionControls();
      zoomToRegion(spot.region);

      modalOpenTimer = setTimeout(() => {
        openDetailModal(spot.id);
      }, 580);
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
          class="region-pill px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
            isActive
              ? "bg-sienna text-white shadow-md"
              : "bg-white/[0.06] text-alabaster/75 hover:bg-white/[0.14] hover:text-white"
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

  const activeLabel = document.getElementById("active-region-label");
  if (activeLabel) {
    const count = getFiltered().length;
    activeLabel.textContent =
      selectedRegion === "Semua"
        ? `SEMUA WILAYAH (${count} SPOT)`
        : `${selectedRegion.toUpperCase()} (${count} SPOT)`;
  }

  renderPins();
  renderGrid();
}

function setRegion(region) {
  selectedRegion = selectedRegion === region && region !== "Semua" ? "Semua" : region;
  renderRegionControls();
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
  selectedRegion = "Semua";
  renderRegionControls();
  zoomToRegion("Semua");
}

function renderGrid() {
  const grid = document.getElementById("peta-spots-grid");
  const countEl = document.getElementById("peta-spots-count");
  if (!grid) return;

  const list = getFiltered();
  if (countEl) countEl.textContent = `${list.length} SPOT TERKURASI`;

  grid.innerHTML = list
    .map(
      (item) => `
      <article class="card-3d-tilt glass-card-premium rounded-3xl overflow-hidden flex flex-col">
        <div class="relative h-52 overflow-hidden bg-obsidian cursor-pointer" data-detail-trigger="${item.id}">
          <img
            src="${item.image}"
            alt="${item.name}"
            loading="lazy"
            onerror="this.src='https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80'"
            class="card-img w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#131714] via-[#131714]/20 to-transparent"></div>
          <span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#111613]/70 backdrop-blur-md font-mono text-[10px] uppercase tracking-wider text-lontar">
            ${item.region}
          </span>
          <span class="absolute bottom-3 left-5 font-mono text-[11px] text-alabaster/80">
            ${item.province}
          </span>
        </div>

        <div class="p-6 pt-3 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <span class="font-mono text-[10px] uppercase tracking-widest text-sienna font-semibold">${item.category}</span>
            <h3 class="text-xl font-medium text-alabaster mt-1">${item.name}</h3>
            <p class="text-xs sm:text-sm text-alabaster/70 mt-2 line-clamp-2 leading-relaxed">${item.tagline}</p>
          </div>

          <div class="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
            <span class="font-mono text-xs text-lontar font-bold">${formatRupiah(item.estimatedCost)}</span>
            <button
              type="button"
              data-detail-trigger="${item.id}"
              class="px-4 py-2 rounded-full bg-white/[0.08] hover:bg-sienna text-alabaster hover:text-white text-xs font-semibold transition-colors"
            >
              Baca Cerita →
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-detail-trigger]").forEach((el) => {
    el.addEventListener("click", () => openDetailModal(el.dataset.detailTrigger));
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

  const highlights = (spot.highlights || [])
    .map((h) => `<span class="px-3.5 py-1.5 rounded-full bg-white/[0.07] font-mono text-[11px] uppercase tracking-wider text-alabaster/85">${h}</span>`)
    .join("");

  content.innerHTML = `
    <div class="relative h-64 sm:h-72 overflow-hidden bg-obsidian">
      <img src="${spot.image}" alt="${spot.name}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#141815] via-[#141815]/25 to-transparent"></div>
      <span class="absolute bottom-4 left-6 sm:left-8 px-3 py-1 rounded-full bg-[#111613]/70 backdrop-blur-md font-mono text-[10px] uppercase tracking-widest text-lontar">
        ${spot.region} // ${spot.province}
      </span>
    </div>
    <div class="p-6 sm:p-8 pt-4 space-y-5 text-alabaster">
      <div>
        <span class="font-mono text-[11px] uppercase tracking-widest text-sienna font-semibold">${spot.category}</span>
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
    </div>
  `;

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

function initScrollProgress() {
  const progressBar = document.getElementById("nav-scroll-progress");
  if (!progressBar) return;
  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min((window.scrollY / maxScroll) * 100, 100) : 0;
    progressBar.style.width = `${pct}%`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

document.addEventListener("DOMContentLoaded", () => {
  loadDestinations();
  renderRegionControls();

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

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById("btn-mobile-menu");
  const mobileMenu = document.getElementById("mobile-menu");
  mobileMenuBtn?.addEventListener("click", () => {
    mobileMenu?.classList.toggle("hidden");
  });
});
