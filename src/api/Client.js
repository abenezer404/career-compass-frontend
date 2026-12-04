import axios from "axios";
import { handleMockRequest } from "./mockServer";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8081",
  headers: {
    "Content-Type": "application/json",
  },
  ...(USE_MOCK ? { adapter: handleMockRequest } : {}),
});

// CRITICAL: This interceptor sends the token on EVERY request
client.interceptors.request.use((config) => {
  const authData = localStorage.getItem("auth");
  if (authData) {
    try {
      const parsed = JSON.parse(authData);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch {
      console.error("Bad auth data in localStorage");
    }
  }
  return config;
});

export default client;
