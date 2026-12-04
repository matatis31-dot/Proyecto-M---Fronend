import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../css/index.css';
import logo from '../assets/logo.png';
import { CerrarSesion } from '../utils/CerrarSesion.js';

function NavbarJefe() {
  const navigate = useNavigate();

  // Estado para cambiar entre modo oscuro y claro
  const [temaClaro, setTemaClaro] = useState(
    () => localStorage.getItem('tema') === 'claro'
  );

  // Estado para el reloj en vivo
  const [hora, setHora] = useState(new Date());

  useEffect(() => {
    document.body.classList.toggle('tema-claro', temaClaro);
    localStorage.setItem('tema', temaClaro ? 'claro' : 'oscuro');
  }, [temaClaro]);

  useEffect(() => {
    const timer = setInterval(() => setHora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const horaActual = hora.getHours();
  const enTurno = horaActual >= 7 && horaActual < 18;

  function logout() {
    CerrarSesion();
    navigate('/', { replace: true });
  }

  return (
    <header className="header-principal navbar navbar-expand-lg navbar-jefe">
      <div className="container-fluid container-header">
        <div className="logo-marca-wrapper d-flex align-items-center">
          <img
            src={logo}
            alt="Logo Taller Chaparro"
            className="logo-header me-2"
            style={{ width: '68px', height: '45px', objectFit: 'contain' }}
          />
          <h1 className="marca m-0">TALLER CHAPARRO</h1>

          <span
            className="ms-2 d-none d-xl-inline-block"
            style={{
              fontSize: '11px',
              padding: '4px 11px',
              borderRadius: '999px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              background: enTurno ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)',
              color: enTurno ? '#34d399' : '#fbbf24',
              border: `1px solid ${enTurno ? 'rgba(52,211,153,0.4)' : 'rgba(251,191,36,0.4)'}`
            }}
          >
            {enTurno ? '● Taller Abierto' : '● Fuera de Turno'} ·{' '}
            {hora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <button
          className="navbar-toggler custom-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <nav className="collapse navbar-collapse navegar" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item">
              <NavLink className="nav-link" to="/Inicio">Inicio</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/Pedidos">Pedidos</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/ProveedoresGestion">Proveedores</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/Facturas">Facturas</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/Calificaciones">Calificaciones</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/GestionClientes">Clientes</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/GestionUsuarios">Usuarios</NavLink>
            </li>

            <li className="nav-item ms-2">
              <button
                type="button"
                className="btn-tema-toggle"
                onClick={() => setTemaClaro(!temaClaro)}
                title="Cambiar entre modo oscuro y claro"
              >
                {temaClaro ? '🌙 Oscuro' : '☀️ Claro'}
              </button>
            </li>

            <li className="nav-item ms-2">
              <button className="btn btn-login-nav" onClick={logout}>
                Cerrar Sesion
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default NavbarJefe;
