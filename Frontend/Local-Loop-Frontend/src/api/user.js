import API from "./axiosConfig";

export const fetchUser = (userId) => API.get(`/user/${userId}`);

