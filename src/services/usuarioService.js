
import { apiFetch } from './api';

export function listarUsuarios() {
  return apiFetch('/api/v1/users?page=0&size=100');
}

export function crearUsuario(datos) {
  return apiFetch('/api/v1/users', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function cambiarRol(id, role) {
  return apiFetch(`/api/v1/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export function cambiarEstado(id, isActive) {
  return apiFetch(`/api/v1/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
}

export function editarUsuario(id, datos) {
  return apiFetch(`/api/v1/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}
