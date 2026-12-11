// Theme switcher (initial theme resolved by inline script in <head>)
const themeToggle = document.getElementById("theme-toggle");
const themeIconMoon = document.getElementById("theme-icon-moon");
const themeIconSun = document.getElementById("theme-icon-sun");

function syncThemeToggle() {
  const isDark = document.documentElement.dataset.theme === "dark";
  themeIconMoon.hidden = isDark;
  themeIconSun.hidden = !isDark;
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

let themeSwitchTimer = null;
function applyTheme(next) {
  document.documentElement.classList.add("theme-switching");
  document.documentElement.dataset.theme = next;
  clearTimeout(themeSwitchTimer);
  themeSwitchTimer = setTimeout(() => {
    document.documentElement.classList.remove("theme-switching");
  }, 500);
}

themeToggle.addEventListener("click", () => {
  const next =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("theme", next);
  } catch (e) {}
  syncThemeToggle();
});
syncThemeToggle();

// Follow OS changes only until the visitor picks a theme manually
try {
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) => {
      if (!localStorage.getItem("theme")) {
        applyTheme(e.matches ? "dark" : "light");
        syncThemeToggle();
      }
    });
} catch (e) {}

// Mobile nav: button only appears at small widths (JS reveals it, so no-JS keeps nav visible)
const navToggle = document.getElementById("nav-toggle");
const railNav = document.getElementById("rail-nav");
const smallNavQuery = window.matchMedia("(max-width: 1023px)");
let navOpen = false;

function syncMobileNav() {
  navToggle.hidden = !smallNavQuery.matches;
  railNav.classList.toggle("collapsed", smallNavQuery.matches && !navOpen);
  navToggle.setAttribute("aria-expanded", String(navOpen));
}

navToggle.addEventListener("click", () => {
  navOpen = !navOpen;
  syncMobileNav();
});
railNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navOpen = false;
    syncMobileNav();
  });
});
document.addEventListener("click", (e) => {
  if (
    navOpen &&
    !railNav.contains(e.target) &&
    !navToggle.contains(e.target)
  ) {
    navOpen = false;
    syncMobileNav();
  }
});
smallNavQuery.addEventListener("change", () => {
  navOpen = false;
  syncMobileNav();
});
syncMobileNav();

// Auto-hide fixed header buttons and manage Back-to-Top
let lastScrollY = null;
let headerTicking = false;
const backToTop = document.getElementById("back-to-top");

function syncHeaderVisibility() {
  const y = window.scrollY;
  const isFirstSync = lastScrollY === null;
  if (!isFirstSync && (y < 10 || y < lastScrollY - 5)) {
    document.body.classList.remove("header-hidden");
  } else if (!isFirstSync && y > lastScrollY + 5 && y > 120) {
    document.body.classList.add("header-hidden");
    if (navOpen) {
      navOpen = false;
      syncMobileNav();
    }
  }

  // Back to Top button logic (show after scrolling down 300px)
  if (backToTop) {
    backToTop.classList.toggle("is-visible", y > 300);
  }

  lastScrollY = y;
  headerTicking = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!headerTicking) {
      headerTicking = true;
      requestAnimationFrame(syncHeaderVisibility);
    }
  },
  { passive: true }
);
// First sync runs in a frame callback, after the browser's own layout pass,
// so its scroll read cannot force a reflow
requestAnimationFrame(syncHeaderVisibility);

// Back to top click behavior
if (backToTop) {
  backToTop.addEventListener("click", () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    window.scrollTo({
      top: 0,
      behavior: reduceMotion.matches ? "auto" : "smooth",
    });
  });
}
// Keyboard focus must never land on invisible buttons
document.addEventListener("focusin", (e) => {
  if (
    e.target === themeToggle ||
    e.target === navToggle
  ) {
    document.body.classList.remove("header-hidden");
  }
});

