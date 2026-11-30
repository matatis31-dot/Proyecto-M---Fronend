import { cerrarSesionPorExpiracion } from '../utils/ControlSesion';

const API_URL = 'http://localhost:8080';

/**
 * Cliente para hablar con la API REST. Hace tres cosas:
 *  1) Agrega el token JWT en el header Authorization.
 *  2) 401 -> la sesión venció o no es válida: se cierra y se manda al login.
 *  3) Cualquier otro error: lanza un Error con el mensaje que envía el backend (campo "mensaje").
 */
export async function apiFetch(endpoint, options = {}) {
  const token = sessionStorage.getItem('token');

  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté encendido.');
  }

  if (response.status === 401) {
    cerrarSesionPorExpiracion();
    throw new Error('Sesión vencida o no autorizada');
  }

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    let mensaje =
      response.status === 403 ? 'No tienes permisos para esta operación' : 'Error en la petición';

    try {
      const data = await response.json();
      mensaje = data.mensaje || data.detail || data.message || mensaje;
    } catch {
      // Respuesta sin JSON
    }

    throw new Error(mensaje);
  }

  return response.json();
}

/* Agrega el token JWT



Se conecta al backend



Detecta errores 401



Detecta errores 403



Detecta otros errores HTTP



Devuelve los datos recibidos*/