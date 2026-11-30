import { guardarSesion } from '../utils/ControlSesion';

const API_URL = 'http://localhost:8080/api/auth';

/**
 * Inicia sesión. Si las credenciales son correctas guarda en sessionStorage:
 * token, rol, id, nombre, correo y la fecha en que expira la sesión.
 */
export async function iniciarSesion(correo, password) {
  let response;
  try {
    response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password }),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté encendido.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.mensaje || data.detail || 'Error al iniciar sesión');
  }

  guardarSesion(data);
  return data;
}

/** Consulta al backend quién es el usuario del token actual (sirve para validar que la sesión siga viva). */
export async function obtenerPerfil() {
  const token = sessionStorage.getItem('token');

  if (!token) {
    throw new Error('No hay una sesión iniciada');
  }

  const response = await fetch(`${API_URL}/me`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error('Sesión inválida');
  }

  return await response.json();
}

export function cerrarSesion() {
  sessionStorage.clear();
  window.location.href = '/';
}