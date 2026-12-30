import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD
    ? 'https://ai-mock-interview-xnfn.onrender.com'
    : 'http://localhost:5000');

// In-memory access token storage prevents XSS token exfiltration from localStorage
let accessToken = null;
let refreshPromise = null;

export function getAccessToken() {
    return accessToken;
}

export function setAccessToken(token) {
    accessToken = token || null;
}

export function clearAccessToken() {
    accessToken = null;
}

/**
 * Single-flight refresh helper: concurrent callers share one /api/auth/refresh request.
 */
export async function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${BASE_URL}/api/auth/refresh`, {}, { withCredentials: true })
            .then((res) => {
                const newAccessToken = res.data?.accessToken || null;
                setAccessToken(newAccessToken);
                window.dispatchEvent(new Event('authChange'));
                return newAccessToken;
            })
            .catch((err) => {
                clearAccessToken();
                window.dispatchEvent(new Event('authChange'));
                throw err;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

// Custom Axios instance pointing to the backend
const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true // Sends HttpOnly refreshToken cookie automatically
});

// Request Interceptor: Attach in-memory accessToken to Authorization header
api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
}, (error) => Promise.reject(error));

// Response Interceptor: Silently refresh expired access token (single-flight) and retry
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response &&
            error.response.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url.includes('/api/auth/refresh') &&
            !originalRequest.url.includes('/api/auth/logout')
        ) {
            originalRequest._retry = true;

            try {
                const newAccessToken = await refreshAccessToken();
                if (newAccessToken) {
                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
