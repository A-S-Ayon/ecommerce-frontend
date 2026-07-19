import client from './client';

export const getCategories = () => client.get('/categories');
export const getProducts = (categoryId) =>
  client.get('/products', { params: categoryId ? { category_id: categoryId } : {} });
export const getProduct = (id) => client.get(`/products/${id}`);
export const createProduct = (data) => client.post('/products', data);
export const updateProduct = (id, data) => client.put(`/products/${id}`, data);
export const updateStock = (id, quantity) => client.patch(`/products/${id}/stock`, { quantity });
