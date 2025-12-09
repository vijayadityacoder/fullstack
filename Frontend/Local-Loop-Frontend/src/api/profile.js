import API from "./axiosConfig";

export const uploadProfileImage = (formData) =>
  API.post("/profile/upload-image", formData);

