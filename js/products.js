/* ==========================================================
   products.js - product data, catalogue, filters, search, modal.
   TO ADD A PRODUCT: copy one object in PRODUCTS, give it a new
   unique id, and drop its photo in assets/images/products/.
   Leave image as "" to show a placeholder picture.
   featured: true  = shown in "Featured products" on the home page (first 6).
   tags: "new" = New Arrivals filter, "popular" = Popular filter.
   Category filter buttons are created automatically from the
   categories you use, so they never go out of date.
   ========================================================== */
const PRODUCTS = [
  {
    id: 1,
    name: "Butter Cookies",
    category: "Groceries",
    price: 2500,
    image: "assets/images/products/Butter Cookies.JPG",
    images: [],
    description: "Crunchy butter cookies - 200g pack.",
    details: "200g pack. Best before date on the back.",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 2,
    name: "Hot Chocolate",
    category: "Groceries",
    price: 3000,
    image: "assets/images/products/Hot Chocholate.JPG",
    images: [],
    description: "Instant hot chocolate sachets - 10-pack.",
    details: "Makes a rich hot chocolate drink. Easy to prepare.",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 3,
    name: "Indoor and Outdoor Lantern",
    category: "Home & Living",
    price: 14000,
    image: "assets/images/products/Indoor and Outdoor Lantern.JPG",
    images: [],
    description: "Battery-powered lantern with adjustable brightness.",
    details: "Lightweight, weather-resistant, runs on 3 AA batteries (not included).",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 4,
    name: "Kitchen Knives and Spoons",
    category: "Kitchen",
    price: 9500,
    image: "assets/images/products/Kitchen Knives and Spoons.JPG",
    images: [],
    description: "6-piece stainless steel cutlery set.",
    details: "Includes knives, spoons and forks. Dishwasher safe.",
    available: true,
    featured: false,
    tags: []
  },
  {
    id: 5,
    name: "Kitchen Pots and Pans",
    category: "Kitchen",
    price: 22000,
    image: "assets/images/products/Kitchen Pots and Pans.JPG",
    images: [],
    description: "3-piece non-stick pots and pans set.",
    details: "Durable non-stick coating, suitable for gas and electric stoves.",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 6,
    name: "Olay Bathing Soap",
    category: "Personal Care",
    price: 4500,
    image: "assets/images/products/Olay Bathing Soup.JPG",
    images: [],
    description: "Moisturizing body wash - 250ml.",
    details: "Gently cleanses and moisturizes skin. Dermatologically tested.",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 7,
    name: "Shoes for all ages",
    category: "Footwear",
    price: 28000,
    image: "assets/images/products/Shoes for all ages.JPG",
    images: [],
    description: "Unisex canvas shoes - multiple sizes.",
    details: "Comfortable canvas upper with rubber sole. See size chart.",
    available: true,
    featured: true,
    tags: []
  },
  {
    id: 8,
    name: "Swiss Miss",
    category: "Groceries",
    price: 2800,
    image: "assets/images/products/Swiss Miss.JPG",
    images: [],
    description: "Swiss Miss hot cocoa mix - jar.",
    details: "Classic cocoa mix for a warm drink. 250g jar.",
    available: true,
    featured: false,
    tags: []
  }
];

/* Filter buttons: "All", then New Arrivals / Popular (only once a product uses
   that tag), then one button per category found in PRODUCTS. */
const TAG_FILTERS = [{ label: "New Arrivals", tag: "new" }, { label: "Popular", tag: "popular" }];
const FILTERS = [{ label: "All" }]
  .concat(TAG_FILTERS.filter(f => PRODUCTS.some(p => (p.tags || []).includes(f.tag))))
  .concat([...new Set(PRODUCTS.map(p => p.category))].map(c => ({ label: c, category: c })));

/* ---------- rendering ---------- */
const imgOf = p => p.image || placeholder(p.name, p.id);

function cardHTML(p) {
  return '<article class="product reveal">' +
    '<img src="' + esc(imgOf(p)) + '" data-ph="' + esc(p.name) + '" alt="' + esc(p.name) +
    '" loading="lazy" decoding="async" width="800" height="600">' +
    '<div class="p-body">' +
      '<p class="cat">' + esc(p.category) + "</p>" +
      "<h3>" + esc(p.name) + "</h3>" +
      '<p class="desc">' + esc(p.description) + "</p>" +
      '<p class="meta"><strong class="price">' + formatPrice(p.price) + "</strong>" +
      '<span class="stock ' + (p.available ? "in" : "out") + '">' +
        (p.available ? "\u2713 In stock" : "\u2715 Out of stock") +
      "</span></p>" +
      '<div class="btn-row">' +
        '<a class="btn btn-ghost" href="products.html#product-' + p.id +
        '" data-view="' + p.id + '" aria-label="View ' + esc(p.name) + '">View Product</a>' +
        '<a class="btn btn-primary" href="' + waLink(productMessage(p)) +
        '" target="_blank" rel="noopener noreferrer" aria-label="Order ' + esc(p.name) +
        ' on WhatsApp">Order on WhatsApp</a>' +
      "</div>" +
    "</div>" +
  "</article>";
}

