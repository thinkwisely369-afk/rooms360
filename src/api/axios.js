import axios from 'axios';

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true, // Required for Sanctum cookie-based auth or cross-origin requests
});

// Attach token from user object stored in localStorage
instance.interceptors.request.use((config) => {
    try {
        const raw = localStorage.getItem('user');
        const token = raw ? JSON.parse(raw)?.token : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch {
        // corrupted localStorage — ignore, request proceeds without auth header
    }
    return config;
});

export default instance;
