import { buildPipe, buildPump, buildTank, mountProductViewer } from "./tank-view.js";

const setupTabs = (root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];

  const select = (id) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.tab === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== id;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => select(tab.dataset.tab));
  });
};

document.querySelectorAll("[data-tabs]").forEach(setupTabs);

const productBackdrop = document.querySelector("#tank-backdrop");

const bindProduct = (panel, stage, createModel) => {
  const view = mountProductViewer({
    canvas: stage.querySelector("canvas"),
    stage,
    backdrop: productBackdrop,
    closeButton: stage.querySelector(".tank-close"),
    hint: stage.querySelector(".tank-hint"),
    createModel,
  });
  const sync = () => {
    const active = !panel.hidden;
    if (!active) view.close();
    view.setActive(active);
  };
  sync();
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
};

bindProduct(document.querySelector("#panel-tank"), document.querySelector("#tank-stage"), buildTank);
bindProduct(document.querySelector("#panel-pipe"), document.querySelector("#pipe-stage"), buildPipe);
bindProduct(document.querySelector("#panel-pump"), document.querySelector("#pump-stage"), buildPump);

const closeMenu = () => {
  const menu = document.querySelector(".nav-links");
  const toggle = document.querySelector(".nav-toggle");
  menu.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
};

document.querySelector(".nav-toggle").addEventListener("click", () => {
  const menu = document.querySelector(".nav-links");
  const toggle = document.querySelector(".nav-toggle");
  const open = menu.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
});

const navLinks = [...document.querySelectorAll(".nav-links a")];

navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

const sections = [...document.querySelectorAll("[data-nav]")];

const setCurrent = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle("is-current", link.getAttribute("href") === `#${id}`);
  });
};

const markCurrent = () => {
  const line = 96;
  let current = "top";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top - line <= 0) current = section.dataset.nav;
  });
  setCurrent(current);
  document.querySelector(".nav").classList.toggle("is-scrolled", window.scrollY > 12);
};

markCurrent();
document.addEventListener("scroll", markCurrent, { passive: true });

document.querySelectorAll(".faq-item button").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const willOpen = !item.classList.contains("is-open");
    document.querySelectorAll(".faq-item").forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector("button").setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

document.querySelector("#lead").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector(".form-note").hidden = false;
});

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduced) {
  document.documentElement.classList.add("motion");
  const revealables = document.querySelectorAll(
    ".products .split-head, .case-grid, .about-grid, .faq-grid, .contact-grid"
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );
  revealables.forEach((el) => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
}

const counters = document.querySelectorAll("[data-count]");

const writeCount = (el, value) => {
  el.textContent = String(value).padStart(2, "0");
};

if (reduced) {
  counters.forEach((el) => writeCount(el, el.dataset.count));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        observer.unobserve(el);
        const target = Number(el.dataset.count);
        const started = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - started) / 800);
          const eased = 1 - (1 - progress) ** 3;
          writeCount(el, Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => observer.observe(el));
}

