// ==================== CINEMATIC PRELOADER (ONCE PER SESSION VIA SESSIONSTORAGE) ====================
function runPreloader() {
  const preloader = document.getElementById("preloader");
  const revealStage = document.getElementById("reveal-stage");
  const INTRO_KEY = "nusaloka_intro_seen";

  // Skip preloader if already seen in this browser session
  if (!preloader || sessionStorage.getItem(INTRO_KEY) === "1") {
    if (preloader) preloader.style.display = "none";
    if (revealStage) {
      revealStage.classList.remove("dissolve-start");
      revealStage.classList.add("dissolve-settled");
    }
    document.body.classList.remove("overflow-hidden");
    return;
  }

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    sessionStorage.setItem(INTRO_KEY, "1");
    preloader.classList.add("preloader-done");

    if (revealStage) {
      revealStage.classList.remove("dissolve-start");
      revealStage.classList.add("dissolve-active");
    }

    setTimeout(() => {
      if (revealStage) {
        revealStage.classList.remove("dissolve-active");
        revealStage.classList.add("dissolve-settled");
      }
      document.body.classList.remove("overflow-hidden");
      preloader.style.display = "none";
    }, 1750);
  };

  setTimeout(dismiss, 3850);
  document.getElementById("btn-skip-preloader")?.addEventListener("click", dismiss);
}

