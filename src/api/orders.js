import client from './client';

export const checkout = (address_id) => client.post('/orders/checkout', { address_id });
export const getOrders = () => client.get('/orders');
export const getOrder = (id) => client.get(`/orders/${id}`);
export const getInvoiceUrl = (id) => {
  const base = import.meta.env.VITE_API_URL || '';
  return `${base}/orders/${id}/invoice`;
};
export const getAdminOrders = (status) =>
  client.get('/orders/admin/all', { params: status ? { status } : {} });
export const updateFulfillment = (orderId, status) =>
  client.patch(`/orders/${orderId}/fulfillment`, { status });
export const confirmReceipt = (orderId) =>
  client.post(`/orders/${orderId}/confirm-receipt`);
export const getStatusHistory = (orderId) =>
  client.get(`/orders/${orderId}/status-history`);
