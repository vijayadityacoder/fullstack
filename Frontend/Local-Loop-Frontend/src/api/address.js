import API from "./axiosConfig";

export const getUserAddresses = (userId) => API.get(`/api/address/user/${userId}`);
export const addAddressForUser = (userId, payload) =>
  API.post(`/api/address/add/${userId}`, payload);
export const updateAddress = (addressId, payload) =>
  API.put(`/api/address/update/${addressId}`, payload);
export const deleteAddress = (addressId) =>
  API.delete(`/api/address/delete/${addressId}`);

