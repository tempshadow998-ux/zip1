/* ============================================================
   FoodFiesta — Shared Components (navbar / footer / cart drawer)
   Injected on every page so markup isn't duplicated 14x.
   ============================================================ */

const NAV_LINKS = [
  { href: "index.html", label: "Home" },
  { href: "restaurants.html", label: "Restaurants" },
  { href: "offers.html", label: "Offers" },
  { href: "reviews.html", label: "Reviews" },
  { href: "about.html", label: "About" },
  { href: "contact.html", label: "Contact" },
];

function renderNavbar(activeHref) {
  const links = NAV_LINKS.map(
    (l) => `<a href="${l.href}" class="${l.href === activeHref ? "active" : ""}">${l.label}</a>`
  ).join("");

  const mobileLinks = NAV_LINKS.map((l) => `<a href="${l.href}">${l.label}</a>`).join("");

  return `
  <header class="navbar" id="navbar">
    <div class="container nav-inner">
      <a href="index.html" class="logo">🍽️ Food<span>Fiesta</span></a>
      <nav class="nav-links">${links}</nav>
      <div class="nav-actions">
        <button class="theme-toggle tooltip" id="theme-toggle" data-tip="Toggle dark mode" aria-label="Toggle dark mode"></button>
        <a href="search.html" class="icon-btn tooltip" data-tip="Search" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </a>
        <button class="icon-btn tooltip" id="cart-btn" data-tip="Cart" aria-label="Cart">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span class="cart-count" id="cart-count">0</span>
        </button>
        <a href="about.html" class="icon-btn tooltip" data-tip="Profile" aria-label="Profile">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>
        </a>
        <button class="icon-btn hamburger" id="hamburger-btn" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
        </button>
      </div>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu">
    <div class="mobile-menu-panel">
      <div class="flex justify-between items-center" style="margin-bottom:20px;">
        <span class="logo">🍽️ Food<span>Fiesta</span></span>
        <button class="btn-ghost btn-icon" id="close-mobile-menu">✕</button>
      </div>
      ${mobileLinks}
    </div>
  </div>`;
}

function renderFooter() {
  return `
  <footer>
    <div class="container">
      <div class="footer-grid">
        <div>
          <span class="logo" style="color:#fff;">🍽️ Food<span>Fiesta</span></span>
          <p style="margin-top:14px; max-width:280px;">Real menus, honest delivery times, and food from kitchens we'd order from ourselves.</p>
          <div class="social-row">
            <a href="#" aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" color="#fff"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></a>
            <a href="#" aria-label="Facebook"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" color="#fff"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
            <a href="#" aria-label="Twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" color="#fff"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg></a>
          </div>
        </div>
        <div>
          <h5>Company</h5>
          <a href="about.html">About us</a>
          <a href="contact.html">Contact</a>
          <a href="offers.html">Offers</a>
          <a href="reviews.html">Reviews</a>
        </div>
        <div>
          <h5>For you</h5>
          <a href="restaurants.html">Restaurants</a>
          <a href="search.html">Search food</a>
          <a href="cart.html">Your cart</a>
          <a href="track-order.html">Track order</a>
        </div>
        <div>
          <h5>Support</h5>
          <a href="contact.html">Help center</a>
          <a href="contact.html">Refund policy</a>
          <a href="contact.html">Terms of service</a>
          <a href="contact.html">Privacy</a>
        </div>
        <div>
          <h5>Stay updated</h5>
          <p style="margin:0;">Get new restaurant drops and offers in your inbox.</p>
          <form class="newsletter-box" id="footer-newsletter">
            <input type="email" placeholder="Email address" required />
            <button class="btn btn-primary btn-sm" type="submit">Join</button>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 FoodFiesta. All rights reserved.</span>
        <span>Made for hungry people everywhere.</span>
      </div>
    </div>
  </footer>`;
}

function renderCartDrawer() {
  return `
  <div class="cart-drawer-overlay" id="cart-drawer-overlay">
    <div class="cart-drawer" role="dialog" aria-label="Cart">
      <div class="cart-drawer-head">
        <h3 style="margin:0; font-size:19px;">Your cart</h3>
        <button class="btn-ghost btn-icon" id="close-cart-drawer" aria-label="Close cart">✕</button>
      </div>
      <div class="cart-drawer-body" id="cart-drawer-body"></div>
      <div class="cart-drawer-foot" id="cart-drawer-foot"></div>
    </div>
  </div>`;
}

function mountShell(activeHref) {
  document.getElementById("navbar-root").innerHTML = renderNavbar(activeHref);
  document.getElementById("footer-root").innerHTML = renderFooter();
  document.getElementById("cart-drawer-root").innerHTML = renderCartDrawer();
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div id="toast-container"></div><button id="back-to-top" aria-label="Back to top"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 15-6-6-6 6"/></svg></button>`
  );
}
