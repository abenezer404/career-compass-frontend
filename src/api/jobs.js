// src/api/jobs.js
import api from "./Client";

export const createJob = (data) => api.post("/api/jobs", data);
export const listJobs = () => api.get("/api/jobs");
export const applyJob = (jobId) => api.post(`/api/applications/${jobId}`);
export const listApplications = () => api.get("/api/applications");