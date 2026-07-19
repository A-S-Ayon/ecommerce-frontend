import client from './client';

export const getAddresses = () => client.get('/addresses');
export const createAddress = (data) => client.post('/addresses', data);
export const deleteAddress = (id) => client.delete(`/addresses/${id}`);
