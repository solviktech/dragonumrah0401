/**
 * Dragon Umrah — Main JavaScript
 * B2B Umrah Ground Support | Makkah-Based
 */

const DRAGON_UMRAH_WHATSAPP = "966548445194";
const DRAGON_UMRAH_EMAIL = "liuditata@gmail.com";

/* ═══════════════════════════════════════════════
   1. LANGUAGE SYSTEM
═══════════════════════════════════════════════ */
const I18N = (() => {
  const STORAGE_KEY = "du_lang";
  let currentLang = DEFAULT_LANG;

  /** Detect browser language and match to supported */
  function detectBrowserLang() {
    const nav = navigator.language || navigator.languages?.[0] || "";
    const code = nav.split("-")[0].toLowerCase();
    return SUPPORTED_LANGS.includes(code) ? code : null;
  }

  /** Load saved language or detect */
  function getInitialLang() {
    return localStorage.getItem(STORAGE_KEY) || detectBrowserLang() || DEFAULT_LANG;
  }

  /** Apply a language to the entire page */
  function applyLang(code) {
    const t = TRANSLATIONS[code] || TRANSLATIONS[DEFAULT_LANG];
    currentLang = code;
    localStorage.setItem(STORAGE_KEY, code);

    // Set dir attribute for RTL support
    document.documentElement.lang = code;
    document.documentElement.dir = t.lang_dir || "ltr";

    // Apply all [data-i18n] elements
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (t[key] !== undefined) {
        el.innerHTML = t[key];
      }
    });

    // Apply [data-i18n-placeholder] elements
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (t[key] !== undefined) {
        el.placeholder = t[key];
      }
    });

    // Update lang switcher display
    updateLangSwitcherDisplay(code);
  }

  function updateLangSwitcherDisplay(code) {
    const cfg = LANG_CONFIG[code] || {};
    const btn = document.getElementById("lang-switcher-btn");
    if (btn) {
      btn.innerHTML = `
        <span>${cfg.flag || "🌐"}</span>
        <span>${cfg.native || code.toUpperCase()}</span>
        <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l5 5 5-5"/></svg>
      `;
    }
    // Mark active in dropdown
    document.querySelectorAll(".lang-dropdown-item").forEach(item => {
      item.classList.toggle("active", item.dataset.lang === code);
    });
  }

  function getCurrent() { return currentLang; }
  function getT(key) { return (TRANSLATIONS[currentLang] || TRANSLATIONS[DEFAULT_LANG])[key] || key; }

  return { applyLang, getInitialLang, detectBrowserLang, getCurrent, getT };
})();


