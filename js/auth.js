/* ============================================================
   auth.js — Shared auth utilities + navigation renderer
   Include this file AFTER api.js on every page:
       <script src="js/api.js"></script>
       <script src="js/auth.js"></script>
   ============================================================ */

// ── Toast notification system ─────────────────────────────────
// Creates a small popup in the bottom-right corner.

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 * @param {number} duration - ms before auto-dismiss
 */
function showToast(message, type = 'info', duration = 3500) {
  // Create container once if it doesn't exist
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Auto-remove after duration
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

// ── Alert helpers ─────────────────────────────────────────────
// For inline alert boxes (class="alert") in forms.

/**
 * Show an inline alert element.
 * @param {HTMLElement} el - The alert element
 * @param {string} message
 * @param {'error'|'success'|'info'|'warning'} type
 */
function showAlert(el, message, type = 'error') {
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type} show`;
}

/**
 * Hide an inline alert element.
 * @param {HTMLElement} el
 */
function hideAlert(el) {
  if (!el) return;
  el.className = 'alert';
}

// ── Button loading state ──────────────────────────────────────

/**
 * Put a button into a "loading" state (shows spinner, disables click).
 * @param {HTMLButtonElement} btn
 * @param {string} loadingText
 */
function setBtnLoading(btn, loadingText = 'Loading...') {
  btn.disabled = true;
  btn._originalText = btn.innerHTML;
  btn.innerHTML = `<span class="spinner"></span> ${loadingText}`;
}

/**
 * Restore a button to its original state.
 * @param {HTMLButtonElement} btn
 */
function resetBtn(btn) {
  btn.disabled = false;
  if (btn._originalText) {
    btn.innerHTML = btn._originalText;
  }
}

// ── Auth state helpers ────────────────────────────────────────

/**
 * Check whether the user is currently logged in.
 * @returns {boolean}
 */
function isLoggedIn() {
  return !!getToken();
}

/**
 * Get the stored role_id (1 = Admin, 2 = Customer).
 * Returns null if not set.
 * @returns {string|null}
 */
function getRoleId() {
  return localStorage.getItem('role_id');
}

/**
 * Check if the current user is an admin.
 * @returns {boolean}
 */
function isAdmin() {
  return getRoleId() === '1';
}

/**
 * Redirect to login if the user is not logged in.
 * Saves the intended destination so we can redirect back after login.
 */
function requireAuth() {
  if (!isLoggedIn()) {
    const intended = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `login.html?redirect=${intended}`;
  }
}

/**
 * Redirect to index if the user is already logged in.
 * Useful on login/signup pages.
 */
function requireGuest() {
  if (isLoggedIn()) {
    window.location.href = 'index.html';
  }
}

/**
 * Redirect to index if user is not an admin.
 */
function requireAdmin() {
  requireAuth();
  if (getRoleId() !== null && getRoleId() !== '1') {
    window.location.href = 'index.html';
  }
}

/**
 * Log out the current user:
 * - Clears localStorage
 * - Redirects to login page
 */
function logout() {
  clearToken();
  window.location.href = 'login.html';
}

// ── Fetch & store user info ───────────────────────────────────
/**
 * Call /auth/me and cache role_id + user_id in localStorage.
 * Should be called after login/verify.
 */
async function fetchAndStoreUserInfo() {
  const res = await apiGetMe();
  if (res.ok && res.data) {
    localStorage.setItem('role_id', String(res.data.role_id));
    localStorage.setItem('user_id', String(res.data.user_id));
  }
}

// ── Navigation renderer ───────────────────────────────────────
/**
 * Render the shared top navigation bar into a <nav id="main-nav"> element.
 * Call this at the top of every page's JS:
 *
 *   renderNav();
 *
 * The nav automatically shows/hides links based on auth state and role.
 */
function renderNav(activePage = '') {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const loggedIn = isLoggedIn();
  const admin = isAdmin();

  // The nav logo always links to index
  let html = `
    <div class="navbar">
      <div class="nav-inner">
        <a href="index.html" class="nav-logo">Shop<span>X</span></a>
        <div class="nav-links" id="nav-links">
          <a href="index.html" ${activePage === 'home' ? 'class="active"' : ''}>Products</a>
  `;

  if (loggedIn) {
    html += `
          <a href="cart.html" ${activePage === 'cart' ? 'class="active"' : ''}>🛒 Cart</a>
          <a href="wishlist.html" ${activePage === 'wishlist' ? 'class="active"' : ''}>♡ Wishlist</a>
          <a href="orders.html" ${activePage === 'orders' ? 'class="active"' : ''}>📦 Orders</a>
          <a href="wallet.html" ${activePage === 'wallet' ? 'class="active"' : ''}>💰 Wallet</a>
    `;
    if (admin) {
      html += `<a href="admin.html" ${activePage === 'admin' ? 'class="active"' : ''}>⚙️ Admin</a>`;
    }
  }

  html += `</div><div class="nav-auth">`;

  if (loggedIn) {
    html += `<button class="btn btn-ghost btn-sm" onclick="logout()">Logout</button>`;
  } else {
    html += `
      <a href="login.html" class="btn btn-ghost btn-sm">Login</a>
      <a href="signup.html" class="btn btn-primary btn-sm">Sign Up</a>
    `;
  }

  html += `</div></div></div>`;
  nav.innerHTML = html;
}

// ── Currency formatter ────────────────────────────────────────
/**
 * Format a number as USD currency.
 * @param {number} amount
 * @returns {string} e.g. "$12.50"
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

// ── Date formatter ────────────────────────────────────────────
/**
 * Format an ISO date string as a readable date.
 * @param {string} isoString
 * @returns {string} e.g. "Jan 10, 2025"
 */
function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// ── Order status badge ────────────────────────────────────────
/**
 * Return a colored badge HTML string for an order status.
 * @param {string} status
 * @returns {string} HTML string
 */
function statusBadge(status) {
  const map = {
    pending:    'warning',
    processing: 'info',
    completed:  'success',
    cancelled:  'danger',
    shipped:    'info',
    delivered:  'success',
  };
  const type = map[status?.toLowerCase()] || 'muted';
  return `<span class="badge badge-${type}">${status || 'unknown'}</span>`;
}

// ── Product image helper ──────────────────────────────────────
/**
 * Return an <img> or placeholder div for a product image URL.
 * @param {string|null} url
 * @param {string} className  - CSS class for the img element
 * @param {string} altText
 * @returns {string} HTML string
 */
function productImage(url, className = 'product-card-img', altText = 'Product') {
  if (url) {
    return `<img src="${escapeHtml(url)}" alt="${escapeHtml(altText)}" class="${className}" onerror="this.parentElement.innerHTML=productImagePlaceholderHTML()">`;
  }
  return `<div class="${className.replace('product-card-img', 'product-card-img-placeholder')} product-card-img-placeholder">🛍️</div>`;
}

function productImagePlaceholderHTML() {
  return `<div class="product-card-img-placeholder">🛍️</div>`;
}

// ── Star rating renderer ──────────────────────────────────────
/**
 * Render filled/empty stars.
 * @param {number} rating - 1 to 5
 * @returns {string} HTML string
 */
function renderStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    stars += i <= Math.round(rating) ? '★' : '☆';
  }
  return `<span class="stars">${stars}</span>`;
}

// ── XSS protection ────────────────────────────────────────────
/**
 * Escape user-provided strings before inserting into HTML.
 * Always use this for any data coming from the API!
 * @param {any} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Quantity stepper helper ───────────────────────────────────
/**
 * Build a quantity stepper HTML string.
 * @param {number} qty       - Current quantity
 * @param {number} productId - Product ID (for data attributes)
 * @returns {string}
 */
function qtyStepperHTML(qty, productId) {
  return `
    <div class="qty-stepper">
      <button onclick="stepQty(${productId}, -1)">−</button>
      <input type="number" id="qty-${productId}" value="${qty}" min="1" max="999"
             onchange="updateQtyInput(${productId})">
      <button onclick="stepQty(${productId}, 1)">+</button>
    </div>
  `;
}

// ── Modal helpers ─────────────────────────────────────────────
/**
 * Open a modal overlay by ID.
 * @param {string} id
 */
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

/**
 * Close a modal overlay by ID.
 * @param {string} id
 */
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

// Close modal when clicking the overlay background
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});
