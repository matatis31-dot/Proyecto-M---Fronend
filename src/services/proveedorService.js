import { apiFetch } from './api';

// Proveedores: API REST de Spring (/api/v1/proveedores). Requiere rol SUPER_ADMIN o ADMIN.
export function listarProveedores() {
  return apiFetch('/api/v1/proveedores');
}

export function crearProveedor(datos) {
  return apiFetch('/api/v1/proveedores', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function actualizarProveedor(id, datos) {
  return apiFetch(`/api/v1/proveedores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export function eliminarProveedor(id) {
  return apiFetch(`/api/v1/proveedores/${id}`, { method: 'DELETE' });
}
