import client from './client';

export const getCart = () => client.get('/cart');
export const addToCart = (product_id, quantity = 1) =>
  client.post('/cart/items', { product_id, quantity });
export const updateCartItem = (product_id, quantity) =>
  client.put(`/cart/items/${product_id}`, { quantity });
export const removeCartItem = (product_id) =>
  client.delete(`/cart/items/${product_id}`);
