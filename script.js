const GALLERY_ITEMS = [
  {
    id: "alpine-dawn",
    title: "Alpine Dawn",
    category: "Nature",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/alpine-dawn.svg",
    description: "Golden morning light breaking across layered misty ridges and silent pine silhouettes."
  },
  {
    id: "brutalist-atrium",
    title: "Brutalist Atrium",
    category: "Architecture",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/brutalist-atrium.svg",
    description: "Monumental concrete arches pierced by sharp diagonal beams of afternoon sun."
  },
  {
    id: "chromatic-waves",
    title: "Chromatic Waves",
    category: "Abstract",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/chromatic-waves.svg",
    description: "Flowing translucent ribbons of coral, cobalt, and amber layered over deep violet."
  },
  {
    id: "nebula-veil",
    title: "Nebula Veil",
    category: "Cosmos",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/nebula-veil.svg",
    description: "Interstellar clouds glowing in magenta and cyan amid a quiet field of distant stars."
  },
  {
    id: "emerald-fjord",
    title: "Emerald Fjord",
    category: "Nature",
    year: "2025",
    dimensions: "1200 × 900",
    src: "images/emerald-fjord.svg",
    description: "Steep slate cliffs mirrored in still glacial water beneath a pale northern sun."
  },
  {
    id: "glass-pavilion",
    title: "Glass Pavilion",
    category: "Architecture",
    year: "2025",
    dimensions: "1200 × 900",
    src: "images/glass-pavilion.svg",
    description: "A minimalist steel-and-glass sanctuary glowing warmly over a twilight reflecting pool."
  },
  {
    id: "bauhaus-equilibrium",
    title: "Bauhaus Equilibrium",
    category: "Abstract",
    year: "2025",
    dimensions: "1200 × 900",
    src: "images/bauhaus-equilibrium.svg",
    description: "Crisp geometric balance of ochre, terracotta, Prussian blue, and warm ivory."
  },
  {
    id: "solar-eclipse",
    title: "Total Corona",
    category: "Cosmos",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/solar-eclipse.svg",
    description: "A radiant solar corona suspended above an untouched obsidian horizon."
  },
  {
    id: "botanical-zen",
    title: "Desert Botanical",
    category: "Nature",
    year: "2025",
    dimensions: "1200 × 900",
    src: "images/botanical-zen.svg",
    description: "Sun-warmed dunes and delicate desert flora cast in quiet silhouette."
  },
  {
    id: "spiral-rotunda",
    title: "Spiral Oculus",
    category: "Architecture",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/spiral-rotunda.svg",
    description: "Upward view through concentric steel ribs spiraling toward a daylight oculus."
  },
  {
    id: "liquid-amber",
    title: "Liquid Amber",
    category: "Abstract",
    year: "2026",
    dimensions: "1200 × 900",
    src: "images/liquid-amber.svg",
    description: "Luminous suspended spheres catching warm studio highlights against deep shadow."
  },
  {
    id: "saturn-horizon",
    title: "Ringed Horizon",
    category: "Cosmos",
    year: "2025",
    dimensions: "1200 × 900",
    src: "images/saturn-horizon.svg",
    description: "A ringed gas giant drifting in deep indigo space beside its pale icy moon."
  }
];

const CATEGORIES = ["All", "Nature", "Architecture", "Abstract", "Cosmos"];

const state = {
  category: "All",
  visualFilter: "original",
  filteredItems: [...GALLERY_ITEMS],
  currentIndex: 0,
  isLightboxOpen: false,
  autoplayTimer: null,
  touchStartX: 0,
  lastFocusedEl: null
};

