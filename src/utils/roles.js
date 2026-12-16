const RUTA_INICIO_POR_ROL = {
  SUPER_ADMIN: '/Inicio',
  ADMIN: '/Inventario',
  MECANICO: '/AsignarServicios',
  CLIENTE: '/GestionClientes',
};

export function rutaInicioPorRol(rol) {
  return RUTA_INICIO_POR_ROL[rol] ?? '/';
}
