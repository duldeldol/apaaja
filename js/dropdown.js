(() => {
  const instances = [];

  function closeAll(except) {
    instances.forEach((inst) => {
      if (inst !== except) {
        inst.wrapper.classList.remove("is-open");
        inst.trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.enhanced === "1") return;
    selectEl.dataset.enhanced = "1";

    const radiusClass = selectEl.dataset.dropdownRounded || "rounded-2xl";
    const paddingClass = selectEl.dataset.dropdownPadding || "px-4 py-3";
    const textSizeClass = selectEl.dataset.dropdownText || "text-sm";

    const wrapper = document.createElement("div");
    wrapper.className = "nl-dropdown";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = `nl-dropdown-trigger ${radiusClass} ${paddingClass} ${textSizeClass} font-medium`;
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const labelSpan = document.createElement("span");
    labelSpan.className = "truncate text-left";

    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2");
    chevron.setAttribute("class", "nl-dropdown-chevron w-4 h-4 text-lontar shrink-0");
    chevron.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />';

    trigger.append(labelSpan, chevron);

    const menu = document.createElement("div");
    menu.className = "nl-dropdown-menu";
    menu.setAttribute("role", "listbox");

    const syncFromSelect = () => {
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      labelSpan.textContent = selectedOpt ? selectedOpt.textContent : "";

      menu.innerHTML = "";
      Array.from(selectEl.options).forEach((opt) => {
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("role", "option");
        const isSelected = opt.value === selectEl.value;
        item.setAttribute("aria-selected", String(isSelected));
        item.className = `nl-dropdown-option ${isSelected ? "is-selected" : ""}`;
        item.innerHTML = `
          <span class="truncate">${opt.textContent}</span>
          ${
            isSelected
              ? '<svg class="w-3.5 h-3.5 text-lontar shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>'
              : ""
          }
        `;
        item.addEventListener("click", () => {
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          syncFromSelect();
          closeAll();
          trigger.focus();
        });
        menu.appendChild(item);
      });
    };

    // Hide native select visually while keeping it functional for FormData/reset
    selectEl.classList.add("sr-only");
    selectEl.tabIndex = -1;
    selectEl.parentNode.insertBefore(wrapper, selectEl);
    wrapper.append(selectEl, trigger, menu);

    const inst = { wrapper, trigger, syncFromSelect };
    instances.push(inst);
    syncFromSelect();

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrapper.classList.contains("is-open");
      closeAll(willOpen ? inst : null);
      wrapper.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    selectEl.addEventListener("change", syncFromSelect);
    selectEl.form?.addEventListener("reset", () => {
      setTimeout(syncFromSelect, 0);
    });
  }

  document.addEventListener("click", () => closeAll());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  function initCustomDropdowns() {
    document.querySelectorAll("select[data-custom-dropdown]").forEach(enhanceSelect);
  }

  window.initCustomDropdowns = initCustomDropdowns;
  document.addEventListener("DOMContentLoaded", initCustomDropdowns);
})();
