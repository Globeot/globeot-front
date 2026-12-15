import axios from "axios";
import { resetAmplitudeUser } from "./amplitude";

const api = axios.create({
  baseURL: "https://globetback.duckdns.org/api/v1",
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window === "undefined") {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    // 관리자 전용 API의 403(ADMIN4031)은 "권한 없음"이라 로그아웃시키지 않음
    const isAdminOnly = error.response?.data?.code === "ADMIN4031";

    if ((status === 401 || status === 403) && !isAdminOnly) {
      const hadToken = !!localStorage.getItem("accessToken");

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      resetAmplitudeUser();
      
      window.dispatchEvent(new Event("auth-changed"));

      if (hadToken) {
        alert("로그인이 만료되었습니다. 다시 로그인해주세요.");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
