const STORAGE_KEY = "nusaloka_custom_spots_v1";

const REGION_DEFAULT_COORDS = {
  Sumatra: { x: 176, y: 145 },
  Jawa: { x: 338, y: 280 },
  "Bali & Nusa Tenggara": { x: 487, y: 306 },
  Kalimantan: { x: 414, y: 154 },
  Sulawesi: { x: 558, y: 175 },
  "Papua & Maluku": { x: 860, y: 195 },
};

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contribute-page-form");
  const successBox = document.getElementById("submit-success-box");
  const addAnotherBtn = document.getElementById("btn-add-another");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const region = formData.get("region");
    const storyText = formData.get("story").trim();

    const newSpot = {
      id: `custom-${Date.now()}`,
      name: formData.get("name").trim(),
      region,
      province: formData.get("province").trim(),
      category: formData.get("category"),
      estimatedCost: Number(formData.get("estimatedCost")) || 50000,
      durationHours: 3,
      rating: 5.0,
      umkm: formData.get("umkm").trim(),
      coords: REGION_DEFAULT_COORDS[region] || { x: 400, y: 200 },
      image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80",
      tagline: storyText.length > 95 ? storyText.slice(0, 95) + "..." : storyText,
      story: storyText,
      highlights: ["Kontribusi Komunitas", "UMKM Lokal"],
    };

    let existing = [];
    try {
      existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      existing = [];
    }

    existing.unshift(newSpot);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

    form.reset();
    form.classList.add("hidden");
    successBox?.classList.remove("hidden");
  });

  addAnotherBtn?.addEventListener("click", () => {
    successBox?.classList.add("hidden");
    form?.classList.remove("hidden");
  });
});