const dom = {
  categoryFilters: document.getElementById("categoryFilters"),
  visualFilters: document.getElementById("visualFilters"),
  galleryGrid: document.getElementById("galleryGrid"),
  galleryCount: document.getElementById("galleryCount"),
  slideshowBtn: document.getElementById("slideshowBtn"),
  themeToggle: document.getElementById("themeToggle"),
  lightbox: document.getElementById("lightbox"),
  lightboxImage: document.getElementById("lightboxImage"),
  lightboxTitle: document.getElementById("lightboxTitle"),
  lightboxDesc: document.getElementById("lightboxDesc"),
  lightboxMeta: document.getElementById("lightboxMeta"),
  lightboxCounter: document.getElementById("lightboxCounter"),
  lightboxCategory: document.getElementById("lightboxCategory"),
  lightboxThumbs: document.getElementById("lightboxThumbs"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  closeLightboxBtn: document.getElementById("closeLightboxBtn"),
  autoplayBtn: document.getElementById("autoplayBtn")
};

function initTheme() {
  const saved = localStorage.getItem("lumina-theme");
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("lumina-theme", next);
}

function renderCategoryPills() {
  dom.categoryFilters.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const count =
      cat === "All"
        ? GALLERY_ITEMS.length
        : GALLERY_ITEMS.filter((item) => item.category === cat).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-pill${state.category === cat ? " is-active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(state.category === cat));
    btn.dataset.category = cat;
    btn.innerHTML = `<span>${cat}</span><span class="pill-count">${count}</span>`;
    btn.addEventListener("click", () => setCategory(cat));
    dom.categoryFilters.appendChild(btn);
  });
}

function setCategory(category) {
  state.category = category;
  state.filteredItems =
    category === "All"
      ? [...GALLERY_ITEMS]
      : GALLERY_ITEMS.filter((item) => item.category === category);

  renderCategoryPills();
  renderGallery();

  if (state.isLightboxOpen) {
    state.currentIndex = 0;
    renderLightboxThumbs();
    updateLightboxContent(false);
  }
}

function setVisualFilter(filterName) {
  state.visualFilter = filterName;
  dom.galleryGrid.setAttribute("data-visual-filter", filterName);
  dom.lightbox.setAttribute("data-visual-filter", filterName);

  dom.visualFilters.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.filter === filterName);
  });

  document.querySelectorAll("[data-lb-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lbFilter === filterName);
  });
}

function renderGallery() {
  dom.galleryGrid.innerHTML = "";
  const total = GALLERY_ITEMS.length;
  const shown = state.filteredItems.length;
  dom.galleryCount.textContent = `Showing ${shown} of ${total} works`;

  state.filteredItems.forEach((item, index) => {
    const card = document.createElement("figure");
    card.className = "gallery-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View ${item.title} (${item.category})`);
    card.style.animationDelay = `${Math.min(index * 45, 320)}ms`;

    card.innerHTML = `
      <div class="card-media">
        <img
          class="card-img filterable-img"
          src="${item.src}"
          alt="${item.title} — ${item.description}"
          loading="lazy"
        />
        <div class="card-overlay" aria-hidden="true">
          <div class="card-overlay-top">
            <span class="card-badge">${item.category}</span>
            <span class="card-expand-chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path>
              </svg>
            </span>
          </div>
          <div class="card-overlay-bottom">
            <p class="card-hover-desc">${item.description}</p>
          </div>
        </div>
      </div>
      <figcaption class="card-body">
        <div>
          <h2 class="card-title">${item.title}</h2>
          <p class="card-meta">${item.year} &middot; ${item.dimensions}</p>
        </div>
        <span class="card-category-tag">${item.category}</span>
      </figcaption>
    `;

    card.addEventListener("click", () => openLightbox(index));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(index);
      }
    });

    dom.galleryGrid.appendChild(card);
  });
}

function renderLightboxThumbs() {
  dom.lightboxThumbs.innerHTML = "";
  state.filteredItems.forEach((item, idx) => {
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = `lb-thumb${idx === state.currentIndex ? " is-active" : ""}`;
    thumb.setAttribute("aria-label", `Jump to ${item.title}`);
    thumb.innerHTML = `<img class="filterable-img" src="${item.src}" alt="" />`;
    thumb.addEventListener("click", () => goToIndex(idx));
    dom.lightboxThumbs.appendChild(thumb);
  });
}

function openLightbox(index, startAutoplay = false) {
  if (!state.filteredItems.length) return;
  state.lastFocusedEl = document.activeElement;
  state.currentIndex = index;
  state.isLightboxOpen = true;

  renderLightboxThumbs();
  updateLightboxContent(false);

  dom.lightbox.classList.add("is-open");
  dom.lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");

  if (startAutoplay) {
    startSlideshow();
  }

  requestAnimationFrame(() => {
    dom.closeLightboxBtn.focus();
  });
}

