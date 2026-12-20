import axios from 'axios';


let baseURL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
if (!baseURL) {
  if (import.meta.env.PROD) {
    baseURL = '/api';
  } else {
    baseURL = 'http://localhost:5000/api';
  }
}

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enables HTTP-only cookies transmission
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Share one in-flight refresh across requests in this tab. Rotation endpoints
// must not receive several simultaneous refreshes for the same session.
let refreshRequest = null;
function refreshSession() {
  if (!refreshRequest) {
    const storedRefreshToken = localStorage.getItem('refreshToken');
    refreshRequest = axios.post(`${api.defaults.baseURL || baseURL}/auth/refresh`,
      { refreshToken: storedRefreshToken || undefined },
      { withCredentials: true, timeout: 12000 }
    ).finally(() => { refreshRequest = null; });
  }
  return refreshRequest;
}

// Automatic token refresh interceptor & server failover
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized with Refresh Token rotation
    if (
      error.response &&
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/signup')
    ) {
      originalRequest._retry = true;

      try {
        const refreshRes = await refreshSession();

        if (refreshRes.data && refreshRes.data.success) {
          const newToken = refreshRes.data.data?.token || refreshRes.data.token;
          const newRefreshToken = refreshRes.data.data?.refreshToken || refreshRes.data.refreshToken;

          if (newToken) {
            localStorage.setItem('token', newToken);
            if (newRefreshToken) {
              localStorage.setItem('refreshToken', newRefreshToken);
            }
            api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshErr) {
        // Network outages are not proof that a session has expired.
        const status = refreshErr.response?.status;
        if (status === 401 || status === 403) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
          }
        } else {
          return Promise.reject(refreshErr);
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
