import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("admin_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────
export const login = (email: string, password: string) =>
  api.post("/auth/login", { email, password });

// ── Dashboard ─────────────────────────────────────────────────
export const getDashboard = () => api.get("/dashboard");

// ── Products ──────────────────────────────────────────────────
export const getProducts = (params?: object) => api.get("/products", { params });
export const getProduct = (slug: string) => api.get(`/products/${slug}`);
export const createProduct = (data: FormData) =>
  api.post("/products", data, { headers: { "Content-Type": "multipart/form-data" } });
export const updateProduct = (id: string, data: FormData) =>
  api.put(`/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteProduct = (id: string) => api.delete(`/products/${id}`);

// ── Categories ────────────────────────────────────────────────
export const getCategories = () => api.get("/products/categories");
export const createCategory = (name: string) => api.post("/products/categories", { name });

// ── Inventory ─────────────────────────────────────────────────
export const getInventory = () => api.get("/inventory");
export const updateStock = (id: string, data: { stock?: number; min_stock?: number }) =>
  api.put(`/inventory/${id}/stock`, data);

// ── Orders ────────────────────────────────────────────────────
export const getOrders = (params?: object) => api.get("/orders", { params });
export const getOrder = (id: string) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id: string, status: string, note?: string) =>
  api.put(`/orders/${id}/status`, { status, note });

// ── Bookings ──────────────────────────────────────────────────
export const getBookings = (params?: object) => api.get("/bookings", { params });
export const updateBookingStatus = (id: string, data: object) =>
  api.put(`/bookings/${id}/status`, data);

// ── Customers ─────────────────────────────────────────────────
export const getCustomers = (params?: object) => api.get("/customers", { params });
export const getCustomer = (id: string) => api.get(`/customers/${id}`);

// ── Reviews ───────────────────────────────────────────────────
export const getReviews = (params?: object) => api.get("/reviews", { params });
export const moderateReview = (id: string, action: string) =>
  api.put(`/reviews/${id}`, { action });

// ── Settings ──────────────────────────────────────────────────
export const getSettings = () => api.get("/settings");
export const updateSettings = (data: object) => api.put("/settings", data);
