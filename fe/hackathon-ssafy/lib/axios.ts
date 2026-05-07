import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Axios 1.x defaults to Content-Type: application/json, which causes transformRequest
// to JSON-serialize FormData instead of sending it as multipart/form-data.
// Deleting the header here lets the browser set the correct multipart boundary.
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

export default api;
