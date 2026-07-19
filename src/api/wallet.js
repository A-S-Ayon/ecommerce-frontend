import client from './client';

export const getWallet = () => client.get('/wallet');
export const getTransactions = () => client.get('/wallet/transactions');
export const creditWallet = (user_id, amount) =>
  client.post('/wallet/credit', { user_id, amount });