// ==================== ACTIVE NAV & SCROLL PROGRESS ====================
function initNavActiveState() {
  const navLinks = document.querySelectorAll("[data-nav-section]");
  const activeSlider = document.getElementById("nav-active-slider");
  const progressBar = document.getElementById("nav-scroll-progress");
  const sections = ["beranda", "pilar-budaya"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const moveSliderTo = (activeEl) => {
    if (!activeSlider || !activeEl) return;
    activeSlider.style.width = `${activeEl.offsetWidth}px`;
    activeSlider.style.transform = `translateX(${activeEl.offsetLeft}px)`;
  };

  const updateActiveOnScroll = () => {
    const activeEl = document.querySelector('[data-nav-section="beranda"]');
    if (activeEl) {
      navLinks.forEach((link) => link.classList.toggle("is-active", link === activeEl));
      moveSliderTo(activeEl);
    }

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min((window.scrollY / maxScroll) * 100, 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
  };

  updateActiveOnScroll();
  window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
  window.addEventListener("resize", updateActiveOnScroll);
}

// ==================== SMOOTH DAMPED SCROLL CHOREOGRAPHY ====================
function initScrollChoreography() {
  const heroSection = document.getElementById("beranda");
  const heroCopy = document.getElementById("hero-copy-layer");
  const visionCopy = document.getElementById("vision-copy-layer");
  const scene1 = document.getElementById("bg-scene-1");
  const scene2 = document.getElementById("bg-scene-2");
  const scene3 = document.getElementById("bg-scene-3");

  let currentHeroProgress = 0;
  let currentTotalProgress = 0;
  const chapterProgress = new Map();

  const chapters = document.querySelectorAll(".sticky-chapter");
  chapters.forEach((ch) => chapterProgress.set(ch.id, 0));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const tick = () => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const targetTotal = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    currentTotalProgress += (targetTotal - currentTotalProgress) * 0.085;

    // Crossfade 3 Scenic Backgrounds as User Scrolls
    if (scene1 && scene2 && scene3) {
      const s1Opacity = currentTotalProgress < 0.35 ? 0.55 : Math.max(0.55 - (currentTotalProgress - 0.35) * 2.2, 0);
      const s2Opacity =
        currentTotalProgress < 0.25
          ? 0
          : currentTotalProgress < 0.65
          ? Math.min((currentTotalProgress - 0.25) * 2.2, 0.52)
          : Math.max(0.52 - (currentTotalProgress - 0.65) * 2.2, 0);
      const s3Opacity = currentTotalProgress < 0.58 ? 0 : Math.min((currentTotalProgress - 0.58) * 2.0, 0.5);

      scene1.style.opacity = s1Opacity;
      scene2.style.opacity = s2Opacity;
      scene3.style.opacity = s3Opacity;

      if (!prefersReducedMotion.matches) {
        const scale = 1 + currentTotalProgress * 0.12;
        const translateY = -currentTotalProgress * 18;
        scene1.style.transform = `scale(${scale}) translateY(${translateY}px)`;
        scene2.style.transform = `scale(${scale}) translateY(${translateY}px)`;
        scene3.style.transform = `scale(${scale}) translateY(${translateY}px)`;
      }
    }

    if (heroSection) {
      const rect = heroSection.getBoundingClientRect();
      const scrollable = Math.max(heroSection.offsetHeight - window.innerHeight, 1);
      const targetHero = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      currentHeroProgress += (targetHero - currentHeroProgress) * 0.085;

      if (heroCopy) {
        const heroOpacity = Math.max(1 - currentHeroProgress * 2.4, 0);
        heroCopy.style.opacity = heroOpacity;
        heroCopy.style.transform = prefersReducedMotion.matches
          ? ""
          : `translateY(${-currentHeroProgress * 42}px)`;
      }

      if (visionCopy) {
        const visionIn = Math.min(Math.max((currentHeroProgress - 0.35) * 2.3, 0), 1);
        const visionOut = currentHeroProgress > 0.82 ? Math.max(1 - (currentHeroProgress - 0.82) * 5.5, 0) : 1;
        visionCopy.style.opacity = visionIn * visionOut;
        visionCopy.style.transform = prefersReducedMotion.matches
          ? ""
          : `translateY(${(1 - visionIn) * 26 - (1 - visionOut) * 30}px) scale(${0.96 + visionIn * 0.04})`;
      }
    }

    // Sticky Chapter Choreography on desktop only (mobile/tablet uses natural vertical flow)
    const winH = window.innerHeight;
    const enableStickyChoreography = window.innerWidth >= 1024 && !prefersReducedMotion.matches;
    chapters.forEach((sec) => {
      const stage = sec.querySelector(".chapter-stage");
      if (!stage) return;
      if (!enableStickyChoreography) {
        stage.style.opacity = "";
        stage.style.transform = "";
        return;
      }

      const r = sec.getBoundingClientRect();
      const totalTravel = sec.offsetHeight + winH;
      const targetP = Math.min(Math.max((winH - r.top) / totalTravel, 0), 1);
      const prevP = chapterProgress.get(sec.id) || 0;
      const p = prevP + (targetP - prevP) * 0.09;
      chapterProgress.set(sec.id, p);

      let opacity = 1;
      let y = 0;
      let scale = 1;

      if (p < 0.36) {
        const tIn = Math.min(Math.max((p - 0.08) / 0.28, 0), 1);
        opacity = tIn;
        y = (1 - tIn) * 44;
        scale = 0.95 + tIn * 0.05;
      } else if (p > 0.68) {
        const tOut = Math.min(Math.max((p - 0.68) / 0.24, 0), 1);
        opacity = 1 - tOut;
        y = -tOut * 44;
        scale = 1 + tOut * 0.03;
      }

      stage.style.opacity = opacity;
      stage.style.transform = `translateY(${y}px) scale(${scale})`;
    });

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);

  renderFeaturedSpots();

  // 3D Tilt on Pillar Cards
  document.querySelectorAll(".card-3d-tilt").forEach((card) => {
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

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById("btn-mobile-menu");
  const mobileMenu = document.getElementById("mobile-menu");
  mobileMenuBtn?.addEventListener("click", () => {
    mobileMenu?.classList.toggle("hidden");
  });
  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => mobileMenu.classList.add("hidden"));
  });
}

function formatRupiah(amount) {
  return window.NusaLoka ? window.NusaLoka.formatRupiah(amount) : String(amount);
}

