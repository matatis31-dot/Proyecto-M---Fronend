// ============================================================================
// Roles y permisos del sistema (deben coincidir con UserRole y SecurityConfig del backend)
// ============================================================================

// A qué pantalla entra cada rol al iniciar sesión
export const RUTA_POR_ROL = {
  SUPER_ADMIN: '/Inicio',
  ADMIN: '/Inicio',
  ADMINISTRATIVO: '/Inventario',
  AUXILIAR: '/GestionClientes',
  MECANICO: '/AsignarServicios',
};

// Qué roles pueden entrar a cada módulo
export const PERMISOS_RUTAS = {
  inicio: ['SUPER_ADMIN', 'ADMIN'],
  pedidos: ['SUPER_ADMIN', 'ADMIN'],
  proveedores: ['SUPER_ADMIN', 'ADMIN'],
  facturas: ['SUPER_ADMIN', 'ADMIN'],
  calificaciones: ['SUPER_ADMIN', 'ADMIN'],
  inventario: ['SUPER_ADMIN', 'ADMIN', 'ADMINISTRATIVO'],
  clientes: ['SUPER_ADMIN', 'ADMIN', 'AUXILIAR'],
  servicios: ['SUPER_ADMIN', 'ADMIN', 'MECANICO'],
  usuarios: ['SUPER_ADMIN'],
};

// Roles que el SUPER_ADMIN puede asignar a un colaborador (SUPER_ADMIN no se asigna desde la interfaz)
export const ROLES_ASIGNABLES = ['ADMIN', 'ADMINISTRATIVO', 'AUXILIAR', 'MECANICO'];

export const DESCRIPCION_ROL = {
  SUPER_ADMIN: 'Control total del sistema',
  ADMIN: 'Pedidos, proveedores, clientes, inventario y servicios',
  ADMINISTRATIVO: 'Inventario',
  AUXILIAR: 'Clientes y vehículos',
  MECANICO: 'Servicios y asignaciones',
};

// Dominio de correo permitido para los colaboradores (el backend lo valida también)
export const DOMINIO_CORREO = '@betancourt.com';

export function rutaInicioPorRol(rol) {
  return RUTA_POR_ROL[rol] || '/';
}
