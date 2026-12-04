import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';

import InicioJefe from './pages/InicioJefe.jsx';
import GestionUsuarios from './pages/GestionUsuarios.jsx';
import Pedidos from './pages/Pedidos.jsx';
import Proveedores from './pages/Proveedores.jsx';
import GestionClientes from './pages/GestionClientes.jsx';
import Inventario from './pages/inventario.jsx';
import Pro_Facturas from './pages/Pro_Facturas.jsx';
import Pro_Calificacion from './pages/Pro_Calificacion.jsx';
import AsignarServicios from './pages/AsignarServicios.jsx';
import ProteccionPaginas from './components/RutasProtegidas.jsx';
import Trabajador from './pages/trabajador.jsx';
<<<<<<< HEAD
import RecuperarContrasena from './pages/RecuperarContrasena.jsx';
=======
import RecuperarPassword from './pages/RecuperarPassword.jsx';
>>>>>>> 028f2e9a805f296431b5729f9516bdec063fada6
import img1 from './assets/img1.png';
import img2 from './assets/img2.png';
import img3 from './assets/img3.png';
import logo from './assets/logo.png';

import './App.css';

const LOGIN_URL = 'http://localhost:8080/api/auth/login';

// Ruta de inicio según el rol que devuelve el backend
const RUTA_POR_ROL = {
  SUPER_ADMIN: '/Inicio',
  ADMIN: '/Inventario',
  MECANICO: '/AsignarServicios',
  CLIENTE: '/GestionClientes',
  TRABAJADOR: '/trabajador',
};

const SLIDES = [
  { src: img1, alt: 'Instalaciones 1' },
  { src: img2, alt: 'Equipo de trabajo 2' },
  { src: img3, alt: 'Atención al cliente 3' },
];

const SERVICIOS = [
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-motorcycle"></i>,
    titulo: 'Mantenimiento General',
    descripcion: 'Revisión preventiva, cambio de aceite, filtros y puesta a punto completa.',
  },
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-laptop-code"></i>,
    titulo: 'Diagnóstico por Escáner',
    descripcion: 'Detección rápida y precisa de fallas electrónicas y sensores del motor.',
  },
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-truck-medical"></i>,
    titulo: 'Neumaticos',
    descripcion: 'Ofrecen asesoramiento según el uso del vehículo, como turismo, SUV, industrial, y cuentan con un buen catálogo de neumáticos.',
  },
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-car-burst"></i>,
    titulo: 'Sistema de frenos',
    descripcion: 'Cambio de pastillas, bandas, discos, campanas, rectificación y purga del líquido de frenos.',
  },
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-temperature-three-quarters"></i>,
    titulo: 'Sistema de refrigeración',
    descripcion: 'Mantenimiento o cambio de radiador, bomba de agua, termostato y motoventilador.',
  },
  {
    icono: <i className="fa-sharp-duotone fa-solid fa-oil-can"></i>,
    titulo: 'Cambio de aceite y filtros',
    descripcion: 'Sustitución de aceite de motor, filtro de aceite, filtro de aire, filtro de combustible y filtro de cabina.',
  },
];

