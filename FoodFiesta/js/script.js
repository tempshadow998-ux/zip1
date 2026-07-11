/* ============================================================
   FoodFiesta — Core Script
   Cart / favorites / recently-viewed / theme all persist via
   localStorage so state survives navigation between pages.
   ============================================================ */

const Store = {
  get(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  getCart() { return this.get("ff_cart", []); },
  setCart(cart) { this.set("ff_cart", cart); syncCartBadge(); },

  _genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },

  addLine(line) {
    const cart = this.getCart();
    line.id = this._genId();
    cart.push(line);
    this.setCart(cart);
    return line.id;
  },
  addToCart(foodId, qty = 1) {
    const cart = this.getCart();
    const line = cart.find((l) => l.foodId === foodId && !l.customizations);
    if (line) line.qty += qty;
    else cart.push({ foodId, qty });
    this.setCart(cart);
  },
  removeFromCart(lineId) {
    this.setCart(this.getCart().filter((l) => (l.id || l.foodId) !== lineId));
  },
  updateQty(lineId, qty) {
    let cart = this.getCart();
    if (qty <= 0) { cart = cart.filter((l) => (l.id || l.foodId) !== lineId); }
    else { const line = cart.find((l) => (l.id || l.foodId) === lineId); if (line) line.qty = qty; }
    this.setCart(cart);
  },
  clearCart() { this.setCart([]); },
  cartCount() { return this.getCart().reduce((s, l) => s + l.qty, 0); },

  lineSubtotal(line) {
    const f = FOODS.find((x) => x.id === line.foodId);
    if (!f) return 0;
    const customTotal = line.customizations
      ? Object.values(line.customizations).flat().reduce((s, o) => s + (o.price || 0), 0)
      : 0;
    return (f.price + customTotal) * line.qty;
  },
  cartSubtotal() {
    return this.getCart().reduce((s, l) => s + this.lineSubtotal(l), 0);
  },

  getDeliveryOption() { return this.get("ff_delivery", "standard"); },
  setDeliveryOption(opt) { this.set("ff_delivery", opt); },

  getFavorites() { return this.get("ff_favorites", []); },
  isFavorite(id) { return this.getFavorites().includes(id); },
  toggleFavorite(id) {
    let favs = this.getFavorites();
    if (favs.includes(id)) favs = favs.filter((f) => f !== id);
    else favs.push(id);
    this.set("ff_favorites", favs);
    return favs.includes(id);
  },

  getRecentlyViewed() { return this.get("ff_recent", []); },
  addRecentlyViewed(foodId) {
    let rv = this.getRecentlyViewed().filter((id) => id !== foodId);
    rv.unshift(foodId);
    rv = rv.slice(0, 8);
    this.set("ff_recent", rv);
  },

  getTheme() { return this.get("ff_theme", "light"); },
  setTheme(t) { this.set("ff_theme", t); document.documentElement.setAttribute("data-theme", t); },

  getAppliedCoupon() { return this.get("ff_coupon", null); },
  setAppliedCoupon(c) { this.set("ff_coupon", c); },
};

function fmtPrice(n) {
  return "Rs. " + Math.round(n).toLocaleString("en-IN");
}

