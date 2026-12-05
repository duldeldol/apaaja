const STORAGE_KEY = "nusaloka_custom_spots_v1";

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
  Sumatra: { x: 40, y: 20, w: 320, h: 220 },
  Jawa: { x: 225, y: 220, w: 245, h: 110 },
  "Bali & Nusa Tenggara": { x: 410, y: 252, w: 235, h: 105 },
  Kalimantan: { x: 295, y: 40, w: 260, h: 190 },
  Sulawesi: { x: 475, y: 74, w: 240, h: 170 },
  "Papua & Maluku": { x: 635, y: 68, w: 360, h: 235 },
};

const PHOTO_PRESETS = [
  {
    label: "Warisan Budaya",
    url: "https://images.unsplash.com/photo-1559628233-100c798642d4?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Kuliner Otentik",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Wisata Alam",
    url: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "UMKM & Pengrajin",
    url: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  // Enhance number inputs with custom frosted stepper arrows
  document.querySelectorAll("input[data-number-stepper]").forEach((input) => {
    if (input.dataset.stepperReady === "1") return;
    input.dataset.stepperReady = "1";

    const wrapper = document.createElement("div");
    wrapper.className = "nl-stepper";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const controls = document.createElement("div");
    controls.className = "nl-stepper-controls";

    const createArrowBtn = (dir) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nl-stepper-btn";
      btn.setAttribute("aria-label", dir > 0 ? "Tambah nilai" : "Kurangi nilai");
      btn.innerHTML =
        dir > 0
          ? '<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m18 15-6-6-6 6"/></svg>'
          : '<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg>';

      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
      });
      btn.addEventListener("click", () => {
        const step = Number(input.step) || 1;
        const min = input.min !== "" ? Number(input.min) : -Infinity;
        const max = input.max !== "" ? Number(input.max) : Infinity;
        const current = Number(input.value) || 0;
        const next = Math.max(min, Math.min(max, current + dir * step));
        input.value = String(next);
        input.focus({ preventScroll: true });
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      return btn;
    };

    controls.append(createArrowBtn(1), createArrowBtn(-1));
    wrapper.appendChild(controls);
  });

  const form = document.getElementById("contribute-page-form");
  const successBox = document.getElementById("submit-success-box");
  const addAnotherBtn = document.getElementById("btn-add-another");
  const regionSelect = document.getElementById("input-region");
  const categorySelect = document.getElementById("input-category");
  const imageInput = document.getElementById("input-image");
  const presetsContainer = document.getElementById("photo-presets");
  const miniMap = document.getElementById("mini-map-picker");
  const pinDot = document.getElementById("mini-map-pin");
  const pinPulse = document.getElementById("mini-map-pulse");
  const coordsReadout = document.getElementById("coords-readout");
  const zoomInBtn = document.getElementById("btn-mini-zoom-in");
  const zoomOutBtn = document.getElementById("btn-mini-zoom-out");
  const zoomResetBtn = document.getElementById("btn-mini-zoom-reset");
  const zoomLevelEl = document.getElementById("mini-zoom-level");

  let selectedCoords = { ...REGION_DEFAULT_COORDS.Jawa };
  let hasManualPin = false;
  let viewBox = { ...DEFAULT_VIEWBOX };
  let zoomAnim = null;

  const ASPECT = DEFAULT_VIEWBOX.h / DEFAULT_VIEWBOX.w;
  const MIN_W = 200;
  const MAX_W = DEFAULT_VIEWBOX.w;

  const clampViewBox = (vb) => {
    const w = Math.max(MIN_W, Math.min(MAX_W, vb.w));
    const h = w * ASPECT;
    const x = Math.max(0, Math.min(1000 - w, vb.x));
    const y = Math.max(0, Math.min(368 - h, vb.y));
    return { x, y, w, h };
  };

  const applyViewBox = (nextVb) => {
    viewBox = clampViewBox(nextVb);
    miniMap?.setAttribute(
      "viewBox",
      `${viewBox.x.toFixed(2)} ${viewBox.y.toFixed(2)} ${viewBox.w.toFixed(2)} ${viewBox.h.toFixed(2)}`
    );
    const scaleRatio = viewBox.w / DEFAULT_VIEWBOX.w;
    pinDot?.setAttribute("r", (6.5 * scaleRatio).toFixed(2));
    pinDot?.setAttribute("stroke-width", (2 * scaleRatio).toFixed(2));
    pinPulse?.setAttribute("r", (16 * scaleRatio).toFixed(2));
    if (zoomLevelEl) {
      zoomLevelEl.textContent = `${(DEFAULT_VIEWBOX.w / viewBox.w).toFixed(1)}x`;
    }
  };

  const animateViewBox = (target, duration = 420) => {
    if (!miniMap) return;
    if (zoomAnim) cancelAnimationFrame(zoomAnim);
    const start = { ...viewBox };
    const end = clampViewBox(target);
    const t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const e = ease(p);
      applyViewBox({
        x: start.x + (end.x - start.x) * e,
        y: start.y + (end.y - start.y) * e,
        w: start.w + (end.w - start.w) * e,
        h: start.h + (end.h - start.h) * e,
      });
      if (p < 1) zoomAnim = requestAnimationFrame(step);
      else zoomAnim = null;
    };
    zoomAnim = requestAnimationFrame(step);
  };

  const zoomAroundCenter = (factor) => {
    const newW = Math.max(MIN_W, Math.min(MAX_W, viewBox.w * factor));
    const newH = newW * ASPECT;
    const cx = viewBox.x + viewBox.w / 2;
    const cy = viewBox.y + viewBox.h / 2;
    animateViewBox({
      x: cx - newW / 2,
      y: cy - newH / 2,
      w: newW,
      h: newH,
    }, 260);
  };

  const updatePinVisual = (coords) => {
    selectedCoords = {
      x: Math.round(Math.max(20, Math.min(980, coords.x))),
      y: Math.round(Math.max(20, Math.min(348, coords.y))),
    };
    pinDot?.setAttribute("cx", String(selectedCoords.x));
    pinDot?.setAttribute("cy", String(selectedCoords.y));
    pinPulse?.setAttribute("cx", String(selectedCoords.x));
    pinPulse?.setAttribute("cy", String(selectedCoords.y));
    if (coordsReadout) {
      coordsReadout.textContent = `X: ${selectedCoords.x} • Y: ${selectedCoords.y}`;
    }
  };

  const clientToSvgPoint = (clientX, clientY) => {
    if (!miniMap) return { x: 400, y: 200 };
    const ctm = miniMap.getScreenCTM();
    if (ctm) {
      const pt = miniMap.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());
      return { x: svgPt.x, y: svgPt.y };
    }
    const rect = miniMap.getBoundingClientRect();
    return {
      x: viewBox.x + ((clientX - rect.left) / rect.width) * viewBox.w,
      y: viewBox.y + ((clientY - rect.top) / rect.height) * viewBox.h,
    };
  };

  const renderPhotoPresets = (activeUrl) => {
    if (!presetsContainer) return;
    presetsContainer.innerHTML = PHOTO_PRESETS.map((preset) => {
      const isSelected = activeUrl === preset.url;
      return `
        <button
          type="button"
          data-preset-url="${preset.url}"
          class="group relative h-16 rounded-xl overflow-hidden border transition-all ${
            isSelected
              ? "border-lontar ring-2 ring-lontar/50"
              : "border-white/10 opacity-70 hover:opacity-100"
          }"
        >
          <img src="${preset.url}" alt="${preset.label}" class="w-full h-full object-cover" />
          <span class="absolute inset-x-0 bottom-0 px-1.5 py-0.5 bg-[#111613]/85 font-mono text-[9px] text-alabaster truncate">
            ${preset.label}
          </span>
        </button>
      `;
    }).join("");

    presetsContainer.querySelectorAll("[data-preset-url]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (imageInput) imageInput.value = btn.dataset.presetUrl;
        renderPhotoPresets(btn.dataset.presetUrl);
      });
    });
  };

  // Initialize defaults
  if (imageInput) imageInput.value = PHOTO_PRESETS[0].url;
  renderPhotoPresets(PHOTO_PRESETS[0].url);
  applyViewBox(DEFAULT_VIEWBOX);
  updatePinVisual(selectedCoords);

  categorySelect?.addEventListener("change", () => {
    const matched = PHOTO_PRESETS.find((p) => p.label === categorySelect.value);
    if (matched && imageInput) {
      imageInput.value = matched.url;
      renderPhotoPresets(matched.url);
    }
  });

  imageInput?.addEventListener("input", () => {
    renderPhotoPresets(imageInput.value.trim());
  });

  regionSelect?.addEventListener("change", () => {
    const region = regionSelect.value;
    if (!hasManualPin) {
      const def = REGION_DEFAULT_COORDS[region] || { x: 400, y: 200 };
      updatePinVisual(def);
    }
    const targetVb = REGION_ZOOM_VIEWBOX[region] || DEFAULT_VIEWBOX;
    animateViewBox(targetVb, 520);
  });

  zoomInBtn?.addEventListener("click", () => zoomAroundCenter(0.65));
  zoomOutBtn?.addEventListener("click", () => zoomAroundCenter(1.54));
  zoomResetBtn?.addEventListener("click", () => animateViewBox(DEFAULT_VIEWBOX, 420));

  miniMap?.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoomAroundCenter(e.deltaY < 0 ? 0.8 : 1.25);
    },
    { passive: false }
  );

  // Drag to pan (when zoomed in) + click (<= 5px movement) to place pin
  let pointerState = null;
  miniMap?.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    miniMap.setPointerCapture?.(e.pointerId);
    pointerState = {
      id: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startViewBox: { ...viewBox },
      moved: false,
    };
  });

  miniMap?.addEventListener("pointermove", (e) => {
    if (!pointerState || pointerState.id !== e.pointerId) return;
    const dxPx = e.clientX - pointerState.startClientX;
    const dyPx = e.clientY - pointerState.startClientY;
    if (!pointerState.moved && Math.hypot(dxPx, dyPx) > 5) {
      pointerState.moved = true;
    }
    if (pointerState.moved) {
      const rect = miniMap.getBoundingClientRect();
      const dxSvg = (dxPx / rect.width) * pointerState.startViewBox.w;
      const dySvg = (dyPx / rect.height) * pointerState.startViewBox.h;
      applyViewBox({
        x: pointerState.startViewBox.x - dxSvg,
        y: pointerState.startViewBox.y - dySvg,
        w: pointerState.startViewBox.w,
        h: pointerState.startViewBox.h,
      });
    }
  });

  const endPointer = (e) => {
    if (!pointerState || pointerState.id !== e.pointerId) return;
    const wasDrag = pointerState.moved;
    pointerState = null;
    if (!wasDrag) {
      hasManualPin = true;
      updatePinVisual(clientToSvgPoint(e.clientX, e.clientY));
    }
  };

  miniMap?.addEventListener("pointerup", endPointer);
  miniMap?.addEventListener("pointercancel", () => {
    pointerState = null;
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const region = String(formData.get("region") || "Jawa");
    const storyText = String(formData.get("story") || "").trim();
    const imageUrl = String(formData.get("image") || "").trim() || PHOTO_PRESETS[0].url;

    const newSpot = {
      id: `custom-${Date.now()}`,
      name: String(formData.get("name") || "").trim(),
      region,
      province: String(formData.get("province") || "").trim(),
      category: String(formData.get("category") || "Warisan Budaya"),
      estimatedCost: Number(formData.get("estimatedCost")) || 50000,
      durationHours: Number(formData.get("durationHours")) || 3,
      rating: 5.0,
      umkm: String(formData.get("umkm") || "").trim(),
      coords: { ...selectedCoords },
      image: imageUrl,
      tagline: storyText.length > 95 ? storyText.slice(0, 95) + "..." : storyText,
      story: storyText,
      highlights: ["Kontribusi Komunitas", "UMKM Lokal"],
      isCustom: true,
    };

    let existing = [];
    try {
      existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      existing = [];
    }

    existing.unshift(newSpot);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

    window.NusaLoka?.showToast(`${newSpot.name} berhasil ditambahkan!`);

    form.reset();
    hasManualPin = false;
    if (imageInput) imageInput.value = PHOTO_PRESETS[0].url;
    renderPhotoPresets(PHOTO_PRESETS[0].url);
    applyViewBox(DEFAULT_VIEWBOX);
    updatePinVisual(REGION_DEFAULT_COORDS.Jawa);

    form.classList.add("hidden");
    successBox?.classList.remove("hidden");
  });

  addAnotherBtn?.addEventListener("click", () => {
    successBox?.classList.add("hidden");
    form?.classList.remove("hidden");
  });

  const mobileMenuBtn = document.getElementById("btn-mobile-menu");
  const mobileMenu = document.getElementById("mobile-menu");
  mobileMenuBtn?.addEventListener("click", () => {
    mobileMenu?.classList.toggle("hidden");
  });
});
