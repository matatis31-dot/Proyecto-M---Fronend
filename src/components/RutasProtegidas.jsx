
import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { cerrarSesionPorExpiracion, haySesionValida, msRestantes } from '../utils/ControlSesion';
import { rutaInicioPorRol } from '../utils/roles';

/**
 * Protege una pantalla:
 *  - sin token            -> login
 *  - sesión vencida       -> login con aviso de "sesión expirada"
 *  - rol sin permiso      -> lo manda a SU pantalla de inicio (no al login, para no cerrarle la sesión por error)
 * Además programa el cierre automático de la sesión justo cuando vence el token.
 */
function RutasProtegidas({ children, rolesPermitidos }) {
  const token = sessionStorage.getItem('token');
  const rol = sessionStorage.getItem('role');
  const sesionValida = haySesionValida();

  useEffect(() => {
    if (!sesionValida) return undefined;

    const ms = msRestantes();
    if (ms === null) return undefined;

    const temporizador = setTimeout(cerrarSesionPorExpiracion, ms);
    return () => clearTimeout(temporizador);
  }, [sesionValida]);

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (!sesionValida) {
    sessionStorage.clear();
    return <Navigate to="/?sesion=expirada" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(rol)) {
    return <Navigate to={rutaInicioPorRol(rol)} replace />;
  }

  return children;
}

export default RutasProtegidas;