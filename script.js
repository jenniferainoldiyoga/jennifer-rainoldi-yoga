import { translations, pricingGroups, regolamentoGroups, faqGroups } from "./data.js?v=20261225e";
import { getNested, renderAllPricingHTML, renderAllRegolamentoHTML, renderAllFaqHTML } from "./render.js?v=20261225e";

const STORAGE_KEY = "jay-lang";

function applyLanguage(lang) {
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const path = el.getAttribute("data-i18n");
    const value = getNested(translations[lang], path);
    if (value !== undefined) {
      el.textContent = value;
    }
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const path = el.getAttribute("data-i18n-html");
    const value = getNested(translations[lang], path);
    if (value !== undefined) {
      el.innerHTML = value;
    }
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const path = el.getAttribute("data-i18n-aria-label");
    const value = getNested(translations[lang], path);
    if (value !== undefined) {
      el.setAttribute("aria-label", value);
    }
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const path = el.getAttribute("data-i18n-alt");
    const value = getNested(translations[lang], path);
    if (value !== undefined) {
      el.setAttribute("alt", value);
    }
  });

  document.querySelectorAll("[data-i18n-list]").forEach((el) => {
    const path = el.getAttribute("data-i18n-list");
    const items = getNested(translations[lang], path);
    if (Array.isArray(items)) {
      el.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
    }
  });

  const pricingContainer = document.getElementById("pricing-groups");
  if (pricingContainer) {
    pricingContainer.innerHTML = renderAllPricingHTML(pricingGroups, lang);
    initPricingExpanders(pricingContainer);
  }

  const regolamentoContainer = document.getElementById("regolamento-groups");
  if (regolamentoContainer) {
    regolamentoContainer.innerHTML = renderAllRegolamentoHTML(regolamentoGroups, lang);
  }

  const faqContainer = document.getElementById("faq-groups");
  if (faqContainer) {
    faqContainer.innerHTML = renderAllFaqHTML(faqGroups, lang);
  }

  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  localStorage.setItem(STORAGE_KEY, lang);
}

function togglePricingCard(card) {
  const more = card.querySelector(".pricing-card-more");
  if (!more) return;
  const isExpanded = card.getAttribute("aria-expanded") === "true";
  card.setAttribute("aria-expanded", String(!isExpanded));
  card.classList.toggle("expanded", !isExpanded);
  more.hidden = isExpanded;
}

function initPricingExpanders(container) {
  container.querySelectorAll(".pricing-card--expandable").forEach((card) => {
    card.addEventListener("click", () => togglePricingCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        togglePricingCard(card);
      }
    });
  });
}

function toggleReveal(targetIds) {
  const targets = targetIds.map((id) => document.getElementById(id)).filter(Boolean);
  if (targets.length === 0) return;
  const wasHidden = targets[0].hidden;
  targets.forEach((target) => {
    target.hidden = !wasHidden;
  });
  const groupKey = targetIds.join(" ");
  document.querySelectorAll(`[data-reveal="${groupKey}"]`).forEach((trigger) => {
    trigger.setAttribute("aria-expanded", String(wasHidden));
  });
  if (wasHidden) {
    targets.forEach((target) => {
      target.classList.add("reveal-fade");
      target.addEventListener("animationend", () => target.classList.remove("reveal-fade"), { once: true });
    });
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    targets[0].scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }
}

function initRevealToggles() {
  document.querySelectorAll("[data-reveal]").forEach((trigger) => {
    const targetIds = trigger.getAttribute("data-reveal").split(/\s+/).filter(Boolean);
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      toggleReveal(targetIds);
    });
  });
}

function initLanguageToggle() {
  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });
}

function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

const POPUP_STORAGE_KEY = "jay-popup-openday-2027-dismissed";
const POPUP_LAST_DAY = new Date("2027-01-10T00:00:00");

function initPopup() {
  const overlay = document.getElementById("popup-overlay");
  const closeBtn = document.getElementById("popup-close");
  const ctaLink = document.getElementById("popup-cta");
  if (!overlay || !closeBtn || !ctaLink) return;
  if (new Date() >= POPUP_LAST_DAY) return;

  function openPopup() {
    overlay.classList.add("popup-visible");
  }

  function closePopup() {
    overlay.classList.remove("popup-visible");
    try {
      sessionStorage.setItem(POPUP_STORAGE_KEY, "1");
    } catch (error) {
      // sessionStorage unavailable (e.g. private browsing) — popup will just reopen next load
    }
  }

  closeBtn.addEventListener("click", closePopup);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closePopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopup();
  });
  ctaLink.addEventListener("click", closePopup);

  let alreadyShown = false;
  try {
    alreadyShown = sessionStorage.getItem(POPUP_STORAGE_KEY) === "1";
  } catch (error) {
    // sessionStorage unavailable — treat as not yet shown
  }
  if (!alreadyShown) {
    setTimeout(openPopup, 1200);
  }
}

function init() {
  const savedLang = localStorage.getItem(STORAGE_KEY);
  const initialLang = savedLang === "en" ? "en" : "it";
  initLanguageToggle();
  initMobileNav();
  initRevealToggles();
  initPopup();
  applyLanguage(initialLang);
}

document.addEventListener("DOMContentLoaded", init);