function render(el, list, emptyMsg) {
  el.innerHTML = list.length ? list.map(cardHTML).join("") : '<div class="glass empty"><p>' + emptyMsg + "</p></div>";
  fixImages(el);
  observeReveals();
}

/* ---------- home page: featured ---------- */
const featuredEl = document.getElementById("featured-grid");
if (featuredEl) render(featuredEl, PRODUCTS.filter(p => p.featured).slice(0, 6), "No featured products yet.");

/* ---------- products page ---------- */
const gridEl = document.getElementById("product-grid");
if (gridEl) {
  const state = { q: "", filter: 0 };
  const search = document.getElementById("search");
  const chips = document.getElementById("filters");
  const count = document.getElementById("count");

  chips.innerHTML = FILTERS.map((f, i) => '<button class="chip" type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(f.label) + "</button>").join("");

  function update() {
    const f = FILTERS[state.filter];
    const q = state.q.trim().toLowerCase();
    const list = PRODUCTS.filter(p =>
      (!f.tag || (p.tags || []).includes(f.tag)) &&
      (!f.category || p.category === f.category) &&
      (!q || (p.name + " " + p.description + " " + p.category).toLowerCase().includes(q)));
    render(gridEl, list, "No products match your search. Try another word or choose All.");
    count.textContent = list.length + (list.length === 1 ? " product" : " products");
  }
  search.addEventListener("input", () => {
    state.q = search.value;
    update();
  });
  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (!b) return;
    state.filter = +b.dataset.i;
    chips.querySelectorAll(".chip").forEach(chip => {
      chip.setAttribute("aria-pressed", chip === b);
    });
    update();
  });
  update();

  /* ---------- product details modal ---------- */
  const modal = document.getElementById("product-modal");
  const mainImg = document.getElementById("pm-img");
  function openProduct(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;

    const pics = [imgOf(p)].concat(p.images || []);
    const show = (src, i) => {
      mainImg.removeAttribute("data-fb");
      mainImg.dataset.ph = p.name;
      mainImg.src = src;
      mainImg.alt = p.name + (pics.length > 1 ? " - photo " + (i + 1) : "");
      document.querySelectorAll("#pm-thumbs button").forEach((button, index) => {
        button.setAttribute("aria-current", index === i);
      });
    };
    document.getElementById("pm-thumbs").innerHTML = pics.length > 1
      ? pics.map((s, i) => '<button type="button" aria-label="Show photo ' + (i + 1) + '"><img src="' + esc(s) + '" data-ph="' + esc(p.name) + '" alt=""></button>').join("") : "";
    document.querySelectorAll("#pm-thumbs button").forEach((button, index) => {
      button.addEventListener("click", () => show(pics[index], index));
    });
    show(pics[0], 0);
    document.getElementById("pm-cat").textContent = p.category;
    document.getElementById("pm-title").textContent = p.name;
    document.getElementById("pm-price").textContent = formatPrice(p.price);
    document.getElementById("pm-stock").innerHTML = '<span class="stock ' + (p.available ? "in" : "out") + '">' + (p.available ? "\u2713 In stock" : "\u2715 Out of stock") + "</span>";
    document.getElementById("pm-desc").textContent = p.details || p.description;
    document.getElementById("pm-wa").href = waLink(productMessage(p));
    if (!modal.open) modal.showModal();
    document.body.classList.add("modal-open");
    fixImages(modal);
    history.replaceState(null, "", "#product-" + id);
  }
  const closeModal = () => {
    if (modal.open) modal.close();
  };
  gridEl.addEventListener("click", e => {
    const a = e.target.closest("[data-view]");
    if (!a) return;
    e.preventDefault();
    openProduct(+a.dataset.view);
  });
  document.getElementById("pm-close").addEventListener("click", closeModal);
  document.getElementById("pm-back").addEventListener("click", closeModal);
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
  });
  modal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    history.replaceState(null, "", location.pathname);
  });

  /* open directly from a link such as products.html#product-3 */
  const m = location.hash.match(/^#product-(\d+)$/);
  if (m) openProduct(+m[1]);
}