// src/api/dashboard.js
import api from "./Client";

export const getSeekerStats = () => api.get("/api/dashboard/seeker");
export const getEmployerStats = () => api.get("/api/dashboard/employer");
export const getAdminStats = () => api.get("/api/dashboard/admin");