import API from "./axiosConfig";

export const fetchAllItems = ({
  search,
  category,
  minPrice,
  maxPrice,
  sort,
  radius
}) =>
  API.get("/items/all", {
    params: {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      radius
    },
  });
export const fetchItemById = (itemId) => API.get(`/items/${itemId}`);
export const addItem = (formData) =>
  API.post("/items/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteItem = (itemId) => API.delete(`/items/delete/${itemId}`);

