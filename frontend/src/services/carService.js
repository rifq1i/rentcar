import api from "./api";

export const getCars = async () => {
  const response = await api.get("/customer/cars");
  return response.data.data;
};

export const getCarById = async (id) => {
  const response = await api.get(`/customer/cars/${id}`);
  return response.data.data;
};

export const getAdminCars = async () => {
  const response = await api.get("/admin/cars");
  return response.data.data;
};

export const createCar = async (formData) => {
  const response = await api.post("/admin/cars", formData);
  return response.data;
};

export const updateCar = async (id, formData) => {
  const payload = new FormData();

  for (const [key, value] of formData.entries()) {
    payload.append(key, value);
  }

  payload.append("_method", "PUT");

  const response = await api.post(`/admin/cars/${id}`, payload);

  return response.data;
};

export const deleteCar = async (id) => {
  const response = await api.delete(`/admin/cars/${id}`);
  return response.data;
};