// Scroll-spy: highlight the nav link for the section currently in view
const spyLinks = new Map(
  [...railNav.querySelectorAll('a[href^="#"]')].map((link) => [
    link.getAttribute("href").slice(1),
    link,
  ])
);
function setActiveSection(id) {
  spyLinks.forEach((link, sectionId) => {
    const isActive = sectionId === id;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveSection(entry.target.id);
    });
  },
  { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
);
spyLinks.forEach((_, id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

// Contact confirmation dialog: notify where the action leads, ask Continue/Cancel
const contactDialog = document.getElementById("contact-dialog");
const contactDialogText = document.getElementById("contact-dialog-text");
const contactDialogTitle = document.getElementById("contact-dialog-title");
const contactDialogProceed = document.getElementById("contact-dialog-proceed");
const contactDialogCancel = document.getElementById("contact-dialog-cancel");
let pendingHref = null;
let pendingFromForm = false;
let pendingNewTab = false;

function askBeforeContact(text, href, fromForm = false, newTab = false) {
  contactDialogTitle.textContent = newTab
    ? "Open in a new tab?"
    : "Open your email app?";
  contactDialogText.textContent = text;
  pendingHref = href;
  pendingFromForm = fromForm;
  pendingNewTab = newTab;
  contactDialog.showModal();
}

contactDialogCancel.addEventListener("click", () => {
  contactDialog.close();
});

contactDialogProceed.addEventListener("click", () => {
  const href = pendingHref;
  const fromForm = pendingFromForm;
  const newTab = pendingNewTab;
  pendingHref = null;
  pendingFromForm = false;
  pendingNewTab = false;
  contactDialog.close();
  if (fromForm) {
    const feedback = document.getElementById("form-feedback");
    feedback.textContent =
      "Your email app is opening. If nothing happens, email adhikarisimon8000@gmail.com.";
    feedback.classList.add("success");
  }
  if (!href) return;
  if (newTab) window.open(href, "_blank", "noopener");
  else window.location.href = href;
});

// Close when clicking the backdrop outside the dialog box
contactDialog.addEventListener("click", (e) => {
  const rect = contactDialog.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  ) {
    contactDialog.close();
  }
});

// Embedded video previews: open YouTube embed in a dialog instead of a new tab
const videoDialog = document.getElementById("video-dialog");
const videoFrame = document.getElementById("video-frame");
const videoDialogClose = document.getElementById("video-dialog-close");

document.querySelectorAll("[data-video-id]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const id = link.dataset.videoId;
    if (videoFrame.dataset.warmId !== id) {
      videoFrame.dataset.warmId = id;
      videoFrame.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    }
    videoDialog.showModal();
  });
});

videoDialogClose.addEventListener("click", () => {
  videoDialog.close();
});

// Stop playback when the dialog closes (button, Esc, or backdrop)
videoDialog.addEventListener("close", () => {
  videoFrame.src = "about:blank";
  delete videoFrame.dataset.warmId;
});

// Hover/focus preconnect: prerender-style warming for link destinations
const prefetchedOrigins = new Set();

function preconnectOrigin(href) {
  try {
    const { origin } = new URL(href);
    if (origin === location.origin || prefetchedOrigins.has(origin)) return;
    prefetchedOrigins.add(origin);
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = origin;
    document.head.appendChild(link);
  } catch {}
}

function warmLink(e) {
  const link = e.target.closest("a[href]");
  if (link) preconnectOrigin(link.href);
}

document.addEventListener("mouseover", warmLink, { passive: true });
document.addEventListener("focusin", warmLink);

// Warm the embedded player on Preview hover/focus so clicks open instantly
document.querySelectorAll("[data-video-id]").forEach((link) => {
  const warm = () => {
    const id = link.dataset.videoId;
    if (videoFrame.dataset.warmId === id) return;
    videoFrame.dataset.warmId = id;
    videoFrame.src = `https://www.youtube.com/embed/${id}`;
  };
  link.addEventListener("mouseenter", warm);
  link.addEventListener("focus", warm);
});

// Close when clicking the backdrop outside the dialog box
videoDialog.addEventListener("click", (e) => {
  const rect = videoDialog.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  ) {
    videoDialog.close();
  }
});

// Every mailto (contact) link asks first
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="mailto:"]');
  if (!link) return;
  e.preventDefault();
  const address = link.getAttribute("href").slice("mailto:".length).split("?")[0];
  askBeforeContact(
    `Your email app will open, addressed to ${address}.`,
    link.href
  );
});

// Social buttons ask first too: notify the site + new tab before opening
document.querySelectorAll('.rail-socials a[target="_blank"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const url = new URL(link.href);
    const platform =
      {
        "github.com": "GitHub",
        "www.linkedin.com": "LinkedIn",
        "www.instagram.com": "Instagram",
        "www.facebook.com": "Facebook",
      }[url.hostname] || url.hostname;
    askBeforeContact(
      `This opens ${platform} in a new tab.`,
      link.href,
      false,
      true
    );
  });
});

// Every other external link (opens in a new tab) asks first too, naming its destination
// Exception: embedded video previews ([data-video-id]) open the video dialog instead
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[target="_blank"]');
  if (!link || link.closest(".rail-socials") || link.hasAttribute("data-video-id")) return;
  e.preventDefault();
  const url = new URL(link.href);
  const label = (link.getAttribute("aria-label") || link.innerText || "")
    .replace(/\s*\(opens in new tab\)\.?$/i, "")
    .trim();
  askBeforeContact(
    `This opens ${label} in a new tab (${url.hostname}).`,
    link.href,
    false,
    true
  );
});