function starString(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

/* ---------------- Toasts ---------------- */
function toast(message, type = "default") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("hide");
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

/* ---------------- Cart badge + drawer ---------------- */
function syncCartBadge() {
  const el = document.getElementById("cart-count");
  if (el) {
    const count = Store.cartCount();
    el.textContent = count;
    el.classList.remove("bump");
    void el.offsetWidth;
    if (count > 0) el.classList.add("bump");
  }
}

function formatCustomizations(c) {
  const parts = [];
  if (c.size && c.size.length) parts.push(c.size.map(o => o.label).join(", "));
  if (c.spice && c.spice.length) parts.push(c.spice.map(o => o.label).join(", "));
  if (c.toppings && c.toppings.length) parts.push(c.toppings.map(o => o.label).join(", "));
  if (c.drink && c.drink.length) parts.push(c.drink.map(o => o.label).join(", "));
  if (c.dessert && c.dessert.length) parts.push(c.dessert.map(o => o.label).join(", "));
  return parts.join(" · ");
}

function computeDeliveryFee(subtotal) {
  if (subtotal <= 0) return 0;
  const opt = Store.getDeliveryOption();
  const coupon = Store.getAppliedCoupon();
  if (coupon && coupon.type === "shipping" && subtotal >= coupon.minOrder) return 0;
  if (opt === "pickup") return 0;
  if (opt === "express") return 100;
  return subtotal > 800 ? 0 : 60;
}

function renderCartDrawerContent() {
  const body = document.getElementById("cart-drawer-body");
  const foot = document.getElementById("cart-drawer-foot");
  if (!body || !foot) return;
  const cart = Store.getCart();

  if (cart.length === 0) {
    body.innerHTML = `<div class="empty-state"><div class="ic">🛒</div><p>Your cart is empty.</p><a href="restaurants.html" class="btn btn-primary btn-sm">Browse restaurants</a></div>`;
    foot.innerHTML = "";
    return;
  }

  body.innerHTML = cart.map((line) => {
    const f = FOODS.find((x) => x.id === line.foodId);
    if (!f) return "";
    const r = RESTAURANTS.find((rr) => rr.id === f.restaurantId);
    const lineId = line.id || line.foodId;
    const customStr = line.customizations ? formatCustomizations(line.customizations) : "";
    return `
    <div class="cart-line" data-line="${lineId}">
      <div class="thumb" style="background:${r.gradient}">${f.emoji}</div>
      <div style="flex:1;">
        <div class="flex justify-between items-center">
          <b style="font-size:14px;">${f.name}</b>
          <b style="font-size:14px;">${fmtPrice(Store.lineSubtotal(line))}</b>
        </div>
        ${customStr ? `<div class="small muted" style="margin-top:2px;">${customStr}</div>` : ""}
        <div class="qty-ctrl" style="margin-top:8px;">
          <button data-action="dec">−</button>
          <span>${line.qty}</span>
          <button data-action="inc">+</button>
        </div>
        <span class="remove-line" data-action="remove">Remove</span>
      </div>
    </div>`;
  }).join("");

  const subtotal = Store.cartSubtotal();
  const coupon = Store.getAppliedCoupon();
  let discount = 0;
  if (coupon && subtotal >= coupon.minOrder) {
    if (coupon.type === "flat") discount = coupon.value;
    if (coupon.type === "percent") discount = Math.min(subtotal * coupon.value / 100, coupon.maxDiscount || Infinity);
  }
  const delivery = computeDeliveryFee(subtotal);
  const tax = Math.round(subtotal * 0.05);
  const total = Math.max(subtotal - discount, 0) + delivery + tax;

  foot.innerHTML = `
    <div class="row-between"><span>Subtotal</span><b>${fmtPrice(subtotal)}</b></div>
    ${discount > 0 ? `<div class="row-between" style="color:var(--success);"><span>Discount</span><b>-${fmtPrice(discount)}</b></div>` : ""}
    <div class="row-between"><span>Delivery</span><b>${delivery === 0 ? "Free" : fmtPrice(delivery)}</b></div>
    <div class="row-between"><span>Tax (5%)</span><b>${fmtPrice(tax)}</b></div>
    <div class="row-between" style="font-size:16px; margin-top:10px;"><span>Total</span><b style="color:var(--primary);">${fmtPrice(total)}</b></div>
    <a href="cart.html" class="btn btn-primary btn-block" style="margin-top:12px;">View cart</a>
  `;

  body.querySelectorAll(".cart-line").forEach((lineEl) => {
    const lineId = lineEl.dataset.line;
    lineEl.querySelector('[data-action="inc"]').addEventListener("click", () => {
      const line = Store.getCart().find((l) => (l.id || l.foodId) === lineId);
      Store.updateQty(lineId, line.qty + 1);
      renderCartDrawerContent();
      if (typeof onCartChanged === "function") onCartChanged();
    });
    lineEl.querySelector('[data-action="dec"]').addEventListener("click", () => {
      const line = Store.getCart().find((l) => (l.id || l.foodId) === lineId);
      Store.updateQty(lineId, line.qty - 1);
      renderCartDrawerContent();
      if (typeof onCartChanged === "function") onCartChanged();
    });
    lineEl.querySelector('[data-action="remove"]').addEventListener("click", () => {
      Store.removeFromCart(lineId);
      toast("Removed from cart");
      renderCartDrawerContent();
      if (typeof onCartChanged === "function") onCartChanged();
    });
  });
}

function addToCartFlow(foodId, qty = 1, customizations = null) {
  if (customizations) {
    Store.addLine({ foodId, qty, customizations });
  } else {
    Store.addToCart(foodId, qty);
  }
  syncCartBadge();
  renderCartDrawerContent();
  const food = FOODS.find((f) => f.id === foodId);
  toast(`${food ? food.name : "Item"} added to cart`, "success");
}

/* ---------------- Shell behaviors (navbar/footer/drawer) ---------------- */
function initShellBehaviors() {
  syncCartBadge();
  renderCartDrawerContent();

  // theme
  Store.setTheme(Store.getTheme());
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", () => {
    Store.setTheme(Store.getTheme() === "dark" ? "light" : "dark");
  });

  // sticky navbar shadow
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 8);
    const btt = document.getElementById("back-to-top");
    if (btt) btt.classList.toggle("show", window.scrollY > 500);
  });

  // back to top
  const btt = document.getElementById("back-to-top");
  if (btt) btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // mobile menu
  const hamburger = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const closeMobile = document.getElementById("close-mobile-menu");
  if (hamburger) hamburger.addEventListener("click", () => mobileMenu.classList.add("open"));
  if (closeMobile) closeMobile.addEventListener("click", () => mobileMenu.classList.remove("open"));
  if (mobileMenu) mobileMenu.addEventListener("click", (e) => { if (e.target === mobileMenu) mobileMenu.classList.remove("open"); });

  // cart drawer
  const cartBtn = document.getElementById("cart-btn");
  const cartOverlay = document.getElementById("cart-drawer-overlay");
  const closeCart = document.getElementById("close-cart-drawer");
  if (cartBtn) cartBtn.addEventListener("click", () => { renderCartDrawerContent(); cartOverlay.classList.add("open"); });
  if (closeCart) closeCart.addEventListener("click", () => cartOverlay.classList.remove("open"));
  if (cartOverlay) cartOverlay.addEventListener("click", (e) => { if (e.target === cartOverlay) cartOverlay.classList.remove("open"); });

  // footer newsletter validation
  const nl = document.getElementById("footer-newsletter");
  if (nl) nl.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = nl.querySelector("input");
    if (validateEmail(input.value)) { toast("Subscribed! Welcome to FoodFiesta.", "success"); input.value = ""; }
    else toast("Enter a valid email address", "error");
  });

  // ripple on buttons
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn, .add-btn, .page-btn, .tab-btn");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = (e.clientX - rect.left) + "px";
    ripple.style.top = (e.clientY - rect.top) + "px";
    btn.style.position = btn.style.position || "relative";
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });

  // reveal on scroll
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  }

  // page loader fade-out
  window.addEventListener("load", () => {
    const loader = document.getElementById("page-loader");
    if (loader) setTimeout(() => loader.classList.add("hidden"), 250);
  });
}

