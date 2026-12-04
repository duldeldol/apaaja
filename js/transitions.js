(() => {
  const LEAVE_DURATION_MS = 260;

  // Fade in smoothly on arrival (skip when preloader on index.html is active)
  const hasActivePreloader = () => {
    const preloader = document.getElementById("preloader");
    return preloader && !preloader.classList.contains("hidden");
  };

  if (!hasActivePreloader()) {
    document.body.classList.add("page-entering");
  }

  // Ensure bfcache (Back/Forward) never leaves body faded out
  window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-is-leaving");
  });

  // Intercept internal page links for smooth cross-dissolve exit
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      return;
    }

    // Only transition when navigating to another page
    const targetUrl = new URL(rawHref, window.location.href);
    const samePage =
      targetUrl.pathname === window.location.pathname &&
      targetUrl.search === window.location.search;
    if (samePage) return;

    e.preventDefault();
    document.body.classList.remove("page-entering");
    document.body.classList.add("page-is-leaving");

    setTimeout(() => {
      window.location.href = targetUrl.href;
    }, LEAVE_DURATION_MS);
  });
})();
