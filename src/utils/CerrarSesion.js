// ============================================================================
// Control de la sesión del usuario (token JWT + fecha de expiración)
// Todo vive en sessionStorage: cada pestaña tiene su propia sesión y se borra al cerrarla.
// ============================================================================

const CLAVES = ['token', 'role', 'userId', 'correo', 'nombre', 'expiresAt'];

export function CerrarSesion() {
  sessionStorage.clear();
  localStorage.clear();
  window.location.href = '/';
}

/** Guarda la respuesta del login. */
export function guardarSesion(data) {
  sessionStorage.setItem('token', data.token);
  sessionStorage.setItem('role', data.role);
  sessionStorage.setItem('userId', data.id ?? '');
  sessionStorage.setItem('correo', data.correo ?? '');
  sessionStorage.setItem('nombre', data.nombre ?? '');
  sessionStorage.setItem('expiresAt', data.expiresAt ?? '');
}

export function obtenerSesion() {
  return Object.fromEntries(CLAVES.map((k) => [k, sessionStorage.getItem(k)]));
}

/** Milisegundos que le quedan a la sesión (null si el backend no envió fecha de expiración). */
export function msRestantes() {
  const expiresAt = sessionStorage.getItem('expiresAt');
  if (!expiresAt) return null;
  const fin = new Date(expiresAt).getTime();
  if (Number.isNaN(fin)) return null;
  return fin - Date.now();
}

/** true si hay token y todavía no ha vencido. */
export function haySesionValida() {
  if (!sessionStorage.getItem('token')) return false;
  const ms = msRestantes();
  return ms === null || ms > 0;
}

// Se mantiene por compatibilidad con el código anterior
export function verificarSesion() {
  const valida = haySesionValida();
  if (!valida) sessionStorage.clear();
  return valida;
}

/** Cierra la sesión y manda al login avisando que expiró. */
export function cerrarSesionPorExpiracion() {
  sessionStorage.clear();
  window.location.href = '/?sesion=expirada';
}
