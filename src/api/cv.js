// src/api/cv.js
import api from "./Client";

export const uploadCvFile = (data) => api.post("/cv/templates", data);
export const listMyCvFiles = () => api.get("/cv/templates");
export const deleteCvFile = (id) => api.delete(`/cv/templates/${id}`);

export const listAllCvFiles = () => api.get("/cv/templates/admin");
export const deleteCvFileByAdmin = (id) => api.delete(`/cv/templates/admin/${id}`);