function Landing() {
  const navigate = useNavigate();

  // --- Estados del Login (Backend intacto) ---
  const [mensaje, setMensaje] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // --- Estados de la interfaz Taller Chaparro ---
  const [indiceActual, setIndiceActual] = useState(0);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [panelActivo, setPanelActivo] = useState(null);
  const dropdownRef = useRef(null);

  // Avance automático del carrusel cada 4 segundos
  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
    return () => clearInterval(intervalo);
  }, []);

  // Cerrar el menú desplegable al hacer clic fuera
  useEffect(() => {
    const manejarClicFuera = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    window.addEventListener('click', manejarClicFuera);
    return () => window.removeEventListener('click', manejarClicFuera);
  }, []);

  const moverCarrusel = (direccion) => {
    setIndiceActual((prev) => (prev + direccion + SLIDES.length) % SLIDES.length);
  };

  const togglePanel = (panel) => {
    setPanelActivo((prev) => (prev === panel ? null : panel));
  };

  // --- Lógica de autenticación (sin cambios) ---
  async function login(e) {
    e.preventDefault();
    setMensaje('');

    if (!email || !password) {
      setMensaje('Correo y contraseña obligatorios');
      return;
    }

    try {
      const { data } = await axios.post(LOGIN_URL, { correo: email, password });

      const destino = RUTA_POR_ROL[data.role];
      if (!destino) {
        console.warn('Rol no reconocido:', data.role);
        setMensaje('Tu rol no tiene acceso configurado');
        return;
      }

      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('role', data.role);
      sessionStorage.setItem('nombre', data.nombre || '');
      sessionStorage.setItem('correo', data.correo || email);
      
      // Limpia el modal de Bootstrap antes de navegar
      document.body.classList.remove('modal-open');
      document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '';

      Swal.fire(`¡Bienvenido/a ${data.nombre}!`);
      navigate(destino);
    } catch (error) {
      if (error.response?.status === 401) {
        setMensaje('Correo o contraseña incorrectos');
      } else {
        setMensaje('Error al conectar con el servidor');
      }
      console.error(error);
    }
  }

  function abrirRecuperacion(e) {
    e.preventDefault();
    document.body.classList.remove('modal-open');
    document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
    document.body.style.overflow = 'unset';
    document.body.style.paddingRight = '';
    navigate('/recuperar-contrasena');
  }

  return (
    <>
      {/* Reglas responsivas integradas para adaptar el diseño a celular, tablet y escritorio */}
      <style>{`
        .servicios-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.5rem;
          width: 100%;
          box-sizing: border-box;
        }

        .servicio-icono {
          font-size: 2.3rem;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 768px) {
          .navbar-chaparro {
            flex-direction: column;
            gap: 0.75rem;
            padding: 0.9rem 1rem;
            text-align: center;
          }

          .navbar-title {
            justify-content: center;
          }

          .navbar-title h1 {
            font-size: 1.35rem;
          }

          .navbar-right {
            width: 100%;
            justify-content: space-between;
          }

          .visitanos-botones {
            flex-direction: column;
            align-items: stretch;
            gap: 0.65rem;
            padding: 0 1rem;
          }

          .visitanos-btn {
            width: 100%;
          }

          .panel-desplegable {
            width: 92%;
            margin: 1rem auto;
            padding: 1rem;
          }

          .servicios-seccion {
            padding: 1.5rem 1rem;
          }

          .seccion-titulo {
            padding: 1.5rem 1rem;
          }

          .seccion-titulo h1 {
            font-size: 1.4rem;
          }

          .seccion-titulo h3 {
            font-size: 1rem;
            line-height: 1.5;
          }
        }

        @media (max-width: 480px) {
          .servicios-grid {
            grid-template-columns: 1fr;
          }

          .slide img {
            height: 220px;
            object-fit: cover;
          }

          .lista-horarios li {
            flex-direction: column;
            gap: 0.25rem;
            text-align: center;
          }
        }
      `}</style>

      <header className="navbar-chaparro">
        {/* 1. Apartado para el logo y el título */}
        <div className="navbar-title">
          <img src={logo} alt="Logo Taller Chaparro" className="navbar-logo" />
          <h1>Taller Chaparro</h1>
        </div>

        {/* 2. Apartado para el nombre y el menú desplegable */}
        <div className="navbar-right">
          <span className="user-name">Hola, Usuario</span>

          <div
            className={`dropdown-chaparro ${menuAbierto ? 'active' : ''}`}
            ref={dropdownRef}
          >
            <button
              type="button"
              className="dropdown-btn"
              onClick={() => setMenuAbierto((prev) => !prev)}
            >
              Opciones ▼
            </button>
            <div className="dropdown-content">
              {/* Abre directamente el modal conectado al backend */}
              <button
                type="button"
                data-bs-toggle="modal"
                data-bs-target="#loginModal"
                onClick={() => setMenuAbierto(false)}
              >
                Iniciar sesión
              </button>
              <a href="#Crearcita" onClick={() => setMenuAbierto(false)}>
                Crear Cita
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* MODAL DE LOGIN (Conectado al backend) */}
      <div className="modal fade" id="loginModal" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content modal-login">
            <div className="modal-header border-0">
              <h2 className="modal-title w-100 text-center">Iniciar Sesión</h2>
              <button type="button" className="btn-cerrar" data-bs-dismiss="modal">X</button>
            </div>
            <div className="modal-body">
              <form onSubmit={login}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Correo Electrónico:</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    placeholder="Ingresa tu correo"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label">Contraseña:</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    placeholder="Ingresa tu contraseña"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-ingresar w-100">Ingresar</button>

                <div className="d-flex justify-content-between mt-3">
