// ============================================================================
// Configuración global de axios (lo usan pedidos, clientes e inicio).
//  - Agrega el token JWT a cada petición.
//  - Si el backend responde 401 (sesión vencida o inválida) cierra la sesión y manda al login.
// Se importa una sola vez en main.jsx.
// ============================================================================
import axios from 'axios';

const esLogin = (url = '') => url.includes('/api/auth/login');

axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token && !config.headers?.Authorization && !esLogin(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    // Un 401 en el login significa "credenciales incorrectas": NO es una sesión vencida
    if (error.response?.status === 401 && !esLogin(error.config?.url)) {
      sessionStorage.clear();
      window.location.href = '/?sesion=expirada';
    }
    return Promise.reject(error);
  }
);
