/* ==========================================================
   main.js - central config, shared header/footer, WhatsApp,
   image fallbacks, scroll reveal, liquid glass, contact form.
   EDIT THE CONFIG BELOW. Everything else updates automatically.
   ========================================================== */
const CONFIG = {
  name: "Shop Name", // PLACEHOLDER
  tagline: "Good things for everyday life", // PLACEHOLDER
  description: "A friendly local shop with quality products at fair prices.", // PLACEHOLDER
  whatsapp: "237679145342", // PLACEHOLDER: country code + number, digits only
  phone: "+237 679 145 342", // PLACEHOLDER
  email: "bennybarrett346@gmail.com", // PLACEHOLDER
  address: "Street name, Neighbourhood, City", // PLACEHOLDER
  currency: "FCFA",
  apiUrl: "/api/contact", // Contact form endpoint (see server/server.js).
  hours: [ // PLACEHOLDER
    ["Monday - Friday", "8:00 - 18:00"],
    ["Saturday", "9:00 - 17:00"],
    ["Sunday", "Closed"]
  ],
  social: {
    Instagram: "#",
    Facebook: "#",
    TikTok: "#" // PLACEHOLDER: replace "#" with your page URLs.
  }
};

document.documentElement.classList.add("js");

/* ---------- helpers ---------- */
const esc = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[character]));
const formatPrice = amount =>
  new Intl.NumberFormat("en-US").format(amount) + " " + CONFIG.currency;

