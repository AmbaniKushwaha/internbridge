/**
 * InternBridge API Client
 * Centralized fetch wrapper communicating with Express backend via /api
 * with secure HttpOnly cookie credentials and automatic access-token refresh on expire
 */

const BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = `${BASE_URL}/api`;

let refreshPromise = null;
let autoRefreshTimer = null;

/**
 * Decode JWT expiration timestamp (milliseconds) from access token payload
 * without requiring client-side secrets.
 */
export const getTokenExpiration = (token) => {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload);
    return parsed.exp ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
};

/**
 * Automatically schedule proactive access token renewal before it expires.
 * Refreshes 1 minute before expiration so active users never encounter 401s.
 */
export const scheduleAutoRefresh = (token) => {
  if (autoRefreshTimer) {
    clearTimeout(autoRefreshTimer);
    autoRefreshTimer = null;
  }

  const currentToken = token || localStorage.getItem('internbridge_auth_token');
  const expMs = getTokenExpiration(currentToken);
  if (!expMs) return;

  const now = Date.now();
  const remainingMs = expMs - now;

  // Refresh 60 seconds before token expires; if already within 60s, refresh in 1s
  const bufferMs = 60 * 1000;
  const delay = Math.max(1000, remainingMs - bufferMs);

  autoRefreshTimer = setTimeout(async () => {
    try {
      const newToken = await refreshAccessToken();
      if (newToken) {
        scheduleAutoRefresh(newToken);
      }
    } catch (err) {
      console.warn('Background access-token renewal:', err.message);
    }
  }, delay);
};

/**
 * Cancel scheduled automatic token renewal (e.g. on logout)
 */
export const cancelAutoRefresh = () => {
  if (autoRefreshTimer) {
    clearTimeout(autoRefreshTimer);
    autoRefreshTimer = null;
  }
};

/**
 * Shared in-flight refresh promise to prevent concurrent duplicate refresh requests
 */
const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || (!data.accessToken && !data.token)) {
          throw new Error(data.message || 'Session expired. Please log in again.');
        }
        const newToken = data.accessToken || data.token;
        localStorage.setItem('internbridge_auth_token', newToken);

        // Schedule next automatic renewal for the new access token
        scheduleAutoRefresh(newToken);
        return newToken;
      } catch (err) {
        cancelAutoRefresh();
        localStorage.removeItem('internbridge_auth_token');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('auth:expired', {
              detail: { message: err.message || 'Session expired. Please sign in again.' },
            })
          );
        }
        throw err;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
};

/**
 * Unified request executor with:
 * - credentials: 'include' (HttpOnly cookies for accessToken & refreshToken)
 * - Bearer authorization header fallback
 * - Automatic 401 handling with transparent refresh & retry on token expire
 */