<<<<<<< HEAD
                  <a href="/recuperar-contrasena" className="link-login" onClick={abrirRecuperacion}>
                    ¿Olvidaste tu contraseña?
                  </a>
=======
                  <Link
  to="/recuperar-password"
  className="link-login"
  onClick={() => {
    document.body.classList.remove('modal-open');
    document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
    document.body.style.overflow = 'unset';
    document.body.style.paddingRight = '';
  }}
>
  ¿Olvidaste tu contraseña?
</Link>
>>>>>>> 028f2e9a805f296431b5729f9516bdec063fada6
                </div>
              </form>
              {mensaje && <p className="text-danger text-center mt-2">{mensaje}</p>}
            </div>
          </div>
        </div>
      </div>

      <main className="contenido">
        {/* CARRUSEL DE 3 FOTOS */}
        <div className="carousel-container">
          <div
            className="carousel-slides"
            style={{ transform: `translateX(-${indiceActual * 100}%)` }}
          >
            {SLIDES.map((slide, index) => (
              <div className="slide" key={index}>
                <img src={slide.src} alt={slide.alt} />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="prev-btn"
            onClick={() => moverCarrusel(-1)}
          >
            &#10094;
          </button>
          <button
            type="button"
            className="next-btn"
            onClick={() => moverCarrusel(1)}
          >
            &#10095;
          </button>

          <div className="dots-container">
            {SLIDES.map((_, index) => (
              <span
                key={index}
                className={`dot ${index === indiceActual ? 'active' : ''}`}
                onClick={() => setIndiceActual(index)}
              />
            ))}
          </div>
        </div>

        {/* MENSAJE LLAMATIVO DEBAJO DEL CARRUSEL */}
        <section className="visitanos-banner">
          <h2>¡Visítanos!</h2>
          <p>Descubre todo lo que tenemos preparado para ti. Te esperamos con la mejor atención.</p>

          <div className="visitanos-botones">
            <button
              type="button"
              className={`visitanos-btn ${panelActivo === 'ubicacion' ? 'activo' : ''}`}
              onClick={() => togglePanel('ubicacion')}
            >
              <i className="fa-sharp-duotone fa-solid fa-location-dot"></i> Ver Ubicación ▼
            </button>
            <button
              type="button"
              className={`visitanos-btn ${panelActivo === 'horarios' ? 'activo' : ''}`}
              onClick={() => togglePanel('horarios')}
            >
              <i className="fa-sharp-duotone fa-solid fa-clock"></i> Ver Horarios ▼
            </button>
          </div>

          {panelActivo === 'ubicacion' && (
            <div className="panel-desplegable abierto">
              <div className="panel-header">
                <h3>Nuestra Ubicación</h3>
                <button
                  type="button"
                  className="cerrar-panel"
                  onClick={() => setPanelActivo(null)}
                >
                  &times;
                </button>
              </div>
              <p>
                <strong>Dirección:</strong> Calle Principal #12-34, Barrio Centro (Edita aquí tu dirección exacta).
              </p>
              <p>
                <strong>Referencia:</strong> Frente al parque principal, local azul.
              </p>
              <div className="mapa-contenedor">
                <iframe
                  title="Mapa Taller Chaparro"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-74.225%2C4.575%2C-74.210%2C4.585&layer=mapnik"
                  width="100%"
                  height="220"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {panelActivo === 'horarios' && (
            <div className="panel-desplegable abierto">
              <div className="panel-header">
                <h3>Horarios de Atención</h3>
                <button
                  type="button"
                  className="cerrar-panel"
                  onClick={() => setPanelActivo(null)}
                >
                  &times;
                </button>
              </div>
              <ul className="lista-horarios">
                <li>
                  <strong>Lunes a Viernes:</strong> <span>8:00 AM - 6:00 PM</span>
                </li>
                <li>
                  <strong>Sábados:</strong> <span>8:00 AM - 2:00 PM</span>
                </li>
                <li>
                  <strong>Domingos y Festivos:</strong>{' '}
                  <span style={{ color: '#d9534f', fontWeight: 600 }}>Cerrado</span>
                </li>
              </ul>
            </div>
          )}
        </section>

        {/* SECCIÓN DE CUADRADITOS CON LOS SERVICIOS DEL TALLER */}
        <section className="servicios-seccion">
          <h2 className="servicios-titulo">Nuestros Servicios</h2>
          <p className="servicios-subtitulo">
            Soluciones profesionales y garantizadas para tu vehículo
          </p>

          <div className="servicios-grid">
            {SERVICIOS.map((servicio, index) => (
              <div className="servicio-card" key={index}>
                <div className="servicio-icono">{servicio.icono}</div>
                <h3>{servicio.titulo}</h3>
                <p>{servicio.descripcion}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="seccion-titulo">
          <h1>Revisión técnico-mecánica, peritaje y trámites vehiculares en Colombia</h1>
          <h3>
            Revisión técnico-mecánica y de emisiones contaminantes, peritaje vehicular
            para comprar o vender un usado, trámites vehiculares como traspasos y
            levantamientos de prenda, y vendemos CertiMás, el historial del vehículo consultado
            con la placa. Agenda en línea, elige la sede y paga sin hacer filas.
          </h3>
        </div>
      </main>

      <footer className="footer">
        <p>&copy; 2024 Taller Chaparro. Todos los derechos reservados.</p>
      </footer>
    </>
  );
}

function App() {
  const location = useLocation();

  useEffect(() => {
    console.log('RUTA:', location.pathname);
  }, [location]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />

<Route
        path="/Inicio"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <InicioJefe />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Pedidos"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Pedidos />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/ProveedoresGestion"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Proveedores />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Facturas"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Pro_Facturas />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Calificacion"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Pro_Calificacion />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Calificaciones"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Pro_Calificacion />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Pro_Calificacion"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <Pro_Calificacion />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/Inventario"
        element={
          <ProteccionPaginas rolesPermitidos={['ADMIN', 'SUPER_ADMIN']}>
            <Inventario />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/AsignarServicios"
        element={
          <ProteccionPaginas rolesPermitidos={['MECANICO', 'SUPER_ADMIN']}>
            <AsignarServicios />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/GestionClientes"
        element={
          <ProteccionPaginas rolesPermitidos={['CLIENTE', 'SUPER_ADMIN']}>
            <GestionClientes />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/GestionUsuarios"
        element={
          <ProteccionPaginas rolesPermitidos={['SUPER_ADMIN']}>
            <GestionUsuarios />
          </ProteccionPaginas>
        }
      />
      <Route
        path="/trabajador"
        element={
          <ProteccionPaginas rolesPermitidos={['TRABAJADOR', 'SUPER_ADMIN']}>
            <Trabajador />
          </ProteccionPaginas>
        }
      />

      <Route path="/recuperar-password" element={<RecuperarPassword />} />
<Route path="/reset-password" element={<RecuperarPassword />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;