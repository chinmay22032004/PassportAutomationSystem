// api.js - Axios instance with auth and refresh handling
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_ROUTE, withCredentials: true });

let store = { getToken: () => null, setToken: () => {}, logout: () => {} };
export function setAuthStore(s) { store = s; }

api.interceptors.request.use((config) => {
  const t = store.getToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

let refreshing = false;
let queue = [];

async function refreshToken() {
  try {
    const { data } = await api.post('/auth/refresh');
    store.setToken(data.accessToken);
    return data.accessToken;
  } catch (e) {
    const msg = e?.response?.data?.message || '';
    const status = e?.response?.status;
    // If the backend says there's no refresh cookie, a hard reload often restores a valid state
    if (status === 401 && /no refresh token/i.test(msg) && typeof window !== 'undefined') {
      // Avoid recursion by scheduling a reload after the current tick
      setTimeout(() => window.location.reload(), 0);
    } else {
      store.logout();
    }
    throw e;
  }
}

api.interceptors.response.use(r => r, async (error) => {
  const original = error.config || {};
  // If 401 on login/register, don't attempt refresh; surface original error
  const isAuthEndpoint = typeof original.url === 'string' && (/\/auth\/login/.test(original.url) || /\/auth\/register/.test(original.url));
  if (error.response?.status === 401 && !original._retry && !isAuthEndpoint) {
    original._retry = true;
    if (refreshing) {
      return new Promise((resolve, reject) => {
        queue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }
    refreshing = true;
    try {
      const token = await refreshToken();
      queue.forEach(p => p.resolve(token));
      queue = [];
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (e) {
      queue.forEach(p => p.reject(e));
      queue = [];
      throw error; // propagate original 401
    } finally {
      refreshing = false;
    }
  }
  // For non-refreshable or auth endpoints, just reject so caller can show message
  return Promise.reject(error);
});

export default api;