function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

/* ---------------- Favorite buttons (event delegation) ---------------- */
function initFavoriteButtons(root = document) {
  root.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav-id]");
    if (!favBtn) return;
    const id = favBtn.dataset.favId;
    const active = Store.toggleFavorite(id);
    favBtn.classList.toggle("active", active);
    toast(active ? "Added to favorites" : "Removed from favorites");
  });
}

/* ---------------- Add-to-cart buttons (event delegation) ---------------- */
function initAddToCartButtons(root = document) {
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-food]");
    if (!btn) return;
    addToCartFlow(btn.dataset.addFood, 1);
    btn.classList.add("added");
    btn.textContent = "✓";
    setTimeout(() => { btn.classList.remove("added"); btn.textContent = "+"; }, 900);
  });
}

/* ---------------- Accordion ---------------- */
function initAccordion(container) {
  container.querySelectorAll(".accordion-item").forEach((item) => {
    const head = item.querySelector(".accordion-head");
    const body = item.querySelector(".accordion-body");
    head.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      container.querySelectorAll(".accordion-item").forEach((i) => {
        i.classList.remove("open");
        i.querySelector(".accordion-body").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });
}

/* ---------------- Tabs ---------------- */
function initTabs(container, onChange) {
  const btns = container.querySelectorAll(".tab-btn");
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onChange(btn.dataset.tab);
    });
  });
}

