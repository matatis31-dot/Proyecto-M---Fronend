import { CerrarSesion } from '../utils/CerrarSesion.js';

/** Barra mínima con el usuario en sesión y el botón de cerrar sesión (para pantallas que no tienen navbar propio). */
function BarraSesion() {
  const nombre = sessionStorage.getItem('nombre');
  const rol = sessionStorage.getItem('role');

  return (
    <div
      className="d-flex justify-content-between align-items-center px-3 py-2"
      style={{ background: '#12121f', color: '#f1f1f4', borderBottom: '1px solid #2b2152' }}
    >
      <span>
        {nombre ? `${nombre} · ` : ''}
        <small style={{ color: '#a3a3b8' }}>{rol}</small>
      </span>
      <button className="btn btn-sm btn-outline-light" onClick={CerrarSesion}>
        Cerrar sesión
      </button>
    </div>
  );
}

export default BarraSesion;
