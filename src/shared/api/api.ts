import axios from "axios";

function normalizeBaseUrl(raw?: string): string {
  const defaultPath = "/api/v1";
  if (!raw || typeof raw !== "string") return defaultPath;
  try {
    const isAbsolute = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw);
    if (isAbsolute) {
      const parsed = new URL(raw);
      const hasPath = parsed.pathname && parsed.pathname !== "/";
      const path = hasPath ? parsed.pathname.replace(/\/$/, "") : defaultPath;
      return `${parsed.protocol}//${parsed.host}${path}`;
    } else {
      return raw.startsWith("/") ? raw : `/${raw}`;
    }
  } catch {
    return raw || defaultPath;
  }
}

const BASE_URL = normalizeBaseUrl((import.meta as any)?.env?.VITE_API_URL);
 
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  const url = (config && config.url) || "";
  const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/refresh");
  if (!isAuthEndpoint && token && config && config.headers) {
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshPromise: any = null;

api.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
      const isPaginated = response.data.content !== undefined && 
                         (response.data.total !== undefined || response.data.last !== undefined);
      
      if (!isPaginated) {
        if (response.data.content && Array.isArray(response.data.content)) {
          response.data = response.data.content;
        } else if (response.data.achievements && Array.isArray(response.data.achievements)) {
          response.data = response.data.achievements;
        }
      }
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    const url = (originalRequest && originalRequest.url) || "";
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/refresh");

    if (error.response && error.response.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing && refreshPromise) {
        return refreshPromise.then(function () {
          var token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
          if (token && originalRequest && originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      var storedRefreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
      if (!storedRefreshToken) {
        isRefreshing = false;
        throw error;
      }

      refreshPromise = api
        .post(
          "/auth/refresh",
          { refreshToken: storedRefreshToken },
          { headers: { "Content-Type": "application/json" } }
        )
        .then(function (refreshResponse) {
          var data = refreshResponse && refreshResponse.data ? refreshResponse.data : {};
          var newAccessToken = data.accessToken;
          var newRefreshToken = data.refreshToken;
          if (typeof window !== "undefined") {
            if (newAccessToken) localStorage.setItem("accessToken", newAccessToken);
            if (newRefreshToken) localStorage.setItem("refreshToken", newRefreshToken);
          }
          isRefreshing = false;
          return data;
        })
        .catch(function (e) {
          isRefreshing = false;
          throw e;
        });

      return refreshPromise.then(function (data) {
        var token = data && data.accessToken ? data.accessToken : (typeof window !== "undefined" ? localStorage.getItem("accessToken") : null);
        if (token && originalRequest && originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
        }
        return api(originalRequest);
      });
    }

    throw error;
  }
);
