
import API from "./axiosConfig";

export const getActiveForBorrower = () =>
  API.get("/api/transactions/borrower/active");

export const getActiveForLender = () =>
  API.get("/api/transactions/lender/active");

export const readyForPickup = (id) =>
  API.put(`/api/transactions/${id}/ready-for-pickup`);

export const markPickedUp = (id) =>
  API.put(`/api/transactions/${id}/picked-up`);

export const readyForReturn = (id) =>
  API.put(`/api/transactions/${id}/ready-for-return`);

export const markReturned = (id) =>
  API.put(`/api/transactions/${id}/returned`);
