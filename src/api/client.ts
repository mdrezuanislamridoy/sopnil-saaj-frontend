import axios, { AxiosError } from 'axios';
import { useAuthStore } from '../store/authStore';

export const API_URL = import.meta.env.VITE_API_URL || 'https://sopnil-saaj-backend.onrender.com';

const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Handle FormData - don't set Content-Type, let browser handle it
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      // For JSON requests
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    // Check if it's an unauthorized error
    if (error.response?.status === 401) {
      // Clear store to force re-login if unauthorized
      useAuthStore.setState({
        user: null,
        token: null,
        refreshToken: null,
        verificationToken: null,
        isAuthenticated: false,
        profileFetched: false,
      });
      localStorage.removeItem("auth-store");
    }
    return Promise.reject(error);
  },
);

export { apiClient };

/**
 * Helper to extract error message from API response
 */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (!error) return fallback;
  
  const axiosErr = error as AxiosError<{ message: string | string[]; errors?: string[] }>;

  // No response = network error
  if (!axiosErr.response) {
    if (axiosErr.code === 'ERR_NETWORK') return 'Network error – please check your connection';
    if (axiosErr.code === 'ECONNABORTED') return 'Request timed out – please try again';
    return axiosErr.message || fallback;
  }

  const { data, status } = axiosErr.response;

  // Handle validation errors
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0];
  }

  // Handle message array
  if (Array.isArray(data?.message)) return data.message[0];
  if (typeof data?.message === 'string' && data.message) return data.message;

  // HTTP status fallbacks
  if (status === 400) return 'Bad request – please check your input';
  if (status === 401) return 'Unauthorized – please login again';
  if (status === 403) return 'Forbidden – you do not have permission';
  if (status === 404) return 'Not found – the resource does not exist';
  if (status === 422) return 'Invalid data – please check your inputs';
  if (status >= 500) return 'Server error – please try again later';

  return fallback;
}
