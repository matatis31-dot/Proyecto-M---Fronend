import { CerrarSesion } from './CerrarSesion.js';

function obtenerExpiracionToken() {
  const token = sessionStorage.getItem('token');
  if (!token) return null;

  const partes = token.split('.');
  if (partes.length !== 3) return null;

  try {
    const payloadBase64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(payloadBase64));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function msRestantes() {
  const expiracion = obtenerExpiracionToken();
  return expiracion === null ? null : Math.max(0, expiracion - Date.now());
}

export function haySesionValida() {
  const restantes = msRestantes();
  return restantes !== null && restantes > 0;
}

export function cerrarSesionPorExpiracion() {
  CerrarSesion();
  window.location.replace('/?sesion=expirada');
}
