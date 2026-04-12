import axios, { AxiosError } from 'axios';

// Vite env path for base URL. Fallback to localhost:9088
const baseURL =
  import.meta.env.VITE_API_URL || "https://sopnil-saaj-backend.onrender.com";

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token from persisted auth store
apiClient.interceptors.request.use(
  (config) => {
    try {
      const authStorage = localStorage.getItem('auth-store');
      if (authStorage) {
        const { state } = JSON.parse(authStorage);
        if (state && state.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      }
    } catch (e) {
      console.error('Error parsing auth token', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Extracts a human-readable message from an API error.
 * Backend always returns: { success, statusCode, message, path, timestamp }
 */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (!error) return fallback;
  const axiosErr = error as AxiosError<{ message: string | string[] }>;

  // No response = network/CORS/timeout error
  if (!axiosErr.response) {
    if (axiosErr.code === 'ERR_NETWORK') return 'Network error – please check your connection';
    if (axiosErr.code === 'ECONNABORTED') return 'Request timed out – please try again';
    return axiosErr.message || fallback;
  }

  const { data, status } = axiosErr.response;

  // Handle array messages (class-validator sends string[])
  if (Array.isArray(data?.message)) return data.message[0];
  if (typeof data?.message === 'string' && data.message) return data.message;

  // HTTP status fallbacks
  if (status === 401) return 'You are not authorised. Please login.';
  if (status === 403) return 'You do not have permission to do that.';
  if (status === 404) return 'The requested resource was not found.';
  if (status === 422) return 'Invalid data submitted. Please check your inputs.';
  if (status >= 500) return 'Server error – please try again later.';

  return fallback;
}

// Response interceptor: normalize errors + handle 401 global logout
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message: string | string[] }>) => {
    const status = error.response?.status;

    // Auto-logout on 401 (token expired / invalid)
    if (status === 401) {
      try {
        localStorage.removeItem('auth-store');
        localStorage.removeItem('cart-store');
        localStorage.removeItem('wishlist-store');
      } catch (_) { /* ignore */ }
    }

    // Attach a clean message to the error so callers can do: error.message
    const cleanMsg = getErrorMessage(error);
    error.message = cleanMsg;

    return Promise.reject(error);
  }
);
