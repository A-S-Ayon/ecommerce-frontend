import client from './client';

export const createReview = (data) => client.post('/reviews', data);
export const getProductReviews = (productId) =>
  client.get(`/reviews/product/${productId}`);
export const getReviewSummary = (productId) =>
  client.get(`/reviews/product/${productId}/summary`);