// Contact Form Validation
const contactForm = document.getElementById("contact-form");
const feedbackElement = document.getElementById("form-feedback");

function setFieldError(field, message) {
  const errorEl = document.getElementById(`${field.id}-error`);
  field.setAttribute("aria-invalid", "true");
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function clearFieldError(field) {
  const errorEl = document.getElementById(`${field.id}-error`);
  field.removeAttribute("aria-invalid");
  errorEl.textContent = "";
  errorEl.hidden = true;
}

const fields = {
  name: contactForm.elements.namedItem("name"),
  email: contactForm.elements.namedItem("email"),
  message: contactForm.elements.namedItem("message"),
};

const errorMessages = {
  name: {
    valueMissing: "Enter your name.",
    tooShort: "Enter your full name.",
    tooLong: "Keep your name under 100 characters.",
  },
  email: {
    valueMissing: "Enter your email address.",
    typeMismatch: "Enter a valid email address, like you@example.com.",
    tooLong: "That email address is too long.",
  },
  message: {
    valueMissing: "Write a message.",
    tooShort: "Write a little more (at least 10 characters).",
    tooLong: "Keep your message under 2000 characters.",
  },
};

// Validate the trimmed value, so padding a short value with spaces cannot pass minlength
const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function validateField(field) {
  const messages = errorMessages[field.name];
  const value = field.value.trim();
  if (!value) return messages.valueMissing;
  if (field.type === "email" && !EMAIL_PATTERN.test(value))
    return messages.typeMismatch;
  if (field.minLength > 0 && value.length < field.minLength)
    return messages.tooShort;
  if (field.maxLength > 0 && value.length > field.maxLength)
    return messages.tooLong;
  return "";
}

function showFieldError(field) {
  const message = validateField(field);
  if (message) setFieldError(field, message);
  else clearFieldError(field);
  return !message;
}

// Grow/shrink the message box to fit its text (width stays fixed; drag-resize is off)
function autoGrowMessage() {
  const message = fields.message;
  message.style.height = "auto";
  message.style.height = `${message.scrollHeight}px`;
}

fields.message.addEventListener("input", autoGrowMessage);
window.addEventListener("resize", autoGrowMessage);
autoGrowMessage();

Object.values(fields).forEach((field) => {
  field.addEventListener("blur", () => {
    if (field.value.trim() || field.getAttribute("aria-invalid") === "true") {
      showFieldError(field);
    }
  });
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") showFieldError(field);
  });
});

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();

  Object.values(fields).forEach(clearFieldError);
  feedbackElement.className = "form-feedback";
  feedbackElement.textContent = "";

  let firstInvalid = null;
  for (const field of Object.values(fields)) {
    if (!showFieldError(field)) firstInvalid ??= field;
  }

  if (firstInvalid) {
    feedbackElement.textContent =
      "Fix the highlighted fields, then try again.";
    feedbackElement.classList.add("error");
    firstInvalid.focus();
    return;
  }

  // Static site: no backend, so hand the composed message to the visitor's mail client.
  // Values stay in the form in case no mail app opens.
  const name = fields.name.value.trim();
  const email = fields.email.value.trim();
  const message = fields.message.value.trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} <${email}>`);
  askBeforeContact(
    "Your email app will open with your message, addressed to adhikarisimon8000@gmail.com.",
    `mailto:adhikarisimon8000@gmail.com?subject=${subject}&body=${body}`,
    true
  );
});

// Scroll reveal: sections fade/slide in once (skipped for reduced motion / no IO)
if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  // Sections already near the viewport at load stay visible immediately (no hidden flash).
  // The observer supplies positions, so setup needs no layout read (no forced reflow).
  let hasScrolled = false;
  window.addEventListener(
    "scroll",
    () => {
      hasScrolled = true;
    },
    { once: true, passive: true }
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        if (
          !hasScrolled &&
          entry.boundingClientRect.top < window.innerHeight * 0.9
        ) {
          entry.target.classList.remove("will-reveal");
          return;
        }
        entry.target.classList.add("inview");
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
  );
  const sections = [...document.querySelectorAll(".section")];
  sections.forEach((el, i) => {
    el.classList.add("will-reveal");
    el.style.transitionDelay = `${(i % 3) * 70}ms`;
    revealObserver.observe(el);
  });
}

// Footer year
document.getElementById("footer-year").textContent = new Date().getFullYear();