function closeLightbox() {
  stopSlideshow();
  state.isLightboxOpen = false;
  dom.lightbox.classList.remove("is-open");
  dom.lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");

  if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
    state.lastFocusedEl.focus();
  }
}

function updateLightboxContent(animate = true) {
  const item = state.filteredItems[state.currentIndex];
  if (!item) return;

  const applyUpdate = () => {
    dom.lightboxImage.src = item.src;
    dom.lightboxImage.alt = `${item.title} — ${item.description}`;
    dom.lightboxTitle.textContent = item.title;
    dom.lightboxDesc.textContent = item.description;
    dom.lightboxMeta.textContent = `${item.year} · ${item.dimensions}`;
    dom.lightboxCounter.textContent = `${state.currentIndex + 1} / ${state.filteredItems.length}`;
    dom.lightboxCategory.textContent = item.category;

    const thumbs = dom.lightboxThumbs.querySelectorAll(".lb-thumb");
    thumbs.forEach((thumb, idx) => {
      const active = idx === state.currentIndex;
      thumb.classList.toggle("is-active", active);
      if (active) {
        thumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  };

  if (!animate) {
    applyUpdate();
    return;
  }

  dom.lightboxImage.classList.add("is-switching");
  window.setTimeout(() => {
    applyUpdate();
    dom.lightboxImage.classList.remove("is-switching");
  }, 140);
}

function goToIndex(index) {
  const len = state.filteredItems.length;
  if (!len) return;
  state.currentIndex = (index + len) % len;
  updateLightboxContent(true);
}

function showPrev() {
  goToIndex(state.currentIndex - 1);
}

function showNext() {
  goToIndex(state.currentIndex + 1);
}

function startSlideshow() {
  stopSlideshow();
  dom.autoplayBtn.classList.add("is-playing");
  state.autoplayTimer = window.setInterval(() => {
    showNext();
  }, 3500);
}

function stopSlideshow() {
  if (state.autoplayTimer) {
    clearInterval(state.autoplayTimer);
    state.autoplayTimer = null;
  }
  dom.autoplayBtn.classList.remove("is-playing");
}

function toggleSlideshow() {
  if (state.autoplayTimer) {
    stopSlideshow();
  } else {
    startSlideshow();
  }
}

function bindEvents() {
  dom.themeToggle.addEventListener("click", toggleTheme);

  dom.slideshowBtn.addEventListener("click", () => {
    openLightbox(0, true);
  });

  dom.visualFilters.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-filter]");
    if (btn) setVisualFilter(btn.dataset.filter);
  });

  document.querySelectorAll("[data-lb-filter]").forEach((btn) => {
    btn.addEventListener("click", () => setVisualFilter(btn.dataset.lbFilter));
  });

  dom.prevBtn.addEventListener("click", () => {
    stopSlideshow();
    showPrev();
  });

  dom.nextBtn.addEventListener("click", () => {
    stopSlideshow();
    showNext();
  });

  dom.autoplayBtn.addEventListener("click", toggleSlideshow);
  dom.closeLightboxBtn.addEventListener("click", closeLightbox);

  dom.lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (event) => {
    if (!state.isLightboxOpen) return;

    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stopSlideshow();
      showPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stopSlideshow();
      showNext();
    }
  });

  // Touch swipe support inside lightbox
  dom.lightbox.addEventListener(
    "touchstart",
    (event) => {
      state.touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  dom.lightbox.addEventListener(
    "touchend",
    (event) => {
      if (!state.isLightboxOpen) return;
      const diff = event.changedTouches[0].clientX - state.touchStartX;
      if (Math.abs(diff) > 45) {
        stopSlideshow();
        if (diff > 0) showPrev();
        else showNext();
      }
    },
    { passive: true }
  );
}

function init() {
  initTheme();
  setVisualFilter("original");
  renderCategoryPills();
  renderGallery();
  bindEvents();
}

init();
