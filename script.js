const dom = {
  themeToggle: document.getElementById("themeToggle"),
  menuToggle: document.getElementById("menuToggle"),
  navMenu: document.getElementById("navMenu"),
  navLinks: document.querySelectorAll(".nav-link"),
  printResumeBtn: document.getElementById("printResumeBtn"),
  projectTabs: document.querySelectorAll("[data-project-filter]"),
  projectCards: document.querySelectorAll(".project-card"),
  resumeTabs: document.querySelectorAll("[data-resume-tab]"),
  resumeExperience: document.getElementById("resumeExperience"),
  resumeEducation: document.getElementById("resumeEducation"),
  copyEmailBtn: document.getElementById("copyEmailBtn"),
  contactForm: document.getElementById("contactForm"),
  formStatus: document.getElementById("formStatus"),
  footerYear: document.getElementById("footerYear")
};

function initTheme() {
  const saved = localStorage.getItem("portfolio-theme");
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("portfolio-theme", next);
}

function initMobileMenu() {
  dom.menuToggle.addEventListener("click", () => {
    const isOpen = dom.navMenu.classList.toggle("is-open");
    dom.menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  dom.navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      dom.navMenu.classList.remove("is-open");
      dom.menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  reveals.forEach((el) => observer.observe(el));
}

function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  if (!("IntersectionObserver" in window)) return;

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        dom.navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => spy.observe(section));
}

function initProjectFilters() {
  dom.projectTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.projectFilter;
      dom.projectTabs.forEach((t) => t.classList.toggle("is-active", t === tab));

      dom.projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });
}

function initResumeTabs() {
  dom.resumeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.resumeTab;
      dom.resumeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      dom.resumeExperience.classList.toggle("is-hidden", target !== "experience");
      dom.resumeEducation.classList.toggle("is-hidden", target !== "education");
    });
  });

  dom.printResumeBtn.addEventListener("click", () => {
    window.print();
  });
}

function initContactActions() {
  dom.copyEmailBtn.addEventListener("click", async () => {
    const email = dom.copyEmailBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      dom.copyEmailBtn.textContent = "Copied!";
    } catch {
      dom.copyEmailBtn.textContent = email;
    }
    window.setTimeout(() => {
      dom.copyEmailBtn.textContent = "Copy";
    }, 1800);
  });

  dom.contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = dom.contactForm.name.value.trim();
    const email = dom.contactForm.email.value.trim();
    const message = dom.contactForm.message.value.trim();

    dom.formStatus.classList.remove("is-error");

    if (!name || !email || !message) {
      dom.formStatus.classList.add("is-error");
      dom.formStatus.textContent = "Please fill in your name, email, and message.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      dom.formStatus.classList.add("is-error");
      dom.formStatus.textContent = "Please enter a valid email address.";
      return;
    }

    dom.formStatus.textContent = `Thanks, ${name}! Your message is ready — connect Formspree or Netlify Forms for live delivery.`;
    dom.contactForm.reset();
  });
}

function init() {
  initTheme();
  dom.themeToggle.addEventListener("click", toggleTheme);
  if (dom.footerYear) {
    dom.footerYear.textContent = String(new Date().getFullYear());
  }
  initMobileMenu();
  initScrollReveal();
  initScrollSpy();
  initProjectFilters();
  initResumeTabs();
  initContactActions();
}

init();
