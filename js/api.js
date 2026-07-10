/* ============================================================
   api.js — Centralized API client
   Every backend endpoint is wrapped as a named function here.
   Import this file first in every HTML page:
       <script src="js/api.js"></script>
   ============================================================ */

// ── Base URL ─────────────────────────────────────────────────
// Change this to your Render URL when deploying.
const API_BASE = 'https://e-commerce-management-lhdp.onrender.com';

// ── Token helpers ─────────────────────────────────────────────
// We store the JWT in localStorage under the key "token".

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('role_id');
  localStorage.removeItem('user_id');
}

// ── Core fetch wrapper ────────────────────────────────────────
/**
 * Makes an HTTP request to the API.
 *
 * @param {string} path     - Endpoint path, e.g. '/auth/me'
 * @param {object} options  - fetch() options overrides
 * @param {boolean} auth    - Whether to include Authorization header
 * @returns {Promise<{ok: boolean, status: number, data: any}>}
 */
async function request(path, options = {}, auth = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Attach JWT if auth is required
  if (auth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // 204 No Content — no JSON body to parse
  if (response.status === 204) {
    return { ok: true, status: 204, data: null };
  }

  // Check if response is PDF (for invoice download)
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    const blob = await response.blob();
    return { ok: response.ok, status: response.status, data: blob };
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { ok: response.ok, status: response.status, data };
}

// ────────────────────────────────────────────────────────────
//  AUTH ENDPOINTS  /auth
// ────────────────────────────────────────────────────────────

/**
 * Sign up a new user.
 * Does NOT return a token — triggers a verification email.
 * @param {string} name
 * @param {string} email
 * @param {string} password
 */
async function apiSignup(name, email, password) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

/**
 * Verify email with the 6-digit code sent by email.
 * On success, returns {access_token, token_type}.
 * @param {string} email
 * @param {string} code
 */
async function apiVerifyEmail(email, code) {
  return request('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

/**
 * Resend the 6-digit verification code to the user's email.
 * @param {string} email
 */
async function apiResendCode(email) {
  return request('/auth/resend-code', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * Log in with email + password.
 * Returns {access_token, token_type}, or 403 if not verified yet.
 * @param {string} email
 * @param {string} password
 */
async function apiLogin(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Get the currently-logged-in user's info.
 * Returns {user_id, role_id}.
 * Requires auth.
 */
async function apiGetMe() {
  return request('/auth/me', {}, true);
}

/**
 * Send a password-reset email.
 * @param {string} email
 */
async function apiForgotPassword(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * Reset password using the token from the email link.
 * @param {string} token
 * @param {string} newPassword
 */
async function apiResetPassword(token, newPassword) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

// ────────────────────────────────────────────────────────────
//  PRODUCTS & CATEGORIES  /products  /categories
// ────────────────────────────────────────────────────────────

/**
 * Get all categories.
 * Returns [{id, name}].
 */
async function apiGetCategories() {
  return request('/categories');
}

/**
 * Get all products, optionally filtered by category.
 * Returns [{id, name, description, price, image_url, category_id, category_name, stock}].
 * @param {number|null} categoryId  - Optional category filter
 */
async function apiGetProducts(categoryId = null) {
  const query = categoryId ? `?category_id=${categoryId}` : '';
  return request(`/products${query}`);
}

/**
 * Get a single product by ID.
 * @param {number} id
 */
async function apiGetProduct(id) {
  return request(`/products/${id}`);
}

/**
 * Create a new product (admin only).
 * @param {object} data - {category_id, name, description, price, image_url}
 */
async function apiCreateProduct(data) {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
}

/**
 * Update a product (admin only).
 * @param {number} id
 * @param {object} data - {category_id, name, description, price, image_url, is_active}
 */
async function apiUpdateProduct(id, data) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, true);
}

/**
 * Update a product's stock (admin only).
 * @param {number} id
 * @param {number} quantity
 */
async function apiUpdateStock(id, quantity) {
  return request(`/products/${id}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  }, true);
}

// ────────────────────────────────────────────────────────────
//  CART  /cart
// ────────────────────────────────────────────────────────────

/**
 * Get the current user's cart.
 * Returns [{product_id, name, price, quantity, line_total, stock}].
 */
async function apiGetCart() {
  return request('/cart', {}, true);
}

/**
 * Add or update an item in the cart.
 * @param {number} productId
 * @param {number} quantity
 */
async function apiAddToCart(productId, quantity) {
  return request('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantity }),
  }, true);
}

/**
 * Update the quantity of a cart item.
 * @param {number} productId
 * @param {number} quantity
 */
async function apiUpdateCartItem(productId, quantity) {
  return request(`/cart/items/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  }, true);
}

/**
 * Remove an item from the cart.
 * @param {number} productId
 */
async function apiRemoveFromCart(productId) {
  return request(`/cart/items/${productId}`, {
    method: 'DELETE',
  }, true);
}

// ────────────────────────────────────────────────────────────
//  WALLET  /wallet
// ────────────────────────────────────────────────────────────

/**
 * Get the current user's wallet balance.
 * Returns {id, user_id, balance}.
 */
async function apiGetWallet() {
  return request('/wallet', {}, true);
}

/**
 * Get wallet transaction history.
 * Returns [{id, amount, type, created_at}].
 */
async function apiGetTransactions() {
  return request('/wallet/transactions', {}, true);
}

/**
 * Credit a user's wallet (admin only).
 * @param {number} userId
 * @param {number} amount
 */
async function apiCreditWallet(userId, amount) {
  return request('/wallet/credit', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, amount }),
  }, true);
}

// ────────────────────────────────────────────────────────────
//  ADDRESSES  /addresses
// ────────────────────────────────────────────────────────────

/**
 * Get all addresses for the current user.
 */
async function apiGetAddresses() {
  return request('/addresses', {}, true);
}

/**
 * Create a new address.
 * @param {object} data - {label, recipient_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default}
 */
async function apiCreateAddress(data) {
  return request('/addresses', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
}

/**
 * Delete an address.
 * @param {number} addressId
 */
async function apiDeleteAddress(addressId) {
  return request(`/addresses/${addressId}`, {
    method: 'DELETE',
  }, true);
}

// ────────────────────────────────────────────────────────────
//  ORDERS  /orders
// ────────────────────────────────────────────────────────────

/**
 * Place an order (checkout).
 * Uses the current cart and deducts from wallet.
 * @param {number} addressId
 */
async function apiCheckout(addressId) {
  return request('/orders/checkout', {
    method: 'POST',
    body: JSON.stringify({ address_id: addressId }),
  }, true);
}

/**
 * Get the current user's order history.
 * Returns [{id, total_amount, status, created_at}].
 */
async function apiGetOrders() {
  return request('/orders', {}, true);
}

/**
 * Get a single order's full details.
 * @param {number} orderId
 */
async function apiGetOrder(orderId) {
  return request(`/orders/${orderId}`, {}, true);
}

/**
 * Download an order's invoice PDF.
 * Returns a Blob (PDF file).
 * @param {number} orderId
 */
async function apiGetInvoice(orderId) {
  return request(`/orders/${orderId}/invoice`, {}, true);
}

/**
 * Get all orders (admin only), optionally filtered by status.
 * @param {string|null} status - e.g. 'pending', 'completed'
 */
async function apiGetAllOrders(status = null) {
  const query = status ? `?status=${status}` : '';
  return request(`/orders/admin/all${query}`, {}, true);
}

// ────────────────────────────────────────────────────────────
//  REVIEWS  /reviews
// ────────────────────────────────────────────────────────────

/**
 * Post a product review.
 * User must have purchased the product and not have reviewed it yet.
 * @param {number} productId
 * @param {number} rating   - 1 to 5
 * @param {string} comment
 */
async function apiPostReview(productId, rating, comment) {
  return request('/reviews', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, rating, comment }),
  }, true);
}

/**
 * Get all reviews for a product.
 * @param {number} productId
 */
async function apiGetReviews(productId) {
  return request(`/reviews/product/${productId}`);
}

/**
 * Get the review summary (count + average rating) for a product.
 * @param {number} productId
 */
async function apiGetReviewSummary(productId) {
  return request(`/reviews/product/${productId}/summary`);
}

// ────────────────────────────────────────────────────────────
//  WISHLIST  /wishlist
// ────────────────────────────────────────────────────────────

/**
 * Get the current user's wishlist.
 * Returns [{id, product_id, name, price, image_url, stock, created_at}].
 */
async function apiGetWishlist() {
  return request('/wishlist', {}, true);
}

/**
 * Add a product to the wishlist.
 * @param {number} productId
 */
async function apiAddToWishlist(productId) {
  return request('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  }, true);
}

/**
 * Remove a product from the wishlist.
 * @param {number} productId
 */
async function apiRemoveFromWishlist(productId) {
  return request(`/wishlist/${productId}`, {
    method: 'DELETE',
  }, true);
}
