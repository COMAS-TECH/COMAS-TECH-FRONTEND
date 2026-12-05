import axios from 'axios';

// ============================================
// CONFIGURACIÓN DE URL DEL BACKEND
// ============================================
const isProduction = import.meta.env.PROD;

const DEFAULT_API_URL = isProduction
  ? 'https://comas-tech-backend.onrender.com/api'
  : 'http://localhost:4000/api';

const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

// Base del servidor SIN /api (para archivos de /uploads)
const API_BASE = API_URL.replace(/\/api\/?$/, '');

// ============================================
// CLIENTE AXIOS
// ============================================
const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

// ============================================
// IMAGEN POR DEFECTO
// Vive en el FRONTEND: public/images/cursos/default.jpg
// ============================================
export const DEFAULT_COURSE_IMAGE = '/images/cursos/default.jpg';

// Clave del token (unificada)
const TOKEN_KEY = 'comastech-token';

// Inyecta el token en cada request si existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// HELPERS DE IMÁGENES
// ============================================

/**
 * Convierte una URL relativa en absoluta, respetando rutas del frontend.
 * - http/https/data:  → tal cual
 * - /images/...       → tal cual (asset del frontend)
 * - /uploads/...      → API_BASE + ruta (asset del backend)
 * - otra ruta relativa → API_BASE + ruta
 * - null/vacío        → null
 */
export function resolveImageUrl(url) {
  if (!url) return null;
  const u = String(url).trim();
  if (!u) return null;
  if (/^https?:\/\//i.test(u) || u.startsWith('data:')) return u;
  if (u.startsWith('/images/')) return u;          // frontend
  if (u.startsWith('/')) return `${API_BASE}${u}`; // backend
  return `${API_BASE}/${u}`;
}

/**
 * Portada de curso. Si no hay URL, devuelve la imagen por defecto del frontend.
 */
export function resolveCourseImage(url) {
  return resolveImageUrl(url) || DEFAULT_COURSE_IMAGE;
}

// ============================================
// AUTH
// ============================================
export const registerUser = (payload) =>
  api.post('/auth/register', payload).then((r) => r.data);
export const loginUser = (payload) =>
  api.post('/auth/login', payload).then((r) => r.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data);

// ============================================
// CURSOS
// ============================================
export const getCourses = () => api.get('/courses').then((r) => r.data);
export const getCourseById = (id) =>
  api.get(`/courses/${id}`).then((r) => r.data);

// ============================================
// ÓRDENES
// ============================================
export const createOrder = (payload) =>
  api.post('/orders', payload).then((r) => r.data);

export const uploadReceipt = (orderId, file) => {
  const fd = new FormData();
  fd.append('receipt', file);
  return api.post(`/orders/${orderId}/receipt`, fd).then((r) => r.data);
};

export const getMyOrders = () => api.get('/orders/me').then((r) => r.data);
export const getMyCourses = () =>
  api.get('/orders/me/courses').then((r) => r.data);

// ============================================
// ARCHIVOS PROTEGIDOS
// ============================================
export const getReceiptFile = (receiptUrl) => {
  const token = localStorage.getItem(TOKEN_KEY);
  return axios
    .get(`${API_BASE}${receiptUrl}`, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    .then((r) => ({
      url: URL.createObjectURL(r.data),
      type: r.data.type || '',
    }));
};

// ============================================
// ADMIN: ÓRDENES
// ============================================
export const adminStats = () => api.get('/admin/stats').then((r) => r.data);
export const adminListOrders = (status) =>
  api
    .get('/admin/orders', { params: status ? { status } : {} })
    .then((r) => r.data);
export const adminUpdateOrder = (id, payload) =>
  api.patch(`/admin/orders/${id}`, payload).then((r) => r.data);

// ============================================
// ADMIN: CURSOS
// ============================================

/**
 * Actualiza un curso. Si `file` existe, se envía multipart/form-data.
 * Si no, se envía JSON puro. El backend distingue ambos casos.
 *
 * @param {number} id
 * @param {object} data  Campos del curso (title, price, image_url, etc.)
 * @param {File|null} file  Archivo opcional para subir portada
 */
export const adminUpdateCourse = (id, data, file = null) => {
  if (file) {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, v);
    });
    fd.append('image', file);
    return api.put(`/courses/${id}`, fd).then((r) => r.data);
  }
  return api.put(`/courses/${id}`, data).then((r) => r.data);
};

// ============================================
// SETTINGS
// ============================================
export const getHomeVideo = () =>
  api.get('/settings/home-video').then((r) => r.data);

export const adminUpdateHomeVideo = (formData) =>
  api.put('/settings/home-video', formData).then((r) => r.data);

export const adminDeleteHomeVideo = () =>
  api.delete('/settings/home-video').then((r) => r.data);

// ============================================
// CONTACTO
// ============================================
export const sendContact = (payload) =>
  api.post('/contact', payload).then((r) => r.data);

// ============================================
// EXPORTS
// ============================================
export { API_BASE, API_URL, TOKEN_KEY };
export default api;

// ============================================
// RESEÑAS
// ============================================
export const getCourseReviews = (courseId) =>
  api.get(`/reviews/course/${courseId}`).then((r) => r.data);

export const createReview = (payload) =>
  api.post('/reviews', payload).then((r) => r.data);