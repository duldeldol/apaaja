(() => {
  const CUSTOM_SPOTS_KEY = "nusaloka_custom_spots_v1";
  const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80";

  function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  }

  function getCustomSpots() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CUSTOM_SPOTS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function getAllSpots() {
    const initial = window.INITIAL_DESTINATIONS || [];
    const custom = getCustomSpots().map((s) => ({ ...s, isCustom: true }));
    return [...custom, ...initial];
  }

  function removeCustomSpot(spotId) {
    const filtered = getCustomSpots().filter((s) => s.id !== spotId);
    localStorage.setItem(CUSTOM_SPOTS_KEY, JSON.stringify(filtered));
    showToast("Spot komunitas dihapus dari direktori lokal.");
    window.dispatchEvent(new CustomEvent("nusaloka:spots-changed"));
  }

  function getGoogleMapsUrl(spot) {
    const query = `${spot.name}, ${spot.province}, Indonesia`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function copyWithTextarea(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    ta.style.pointerEvents = "none";
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function shareSpot(spot) {
    const summary = `${spot.name} (${spot.province})\nKategori: ${spot.category}\nUMKM Lokal: ${spot.umkm}\nEstimasi Biaya: ${formatRupiah(spot.estimatedCost)}\n\n${spot.tagline}`;
    const isHttp = window.location.protocol === "https:" || window.location.protocol === "http:";

    // Never call navigator.clipboard or navigator.share on file:// (prevents Chrome RESULT_CODE_KILLED_BAD_MESSAGE)
    if (window.location.protocol === "https:" && navigator.share) {
      try {
        await navigator.share({
          title: `${spot.name} — NusaLoka`,
          text: summary,
          url: window.location.href,
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    if (copyWithTextarea(summary)) {
      showToast("Info destinasi & UMKM disalin ke clipboard!");
      return;
    }

    if (isHttp && window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(summary);
        showToast("Info destinasi & UMKM disalin ke clipboard!");
        return;
      } catch {
        // Fall through to toast
      }
    }

    showToast("Gagal menyalin info destinasi.");
  }

  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById("nusaloka-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "nusaloka-toast";
      toast.className =
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] px-5 py-3 rounded-full bg-[#161a17]/95 backdrop-blur-xl border border-white/15 text-alabaster text-xs font-mono tracking-wide shadow-2xl transition-all duration-300 opacity-0 pointer-events-none";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-2");
    toast.classList.add("opacity-100", "translate-y-0");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("opacity-100", "translate-y-0");
      toast.classList.add("opacity-0", "translate-y-2");
    }, 2600);
  }

  window.NusaLoka = {
    CUSTOM_SPOTS_KEY,
    FALLBACK_IMAGE,
    formatRupiah,
    getAllSpots,
    removeCustomSpot,
    getGoogleMapsUrl,
    shareSpot,
    showToast,
  };
})();