function getAllSpots() {
  return window.NusaLoka ? window.NusaLoka.getAllSpots() : window.INITIAL_DESTINATIONS || [];
}

let homeModalCloseTimer = null;

function closeHomeDetailModal() {
  const modal = document.getElementById("detail-modal");
  if (!modal) return;
  modal.classList.remove("is-open");
  if (homeModalCloseTimer) clearTimeout(homeModalCloseTimer);
  homeModalCloseTimer = setTimeout(() => {
    modal.classList.add("hidden");
    homeModalCloseTimer = null;
  }, 360);
}

function renderFeaturedSpots() {
  const grid = document.getElementById("featured-spots-grid");
  const statEl = document.getElementById("stat-total-spots");
  const allSpots = getAllSpots();
  if (statEl) statEl.textContent = allSpots.length;
  if (!grid) return;

  const featuredIds = ["jawa-batik-laweyan", "bali-penglipuran", "papua-raja-ampat-arborek"];
  const featured = featuredIds
    .map((id) => allSpots.find((s) => s.id === id))
    .filter(Boolean);

  const fallbackImg = window.NusaLoka?.FALLBACK_IMAGE || "";

  grid.innerHTML = featured
    .map(
      (spot) => `
      <article
        class="card-3d-tilt glass-card-premium rounded-3xl overflow-hidden flex flex-col"
      >
        <div class="relative h-56 overflow-hidden bg-obsidian cursor-pointer" data-detail-id="${spot.id}">
          <img
            src="${spot.image}"
            alt="${spot.name}"
            loading="lazy"
            onerror="this.src='${fallbackImg}'"
            class="card-img w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#131714] via-[#131714]/20 to-transparent"></div>
          <span class="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-[#111613]/70 backdrop-blur-md font-mono text-[10px] text-alabaster/90">
            ★ ${spot.rating || "4.8"}
          </span>
          <span class="absolute bottom-3 left-5 font-mono text-[11px] text-alabaster/80">
            ${spot.province}
          </span>
        </div>

        <div class="p-6 pt-3 flex-1 flex flex-col justify-between space-y-5">
          <div>
            <span class="font-mono text-[10px] uppercase tracking-widest text-sienna font-semibold">${spot.category}</span>
            <h3 class="text-xl font-medium text-alabaster mt-1">${spot.name}</h3>
            <p class="text-xs sm:text-sm text-alabaster/70 mt-2 line-clamp-2 leading-relaxed">${spot.tagline}</p>
          </div>

          <div class="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
            <span class="font-mono text-xs text-lontar font-bold">${formatRupiah(spot.estimatedCost)}</span>
            <button
              type="button"
              data-detail-id="${spot.id}"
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

  grid.querySelectorAll("[data-detail-id]").forEach((el) => {
    el.addEventListener("click", () => openHomeDetailModal(el.dataset.detailId));
  });

  // Attach 3D tilt to newly rendered featured cards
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

function openHomeDetailModal(spotId) {
  const spot = getAllSpots().find((d) => d.id === spotId);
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
        <button
          type="button"
          id="btn-modal-share"
          class="px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-alabaster text-xs font-semibold transition-colors"
        >
          Bagikan Spot
        </button>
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

  if (homeModalCloseTimer) {
    clearTimeout(homeModalCloseTimer);
    homeModalCloseTimer = null;
  }
  modal.classList.remove("hidden");
  void modal.offsetWidth;
  requestAnimationFrame(() => modal.classList.add("is-open"));
}

document.addEventListener("DOMContentLoaded", () => {
  runPreloader();
  initNavActiveState();
  initScrollChoreography();

  document.getElementById("btn-close-detail")?.addEventListener("click", closeHomeDetailModal);
  document.getElementById("detail-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "detail-modal") closeHomeDetailModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeHomeDetailModal();
  });
});
