
import API from "./axiosConfig";

export const createBorrowRequest = (payload) =>
  API.post("/api/borrow-requests", payload);

export const getLenderRequests = () =>
  API.get("/api/borrow-requests/lender");

export const getBorrowerRequests = () =>
  API.get("/api/borrow-requests/borrower");

export const approveRequest = (id) =>
  API.put(`/api/borrow-requests/${id}/approve`);

export const rejectRequest = (id) =>
  API.put(`/api/borrow-requests/${id}/reject`);
