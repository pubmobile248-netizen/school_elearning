import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

export const api = axios.create({
  baseURL: "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function useApi() {
  const auth = useAuth();
  return {
    get: api.get,
    post: api.post,
    put: api.put,
    delete: api.delete,
    auth
  };
}
