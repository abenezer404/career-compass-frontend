import api from "./Client";

// Seeker: list my applications
export const listApplications = () => api.get("/api/applications/me");

// Employer: list applications for jobs they posted
export const listApplicationsByEmployer = () => api.get("/api/applications/employer");

// Admin: list all applications
export const listAllApplications = () => api.get("/api/applications/admin");