/* ---------------- Carousel ---------------- */
function initCarousel(root) {
  const track = root.querySelector(".carousel-track");
  const slides = Array.from(track.children);
  const dotsWrap = root.querySelector(".carousel-dots");
  let index = 0;
  if (dotsWrap) {
    dotsWrap.innerHTML = slides.map((_, i) => `<span data-i="${i}" class="${i === 0 ? "active" : ""}"></span>`).join("");
  }
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    if (dotsWrap) dotsWrap.querySelectorAll("span").forEach((d, di) => d.classList.toggle("active", di === index));
  }
  root.querySelector(".carousel-arrow.prev")?.addEventListener("click", () => go(index - 1));
  root.querySelector(".carousel-arrow.next")?.addEventListener("click", () => go(index + 1));
  dotsWrap?.querySelectorAll("span").forEach((d) => d.addEventListener("click", () => go(+d.dataset.i)));
  let auto = setInterval(() => go(index + 1), 5000);
  root.addEventListener("mouseenter", () => clearInterval(auto));
  root.addEventListener("mouseleave", () => { auto = setInterval(() => go(index + 1), 5000); });
}

/* ---------------- Debounce ---------------- */
function debounce(fn, wait = 250) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

/* ---------------- Card templates ---------------- */
function restaurantCardHTML(r) {
  const fav = Store.isFavorite(r.id);
  return `
  <a href="restaurant-details.html?id=${r.id}" class="card reveal" style="display:block;">
    <div class="r-cover" style="background:${r.gradient}">
      ${r.emoji}
      <span class="fav ${fav ? "active" : ""}" data-fav-id="${r.id}" onclick="event.preventDefault()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6z"/></svg>
      </span>
      <span class="offer-badge">${r.offer}</span>
    </div>
    <div class="r-body">
      <div class="top">
        <div><h4>${r.name}</h4><span class="small muted">${r.cuisine} · ${"$".repeat(r.priceLevel)}</span></div>
        <span class="rating-pill">★ ${r.rating}</span>
      </div>
      <div class="meta"><span>⏱ ${r.deliveryTime} min</span><span>·</span><span>${r.reviewCount} reviews</span></div>
      <div class="tag-row">${r.tags.map((t) => `<span class="badge badge-primary">${t}</span>`).join("")}${r.veg ? '<span class="badge badge-success">Veg</span>' : ""}</div>
    </div>
  </a>`;
}

function foodCardHTML(f) {
  const r = RESTAURANTS.find((rr) => rr.id === f.restaurantId);
  const fav = Store.isFavorite(f.id);
  return `
  <div class="food-card reveal">
    <a href="food-details.html?id=${f.id}" style="display:block;">
      <div class="thumb" style="background:${r.gradient}">
        ${f.emoji}
        <span class="fav ${fav ? "active" : ""}" data-fav-id="${f.id}" onclick="event.preventDefault()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6z"/></svg>
        </span>
      </div>
    </a>
    <div class="info">
      <a href="food-details.html?id=${f.id}" style="display:block;">
        <h5>${f.name} ${f.popular ? '<span class="badge badge-secondary">Popular</span>' : ""}</h5>
      </a>
      <span class="rest">${r.name} · ${f.veg ? "🟢" : "🔴"}</span>
      <div class="bottom">
        <span class="price">${fmtPrice(f.price)}</span>
        <button class="add-btn" data-add-food="${f.id}" aria-label="Add to cart">+</button>
      </div>
    </div>
  </div>`;
}