export const apiFetch = async (url, options = {}, isRetry = false) => {
  const token = localStorage.getItem('internbridge_auth_token');
  const headers = new Headers(options.headers || {});

  // Add Authorization header if available and not explicitly provided
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Set Content-Type to JSON if body is present and not FormData
  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const fetchOptions = {
    ...options,
    headers,
    credentials: 'include',
  };

  const res = await fetch(url, fetchOptions);

  // Check if this is an auth operation where 401 shouldn't trigger an automatic refresh loop
  const isAuthEndpoint =
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/logout');

  // Handle expired/invalid access tokens automatically
  if (res.status === 401 && !isAuthEndpoint && !isRetry) {
    try {
      const newToken = await refreshAccessToken();
      const retryHeaders = new Headers(options.headers || {});
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      return await apiFetch(url, { ...options, headers: retryHeaders }, true);
    } catch (refreshErr) {
      const error = new Error(refreshErr.message || 'Session expired. Please sign in again.');
      error.status = 401;
      error.code = 'TOKEN_EXPIRED';
      throw error;
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.message || `Request failed with status ${res.status}`;
    const error = new Error(errorMsg);
    error.status = res.status;
    error.code = data.code;
    throw error;
  }
  return data;
};

export const api = {
  // Authentication & Session Management
  auth: {
    login: async (email, password) => {
      const data = await apiFetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const token = data.accessToken || data.token;
      if (token) {
        localStorage.setItem('internbridge_auth_token', token);
        scheduleAutoRefresh(token);
      }
      return data;
    },
    register: async (userData) => {
      const data = await apiFetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      const token = data.accessToken || data.token;
      if (token) {
        localStorage.setItem('internbridge_auth_token', token);
        scheduleAutoRefresh(token);
      }
      return data;
    },
    refresh: async () => {
      return refreshAccessToken();
    },
    getMe: async () => {
      return apiFetch(`${API_BASE}/auth/me`);
    },
    updateProfile: async (userData) => {
      return apiFetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      });
    },
    changePassword: async (currentPassword, newPassword) => {
      return apiFetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
    },
    logout: async () => {
      cancelAutoRefresh();
      try {
        await apiFetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
        });
      } catch (e) {
        console.warn('Backend logout notification:', e.message);
      } finally {
        localStorage.removeItem('internbridge_auth_token');
      }
    },
  },

  // Media & ImageKit Uploads
  upload: {
    image: async (file) => {
      const formData = new FormData();
      formData.append('image', file);
      return apiFetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      });
    },
    avatar: async (file) => {
      const formData = new FormData();
      formData.append('avatar', file);
      return apiFetch(`${API_BASE}/upload/avatar`, {
        method: 'POST',
        body: formData,
      });
    },
    cover: async (file) => {
      const formData = new FormData();
      formData.append('cover', file);
      return apiFetch(`${API_BASE}/upload/cover`, {
        method: 'POST',
        body: formData,
      });
    },
    deleteAvatar: async () => {
      return apiFetch(`${API_BASE}/upload/avatar`, {
        method: 'DELETE',
      });
    },
    deleteCover: async () => {
      return apiFetch(`${API_BASE}/upload/cover`, {
        method: 'DELETE',
      });
    },
  },

  // Projects
  projects: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiFetch(`${API_BASE}/projects${query ? `?${query}` : ''}`);
    },
    getById: async (id) => {
      return apiFetch(`${API_BASE}/projects/${id}`);
    },
    getMyById: async (id) => {
      return apiFetch(`${API_BASE}/projects/my/${id}`);
    },
    create: async (projectData) => {
      return apiFetch(`${API_BASE}/projects`, {
        method: 'POST',
        body: JSON.stringify(projectData),
      });
    },
    update: async (id, projectData) => {
      return apiFetch(`${API_BASE}/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(projectData),
      });
    },
    updateStatus: async (id, status) => {
      return apiFetch(`${API_BASE}/projects/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    delete: async (id) => {
      return apiFetch(`${API_BASE}/projects/${id}`, {
        method: 'DELETE',
      });
    },
    getMyListed: async () => {
      return apiFetch(`${API_BASE}/projects/my/listed`);
    },
  },

  // Applications
  applications: {
    submit: async (appData) => {
      return apiFetch(`${API_BASE}/applications`, {
        method: 'POST',
        body: JSON.stringify(appData),
      });
    },
    getMy: async () => {
      return apiFetch(`${API_BASE}/applications/my`);
    },
    getProjectApplicants: async (projectId) => {
      return apiFetch(`${API_BASE}/applications/project/${projectId}`);
    },
    updateStatus: async (id, status) => {
      return apiFetch(`${API_BASE}/applications/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
  },

  // Teams & Squads
  teams: {
    getAll: async () => {
      return apiFetch(`${API_BASE}/teams`);
    },
    getById: async (id) => {
      return apiFetch(`${API_BASE}/teams/${id}`);
    },
    create: async (teamData) => {
      return apiFetch(`${API_BASE}/teams`, {
        method: 'POST',
        body: JSON.stringify(teamData),
      });
    },
    getMySquads: async () => {
      return apiFetch(`${API_BASE}/teams/my/squads`);
    },
    requestJoin: async (teamId) => {
      return apiFetch(`${API_BASE}/teams/${teamId}/join-request`, {
        method: 'POST',
      });
    },
    respondJoin: async (teamId, studentId, accept) => {
      return apiFetch(`${API_BASE}/teams/${teamId}/respond-request`, {
        method: 'POST',
        body: JSON.stringify({ studentId, accept }),
      });
    },
  },

  // Students
  students: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiFetch(`${API_BASE}/students${query ? `?${query}` : ''}`);
    },
    getById: async (id) => {
      return apiFetch(`${API_BASE}/students/${id}`);
    },
    updateProfile: async (profileData) => {
      return apiFetch(`${API_BASE}/students/profile`, {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });
    },
    addPortfolioItem: async (itemData) => {
      return apiFetch(`${API_BASE}/students/portfolio`, {
        method: 'POST',
        body: JSON.stringify(itemData),
      });
    },
    updatePortfolioItem: async (itemId, itemData) => {
      return apiFetch(`${API_BASE}/students/portfolio/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify(itemData),
      });
    },
    deletePortfolioItem: async (itemId) => {
      return apiFetch(`${API_BASE}/students/portfolio/${itemId}`, {
        method: 'DELETE',
      });
    },
  },

  // Businesses
  businesses: {
    getAll: async () => {
      return apiFetch(`${API_BASE}/businesses`);
    },
    getById: async (id) => {
      return apiFetch(`${API_BASE}/businesses/${id}`);
    },
    updateProfile: async (profileData) => {
      return apiFetch(`${API_BASE}/businesses/profile`, {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });
    },
  },

  // Notifications
  notifications: {
    getMy: async () => {
      return apiFetch(`${API_BASE}/notifications`);
    },
    markRead: async (id) => {
      return apiFetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
      });
    },
    markAllRead: async () => {
      return apiFetch(`${API_BASE}/notifications/mark-all-read`, {
        method: 'PATCH',
      });
    },
  },

  // Public Platform Statistics
  stats: {
    getPublic: async () => {
      return apiFetch(`${API_BASE}/stats`);
    },
  },
};
