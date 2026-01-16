import axios from "axios";

const client = axios.create({
    baseURL: "http://localhost:8081",
    headers: {
        "Content-Type": "application/json",
    },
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
        } catch (e) {
            console.error("Bad auth data in localStorage");
        }
    }
    return config;
});

export default client;