/* ═══════════════════════════════════════════════
   2. LANGUAGE MODAL
═══════════════════════════════════════════════ */
const LangModal = (() => {
  function init() {
    const overlay = document.getElementById("lang-modal-overlay");
    if (!overlay) return;

    const saved = localStorage.getItem("du_lang");
    if (saved) {
      overlay.classList.add("hidden");
      I18N.applyLang(saved);
      return;
    }

    // Build modal options
    const optionsContainer = overlay.querySelector(".lang-options");
    const detected = I18N.detectBrowserLang();

    SUPPORTED_LANGS.forEach(code => {
      const cfg = LANG_CONFIG[code];
      const btn = document.createElement("button");
      btn.className = "lang-option-btn" + (code === detected ? " detected" : "");
      btn.dataset.lang = code;
      btn.innerHTML = `<span class="lang-flag">${cfg.flag}</span><span class="lang-name">${cfg.native}</span>`;
      if (code === detected) {
        btn.setAttribute("aria-label", `${cfg.native} (recommended)`);
      }
      btn.addEventListener("click", () => select(code, overlay));
      optionsContainer.appendChild(btn);
    });

    // Show modal
    overlay.classList.remove("hidden");
    requestAnimationFrame(() => overlay.classList.add("visible"));
  }

  function select(code, overlay) {
    I18N.applyLang(code);
    overlay.classList.remove("visible");
    setTimeout(() => overlay.classList.add("hidden"), 320);
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   3. NAVIGATION
═══════════════════════════════════════════════ */
const Nav = (() => {
  function init() {
    const nav = document.getElementById("nav");
    if (!nav) return;

    // Scroll effect
    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile toggle
    const toggle = document.getElementById("nav-toggle");
    const mobileMenu = document.getElementById("nav-mobile");
    if (toggle && mobileMenu) {
      toggle.addEventListener("click", () => {
        const open = toggle.classList.toggle("open");
        mobileMenu.classList.toggle("open", open);
        document.body.style.overflow = open ? "hidden" : "";
      });

      // Close on link click
      mobileMenu.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => {
          toggle.classList.remove("open");
          mobileMenu.classList.remove("open");
          document.body.style.overflow = "";
        });
      });
    }

    // Lang switcher dropdown
    const switcherBtn = document.getElementById("lang-switcher-btn");
    const dropdown = document.getElementById("lang-dropdown");
    if (switcherBtn && dropdown) {
      switcherBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = switcherBtn.classList.toggle("open");
        dropdown.classList.toggle("open", open);
      });

      // Dropdown items
      dropdown.querySelectorAll(".lang-dropdown-item").forEach(item => {
        item.addEventListener("click", () => {
          I18N.applyLang(item.dataset.lang);
          switcherBtn.classList.remove("open");
          dropdown.classList.remove("open");
        });
      });

      // Close on outside click
      document.addEventListener("click", () => {
        switcherBtn.classList.remove("open");
        dropdown.classList.remove("open");
      });
    }
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   4. SCROLL REVEAL (IntersectionObserver)
═══════════════════════════════════════════════ */
const ScrollReveal = (() => {
  function init() {
    if (!("IntersectionObserver" in window)) {
      // Fallback: reveal all immediately
      document.querySelectorAll(".reveal, .service-module, .workflow-step, .trust-card").forEach(el => {
        el.classList.add("revealed");
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    document.querySelectorAll(".reveal, .service-module, .workflow-step, .trust-card").forEach(el => {
      observer.observe(el);
    });
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   5. SERVICES — Scroll-reveal expand on enter viewport
═══════════════════════════════════════════════ */
const Services = (() => {
  function init() {
    const modules = document.querySelectorAll(".service-module");
    if (!modules.length) return;

    modules.forEach((mod, index) => {
      mod.style.setProperty("--reveal-delay", `${index * 110}ms`);
    });

    if (!("IntersectionObserver" in window)) {
      modules.forEach(mod => mod.classList.add("expanded"));
      return;
    }

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("expanded");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -12% 0px" });

    modules.forEach(mod => revealObserver.observe(mod));
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   6. GALLERY CAROUSEL
═══════════════════════════════════════════════ */
const Gallery = (() => {
  let current = 0;
  let total = 0;
  let autoTimer = null;
  const AUTO_INTERVAL = 4000;

  function init() {
    const slides = document.querySelectorAll(".gallery-slide");
    const dots = document.querySelectorAll(".gallery-dot");
    const prevBtn = document.getElementById("gallery-prev");
    const nextBtn = document.getElementById("gallery-next");
    total = slides.length;
    if (!total) return;

    function show(index) {
      current = (index + total) % total;
      slides.forEach((s, i) => {
        s.style.display = i === current ? "block" : "none";
      });
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    show(0);

    if (prevBtn) prevBtn.addEventListener("click", () => { resetAuto(); show(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", () => { resetAuto(); show(current + 1); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { resetAuto(); show(i); }));

    function startAuto() {
      autoTimer = setInterval(() => show(current + 1), AUTO_INTERVAL);
    }
    function resetAuto() {
      clearInterval(autoTimer);
      startAuto();
    }

    // Touch/swipe
    let touchStartX = 0;
    const carousel = document.querySelector(".gallery-carousel");
    if (carousel) {
      carousel.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      carousel.addEventListener("touchend", e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) { resetAuto(); show(current + (diff > 0 ? 1 : -1)); }
      }, { passive: true });
    }

    startAuto();
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   7. TESTIMONIALS CAROUSEL
═══════════════════════════════════════════════ */
const Testimonials = (() => {
  let current = 0;
  let total = 0;
  let perView = 3;
  let autoTimer = null;
  const AUTO_INTERVAL = 5500;

  function getPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function init() {
    const track = document.querySelector(".testimonials-track");
    const cards = document.querySelectorAll(".testimonial-card");
    total = cards.length;
    if (!total) return;

    function show(index) {
      perView = getPerView();
      const maxIndex = Math.max(0, total - perView);
      current = Math.min(Math.max(index, 0), maxIndex);
      const cardWidth = cards[0].offsetWidth + 24; // card width + gap
      track.style.transform = `translateX(-${current * cardWidth}px)`;
    }

    const prevBtn = document.getElementById("test-prev");
    const nextBtn = document.getElementById("test-next");
    if (prevBtn) prevBtn.addEventListener("click", () => { resetAuto(); show(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", () => { resetAuto(); show(current + 1); });

    function startAuto() {
      autoTimer = setInterval(() => {
        perView = getPerView();
        const maxIndex = Math.max(0, total - perView);
        show(current >= maxIndex ? 0 : current + 1);
      }, AUTO_INTERVAL);
    }
    function resetAuto() { clearInterval(autoTimer); startAuto(); }

    window.addEventListener("resize", () => show(current));
    show(0);
    startAuto();
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   8. FAQ ACCORDION
═══════════════════════════════════════════════ */
const FAQ = (() => {
  function init() {
    document.querySelectorAll(".faq-item").forEach(item => {
      const question = item.querySelector(".faq-question");
      if (!question) return;
      question.addEventListener("click", () => {
        // Close others
        document.querySelectorAll(".faq-item.open").forEach(open => {
          if (open !== item) open.classList.remove("open");
        });
        item.classList.toggle("open");
      });
    });
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   9. SERVICE MODALS & FORMS
═══════════════════════════════════════════════ */
const Modals = (() => {
  const WHATSAPP_NUMBER = DRAGON_UMRAH_WHATSAPP;
  const FORM_EMAIL = DRAGON_UMRAH_EMAIL;

  function open(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function close(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  function init() {
    // Open buttons
    document.querySelectorAll("[data-modal-open]").forEach(btn => {
      btn.addEventListener("click", () => open(btn.dataset.modalOpen));
    });

    // Close buttons & overlay click
    document.querySelectorAll(".modal-overlay").forEach(overlay => {
      const closeBtn = overlay.querySelector(".modal-close");
      if (closeBtn) closeBtn.addEventListener("click", () => close(overlay.id));
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) close(overlay.id);
      });
    });

    // ESC key
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay.open").forEach(m => close(m.id));
      }
    });

    // Form submission (FormSubmit.co)
    document.querySelectorAll(".service-form").forEach(form => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = form.querySelector(".form-submit-btn");
        const successMsg = form.nextElementSibling;
        if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }

        const data = new FormData(form);
        data.append("_captcha", "false");
        data.append("_subject", `Dragon Umrah Inquiry — ${data.get("_service") || "General"}`);

        try {
          const res = await fetch(`https://formsubmit.co/${FORM_EMAIL}`, {
            method: "POST",
            body: data,
            headers: { "Accept": "application/json" }
          });
          if (res.ok || res.status === 200) {
            if (successMsg) successMsg.classList.add("visible");
            form.reset();
            form.style.display = "none";
          } else {
            // Fallback: open WhatsApp
            openWhatsApp(buildWhatsAppMessage(data));
          }
        } catch {
          // Fallback: open WhatsApp
          openWhatsApp(buildWhatsAppMessage(data));
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = I18N.getT("form_submit"); }
        }
      });
    });
  }

  function buildWhatsAppMessage(data) {
    const lines = [];
    for (const [key, val] of data.entries()) {
      if (!key.startsWith("_") && val) lines.push(`${key}: ${val}`);
    }
    return lines.join("\n");
  }

  function openWhatsApp(message = "") {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  return { init, open, close };
})();


/* ═══════════════════════════════════════════════
   10. WHATSAPP LINKS
═══════════════════════════════════════════════ */
function initWhatsApp() {
  const WA_NUMBER = DRAGON_UMRAH_WHATSAPP;
  const WA_URL = `https://wa.me/${WA_NUMBER}`;

  document.querySelectorAll("[data-whatsapp]").forEach(el => {
    const msg = el.dataset.whatsapp || "";
    const url = msg ? `${WA_URL}?text=${encodeURIComponent(msg)}` : WA_URL;
    el.href = url;
    el.target = "_blank";
    el.rel = "noopener noreferrer";
  });
}


/* ═══════════════════════════════════════════════
   11. ORBIT KIT MODULE
═══════════════════════════════════════════════ */
const KitOrbit = (() => {
  const products = [
    { label: "Ready Meal",    file: "assets/images/ready-meal-box.png",        scale: 1.04 },
    { label: "Bath Towel",    file: "assets/images/disposable-bath-towel.png", scale: 1.03 },
    { label: "Folding Mat",   file: "assets/images/folding-mat.png",           scale: 1.06 },
    { label: "Blanket",       file: "assets/images/fleece-blanket.png",        scale: 1.08 },
    { label: "Travel Pillow", file: "assets/images/travel-pillow.png",         scale: 0.94 },
    { label: "Storage Bags",  file: "assets/images/storage-bags.png",          scale: 0.96 },
    { label: "Seat Cushion",  file: "assets/images/foldable-seat-cushion.png", scale: 0.98 },
    { label: "Ice Pack",      file: "assets/images/ice-pack.png",              scale: 0.56 },
    { label: "Toothbrush",    file: "assets/images/toothbrush-kit.png",        scale: 1.04 },
    { label: "Water Bottle",  file: "assets/images/water-bottle.png",          scale: 0.58 },
    { label: "Prayer Mat",    file: "assets/images/prayer-mat.png",            scale: 1.12 },
    { label: "Tasbih",        file: "assets/images/tasbih-beads.png",          scale: 1.08 },
    { label: "Umbrella",      file: "assets/images/folding-umbrella.png",      scale: 1.02 },
    { label: "Sleep Mask",    file: "assets/images/sleep-mask.png",            scale: 1.04 },
    { label: "Backpack",      file: "assets/images/travel-backpack.png",       scale: 1.12 },
    { label: "Mirror",        file: "assets/images/hand-mirror.png",           scale: 1.04 },
  ];

  function init() {
    const orbitEl = document.getElementById("kit-icon-orbit");
    const orbitTrack = document.querySelector(".kit-orbit-track");
    const centerVisual = document.querySelector(".kit-center-visual");
    if (!orbitEl || !orbitTrack || !centerVisual) return;

    const angleStep = 360 / products.length;
    const maxSpotlightScale = 2.4;
    const spotlightItems = [];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    products.forEach((product, index) => {
      const item = document.createElement("li");
      item.className = "kit-orbit-item";
      item.style.setProperty("--angle", `${angleStep * index}deg`);

      const shell = document.createElement("div");
      shell.className = "kit-icon-shell";
      shell.setAttribute("data-label", product.label);
      shell.style.setProperty("--icon-scale", product.scale);

      const img = document.createElement("img");
      img.src = product.file;
      img.alt = `${product.label} — Umrah kit item`;
      img.loading = "lazy";

      shell.appendChild(img);
      item.appendChild(shell);
      orbitEl.appendChild(item);
      spotlightItems.push(item);
    });

    function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

    function getHotspot() {
      const orbitRect = orbitTrack.getBoundingClientRect();
      const bagRect = centerVisual.getBoundingClientRect();
      return {
        x: bagRect.left + bagRect.width / 2,
        y: orbitRect.top + orbitRect.height * 0.16,
        radiusX: orbitRect.width * 0.17,
        radiusY: orbitRect.height * 0.12,
      };
    }

    function updateSpotlight() {
      const hotspot = getHotspot();
      spotlightItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (cx - hotspot.x) / hotspot.radiusX;
        const dy = (cy - hotspot.y) / hotspot.radiusY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const norm = clamp(1 - dist, 0, 1);
        const eased = 1 - Math.pow(1 - norm, 3);
        const scale = 1 + (maxSpotlightScale - 1) * eased;
        item.style.setProperty("--spotlight-scale", scale.toFixed(4));
      });
    }

    if (reduceMotion.matches) {
      spotlightItems.forEach(item => item.style.setProperty("--spotlight-scale", "1"));
    } else {
      const tick = () => { updateSpotlight(); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      window.addEventListener("resize", updateSpotlight);
      window.addEventListener("load", updateSpotlight);
    }
  }

  return { init };
})();


/* ═══════════════════════════════════════════════
   12. PARTNER STRIP — duplicate for infinite loop
═══════════════════════════════════════════════ */
function initPartnerStrip() {
  const strip = document.querySelector(".partners-strip");
  if (!strip) return;
  // Duplicate children for seamless loop
  const children = Array.from(strip.children);
  children.forEach(child => {
    strip.appendChild(child.cloneNode(true));
  });
}


/* ═══════════════════════════════════════════════
   13. SMOOTH ANCHOR SCROLLING
═══════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}


/* ═══════════════════════════════════════════════
   INIT — DOM Ready
═══════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  // Apply saved/detected language first (before modal)
  const initialLang = I18N.getInitialLang();
  I18N.applyLang(initialLang);

  // Init all modules
  LangModal.init();
  Nav.init();
  ScrollReveal.init();
  Services.init();
  Gallery.init();
  Testimonials.init();
  FAQ.init();
  Modals.init();
  KitOrbit.init();
  initPartnerStrip();
  initWhatsApp();
  initSmoothScroll();
});