/** Only allow safe link targets from CONFIG (blocks javascript: URLs). */
const safeUrl = url =>
  /^(https?:\/\/|mailto:|tel:|#)/i.test(String(url).trim())
    ? String(url).trim()
    : "#";

/** Reusable WhatsApp link builder. */
function waLink(message) {
  const number = String(CONFIG.whatsapp || "").replace(/\D/g, "");
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
}

/** Standard order message for a product. */
function productMessage(p) {
  return "Hello! I'm interested in buying " + p.name + " for " + formatPrice(p.price) + ". Is it currently available?";
}

/** Inline SVG placeholder used when an image file is missing. */
function placeholder(label, seed) {
  const h = [35, 230, 260, 190][(seed || 0) % 4];
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'><defs>" +
    "<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0' stop-color='hsl(" + h + " 65% 36%)'/>" +
    "<stop offset='1' stop-color='hsl(" + (h + 50) + " 55% 16%)'/>" +
    "</linearGradient></defs>" +
    "<rect width='800' height='600' fill='url(#g)'/>" +
    "<circle cx='640' cy='130' r='130' fill='white' fill-opacity='.08'/>" +
    "<text x='400' y='315' fill='white' fill-opacity='.85' font-family='sans-serif' " +
    "font-size='40' text-anchor='middle'>" + esc(label) + "</text></svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/** Swap a broken image (one that has data-ph="label") for a placeholder. */
function fallback(img) {
  if (img.dataset.ph === undefined || img.dataset.fb) return;
  img.dataset.fb = "1";
  img.src = placeholder(img.dataset.ph, img.alt.length);
}

document.addEventListener("error", event => {
  if (event.target.tagName === "IMG") fallback(event.target);
}, true);

/** Catch images that failed before this script ran. */
function fixImages(root) {
  (root || document).querySelectorAll("img[data-ph]").forEach(img => {
    if (img.complete && img.naturalWidth === 0 && !img.src.startsWith("data:")) fallback(img);
  });
}

/* ---------- icons ---------- */
const ICONS = {
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
  wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1112 20.5a8.5 8.5 0 01-4-1z"/><path d="M9 8.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .7a3.5 3.5 0 01-1.7-1.7l.7-1-1-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const icon = n => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>";

/* ---------- shared header + footer ---------- */
function buildChrome() {
  const page = location.pathname.split("/").pop() || "index.html";
  const nav = [
    ["Home", "index.html"],
    ["Products", "products.html"],
    ["About", "about.html"],
    ["Contact", "contact.html"]
  ];
  const n = esc(CONFIG.name);

  /* Shared navigation and footer content are generated from CONFIG. */
  document.getElementById("site-header").innerHTML =
    '<div class="container nav">' +
      '<a class="logo" href="index.html" aria-label="' + n + ' home">' +
        '<span class="logo-mark">' + esc(CONFIG.name[0]) + "</span>" +
        "<span>" + n + "</span>" +
      "</a>" +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="nav-links" ' +
        'aria-label="Open menu"><span></span><span></span><span></span></button>' +
      '<ul id="nav-links" class="nav-links">' +
        nav.map(link =>
          '<li><a href="' + link[1] + '"' +
          (link[1] === page ? ' aria-current="page"' : "") +
          ">" + link[0] + "</a></li>"
        ).join("") +
        '<li><a class="btn btn-primary" data-wa href="#">WhatsApp</a></li>' +
      "</ul>" +
    "</div>";

  document.getElementById("site-footer").innerHTML =
    '<div class="container foot">' +
      "<div>" +
        '<a class="logo" href="index.html">' +
          '<span class="logo-mark">' + esc(CONFIG.name[0]) + "</span>" +
          "<span>" + n + "</span>" +
        "</a>" +
        '<p class="foot-desc">' + esc(CONFIG.description) + "</p>" +
        '<ul class="social">' +
          Object.entries(CONFIG.social).map(([name, url]) =>
            '<li><a href="' + esc(safeUrl(url)) +
            '" target="_blank" rel="noopener noreferrer">' + esc(name) + "</a></li>"
          ).join("") +
        "</ul>" +
      "</div>" +
      "<div><h3>Quick links</h3><ul>" +
        nav.map(link => '<li><a href="' + link[1] + '">' + link[0] + "</a></li>").join("") +
      "</ul></div>" +
      "<div><h3>Contact</h3><ul>" +
        "<li>" + esc(CONFIG.address) + "</li>" +
        '<li><a data-tel href="#">' + esc(CONFIG.phone) + "</a></li>" +
        '<li><a href="mailto:' + esc(CONFIG.email) + '">' + esc(CONFIG.email) + "</a></li>" +
        '<li><a data-wa href="#">Chat on WhatsApp</a></li>' +
      "</ul></div>" +
      "<div><h3>Opening hours</h3><ul>" +
        CONFIG.hours.map(hours =>
          "<li><p>" + esc(hours[0]) + ": " + esc(hours[1]) + "</p></li>"
        ).join("") +
      "</ul></div>" +
    "</div>" +
    '<div class="container copy">&copy; ' + new Date().getFullYear() +
      " " + n + ". All rights reserved.</div>";

  /* floating WhatsApp button */
  const f = document.createElement("a");
  f.className = "wa-float";
  f.setAttribute("data-wa", "");
  f.setAttribute("aria-label", "Chat on WhatsApp");
  f.href = "#";
  f.innerHTML = icon("wa");
  document.body.appendChild(f);

  /* mobile menu */
  const btn = document.querySelector(".nav-toggle");
  const list = document.getElementById("nav-links");
  const setMenu = open => {
    list.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setMenu(!list.classList.contains("open")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
  });
  list.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
}

/* ---------- liquid glass: real bending of what scrolls under the menu ----------
   Progressive enhancement. Every browser gets the frosted glass menu from the CSS.
   Chromium browsers on capable devices also get an SVG displacement filter that
   refracts the content passing under the menu's edges. It is switched on only if:
     - the browser is Chromium (the only engine that supports it),
     - the device is not low-end (4+ CPU cores and 4+ GB RAM when the browser reports them),
     - a quick frame-rate test at load stays near 60 fps,
   and it switches itself off for the rest of the visit if scrolling ever drops below ~40 fps. */
function initLiquidGlass() {
  const nav = document.querySelector(".nav");
  if (!nav || !/Chrome\/\d+/.test(navigator.userAgent)) return;
  try {
    if (sessionStorage.getItem("lg-off") === "1") return;
  } catch (e) {
    // Continue with the default glass if session storage is blocked.
  }
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
  if ((navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 4) return;

  const median = values => values.slice().sort((a, b) => a - b)[values.length >> 1];
  const html = document.documentElement;

  /* The displacement map is neutral in the middle and bends only the outer 22px. */
  const ramp = (axis, len) => {
    const edge = Math.min(0.5, 22 / len).toFixed(4);
    const isHorizontal = axis === "x";
    const low = isHorizontal ? "rgb(24,0,0)" : "rgb(0,24,0)";
    const middle = isHorizontal ? "rgb(128,0,0)" : "rgb(0,128,0)";
    const high = isHorizontal ? "rgb(232,0,0)" : "rgb(0,232,0)";
    const endX = isHorizontal ? 1 : 0;
    const endY = isHorizontal ? 0 : 1;
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' " +
      "preserveAspectRatio='none'><defs>" +
      "<linearGradient id='g' x1='0' y1='0' x2='" + endX + "' y2='" + endY + "'>" +
      "<stop offset='0' stop-color='" + low + "'/>" +
      "<stop offset='" + edge + "' stop-color='" + middle + "'/>" +
      "<stop offset='" + (1 - edge) + "' stop-color='" + middle + "'/>" +
      "<stop offset='1' stop-color='" + high + "'/>" +
      "</linearGradient></defs>" +
      "<rect width='100' height='100' fill='url(#g)'/></svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  };

  const wrap = document.createElement("div");
  wrap.innerHTML =
    '<svg class="lg-defs" width="0" height="0" aria-hidden="true" focusable="false">' +
      '<filter id="lg-refract" filterUnits="userSpaceOnUse" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">' +
        '<feImage id="lg-x" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="mx"/>' +
        '<feImage id="lg-y" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="my"/>' +
        '<feBlend in="mx" in2="my" mode="screen" result="map"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="36" ' +
          'xChannelSelector="R" yChannelSelector="G"/>' +
      "</filter>" +
    "</svg>";
  const defs = wrap.firstChild;
  const filter = defs.querySelector("filter");
  const fx = defs.querySelector("#lg-x");
  const fy = defs.querySelector("#lg-y");

  let lastW = 0, lastH = 0;
  const size = () => {
    const rect = nav.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (!width || !height || (width === lastW && height === lastH)) return;
    lastW = width;
    lastH = height;
    [filter, fx, fy].forEach(element => {
      element.setAttribute("width", width);
      element.setAttribute("height", height);
    });
    fx.setAttribute("href", ramp("x", width));
    fy.setAttribute("href", ramp("y", height));
  };

  /* Enable refraction only when an initial frame-rate sample is smooth enough. */
  const deltas = [];
  let last = 0;
  (function probe(now) {
    if (last) deltas.push(now - last);
    last = now;
    if (deltas.length < 40) return requestAnimationFrame(probe);
    if (median(deltas) > 20) return;

    document.body.appendChild(defs);
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(nav);
    html.classList.add("lg-on");
    watchScroll();
  })(performance.now());

  /* Turn off refraction for this visit if actual scrolling becomes slow. */
  function watchScroll() {
    let samples = [];
    let previous = 0;
    let busy = false;
    let lastScroll = 0;
    let decided = false;
    const loop = now => {
      if (now - lastScroll > 150) {
        busy = false;
        previous = 0;
        return;
      }
      if (previous) samples.push(now - previous);
      previous = now;
      if (samples.length >= 45) {
        decided = true;
        if (median(samples) > 25) {
          html.classList.remove("lg-on");
          try {
            sessionStorage.setItem("lg-off", "1");
          } catch (e) {
            // The effect is already disabled for this page view.
          }
        }
        return;
      }
      requestAnimationFrame(loop);
    };
    addEventListener("scroll", () => {
      lastScroll = performance.now();
      if (!busy && !decided) {
        busy = true;
        requestAnimationFrame(loop);
      }
    }, { passive: true });
  }
}

/* ---------- bind config values into the page ---------- */
function bindConfig() {
  document.querySelectorAll("[data-cfg]").forEach(el => {
    el.textContent = CONFIG[el.dataset.cfg];
  });
  document.querySelectorAll(".logo-mark:empty").forEach(el => {
    el.textContent = CONFIG.name[0];
  });
  document.querySelectorAll("[data-wa]:not([target])").forEach(link => {
    link.href = waLink("Hello! I'd like to ask about your products.");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  document.querySelectorAll("[data-tel]").forEach(link => {
    link.href = "tel:" + CONFIG.phone.replace(/[^\d+]/g, "");
  });
  document.querySelectorAll("[data-icon]").forEach(element => {
    element.innerHTML = icon(element.dataset.icon);
  });
  document.title = document.body.dataset.title + " | " + CONFIG.name;
}

/* ---------- scroll reveal (call again after rendering new content) ---------- */
let revealObserver;
function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(element => element.classList.add("in"));
    return;
  }

  revealObserver = revealObserver || new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal:not(.in)").forEach(el => revealObserver.observe(el));
}

/* ---------- contact page ---------- */
function initContact() {
  const info = document.getElementById("contact-info");
  if (!info) return;

  /* Fill the shared contact details from the site configuration. */
  info.innerHTML =
    '<li><span class="icon">' + icon("phone") + "</span>" +
      "<div>Phone<br><a data-tel href=\"#\">" + esc(CONFIG.phone) + "</a></div></li>" +
    '<li><span class="icon">' + icon("wa") + "</span>" +
      '<div>WhatsApp<br><a data-wa href="#">Message us</a></div></li>' +
    '<li><span class="icon">' + icon("mail") + "</span>" +
      '<div>Email<br><a href="mailto:' + esc(CONFIG.email) + '">' + esc(CONFIG.email) + "</a></div></li>" +
    '<li><span class="icon">' + icon("pin") + "</span>" +
      "<div>Address<br>" + esc(CONFIG.address) + "</div></li>";

  document.getElementById("contact-hours").innerHTML = CONFIG.hours
    .map(hours => "<li><span>" + esc(hours[0]) + "</span><span>" + esc(hours[1]) + "</span></li>")
    .join("");
  bindConfig();

  /* Keep form validation messages next to their fields and focus the first error. */
  const form = document.getElementById("contact-form");
  const rules = {
    name: v => v.trim().length < 2 ? "Enter your name." : "",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address, like name@example.com.",
    phone: v => v && !/^\+?[\d\s()-]{7,}$/.test(v) ? "Enter a valid phone number, or leave this empty." : "",
    message: v => v.trim().length < 10 ? "Write at least 10 characters." : ""
  };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let first = null;
    Object.keys(rules).forEach(key => {
      const field = form.elements[key];
      const message = rules[key](field.value);
      const errorId = key === "message" ? "msg" : key;
      document.getElementById("e-" + errorId).textContent = message;
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (message && !first) first = field;
    });
    if (first) return first.focus();

    /* Send valid contact details either to WhatsApp or to the shop server. */
    const d = Object.fromEntries(new FormData(form));
    const body = d.message + "\n\nName: " + d.name + "\nEmail: " + d.email + (d.phone ? "\nPhone: " + d.phone : "");
    const btn = e.submitter || form.querySelector("button[value=send]");
    if (btn.value === "wa") {
      window.open(waLink(body), "_blank", "noopener,noreferrer");
      return;
    }

    const status = document.getElementById("form-status");
    btn.disabled = true;
    status.className = "status";
    status.textContent = "Sending...";
    try {
      const response = await fetch(CONFIG.apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Your message could not be sent.");
      }

      form.reset();
      status.classList.add("ok");
      status.textContent = "Message sent. The shop will reply to " + d.email + " soon.";
    } catch (err) {
      status.classList.add("bad");
      const message = err instanceof TypeError
        ? "Could not reach the server."
        : err.message;
      status.textContent = message + " You can send it on WhatsApp instead.";
    } finally {
      btn.disabled = false;
    }
  });
}

/* Initialize the shared site chrome and page-specific enhancements. */
buildChrome();
bindConfig();
fixImages();
initContact();
observeReveals();
initLiquidGlass();