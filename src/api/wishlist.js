import client from './client';

export const getWishlist = () => client.get('/wishlist');
export const addToWishlist = (product_id) => client.post('/wishlist', { product_id });
export const removeFromWishlist = (product_id) =>
  client.delete(`/wishlist/${product_id}`);
