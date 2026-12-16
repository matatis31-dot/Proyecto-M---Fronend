import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { CerrarSesion } from '../utils/CerrarSesion.js';
import '../css/Asignarservicio.css';

const API_SERVICIOS = 'http://localhost:8080/api/servicios';
const API_TRABAJADORES = 'http://localhost:8080/api/servicios/trabajadores';

export default function AsignarServicios() {
  const navigate = useNavigate();

  const [servicio, setServicio] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [trabajadorId, setTrabajadorId] = useState('');
  const [fecha, setFecha] = useState('');
  const [servicios, setServicios] = useState([]);
  const [trabajadoresRegistrados, setTrabajadoresRegistrados] = useState([]);

  // Estado sincronizado con la clase tema-claro del body
  const [esClaro, setEsClaro] = useState(() =>
    localStorage.getItem('tema') === 'claro' ||
    (!localStorage.getItem('tema') && document.body.classList.contains('tema-claro'))
  );

  const alternarTema = () => {
    const nuevoEstado = !esClaro;
    setEsClaro(nuevoEstado);
    if (nuevoEstado) {
      document.body.classList.add('tema-claro');
      localStorage.setItem('tema', 'claro');
    } else {
      document.body.classList.remove('tema-claro');
      localStorage.setItem('tema', 'oscuro');
    }
  };

  useEffect(() => {
    const temaGuardado = localStorage.getItem('tema');
    if (temaGuardado === 'claro') {
      document.body.classList.add('tema-claro');
    }
  }, []);

  const obtenerHeadersAuth = useCallback((conJson = false) => {
    const token = sessionStorage.getItem('token');
    const headers = {};
    if (conJson) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  }, []);

  const cargarDatos = useCallback(async () => {
    try {
      const [respServicios, respTrabajadores] = await Promise.all([
        fetch(API_SERVICIOS, { headers: obtenerHeadersAuth() }),
        fetch(API_TRABAJADORES, { headers: obtenerHeadersAuth() })
      ]);

      if (respServicios.ok) {
        const datosServicios = await respServicios.json();
        setServicios(Array.isArray(datosServicios) ? datosServicios : []);
      }

      if (respTrabajadores.ok) {
        const datosTrabajadores = await respTrabajadores.json();
        const lista = Array.isArray(datosTrabajadores)
          ? datosTrabajadores
          : (datosTrabajadores.content || []);
        setTrabajadoresRegistrados(lista);
      } else {
        console.error('Error HTTP al traer trabajadores:', respTrabajadores.status);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      Swal.fire('Error', 'No se pudieron cargar los servicios o trabajadores', 'error');
    }
  }, [obtenerHeadersAuth]);

  useEffect(() => {
    void Promise.resolve().then(cargarDatos);
  }, [cargarDatos]);

const handleAsignarServicio = async () => {
    if (!servicio.trim() || !descripcion.trim() || !trabajadorId.trim() || !fecha) {
      Swal.fire('Campos incompletos', 'Complete todos los campos', 'warning');
      return;
    }

    const nuevoServicio = {
      servicio: servicio.trim(),
      descripcion: descripcion.trim(),
      trabajador: trabajadorId.trim(),
      fecha, // Formato YYYY-MM-DD del input type="date"
      estado: 'Pendiente'
    };

    try {
      const respuesta = await fetch(API_SERVICIOS, {
        method: 'POST',
        headers: obtenerHeadersAuth(true),
        body: JSON.stringify(nuevoServicio)
      });

      if (!respuesta.ok) {
        const errorData = await respuesta.json().catch(() => ({}));
        console.error('Detalle error 400:', errorData);
        throw new Error(errorData.message || errorData.error || `Error ${respuesta.status} al guardar el servicio`);
      }

      const servicioGuardado = await respuesta.json();
      setServicios((serviciosActuales) => [...serviciosActuales, servicioGuardado]);
      setServicio('');
      setDescripcion('');
      setTrabajadorId('');
      setFecha('');
      Swal.fire('Éxito', 'Servicio asignado correctamente', 'success');
    } catch (error) {
      console.error(error);
      Swal.fire('Error', error.message, 'error');
    }
  };

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      const respuesta = await fetch(`${API_SERVICIOS}/${id}`, {
        method: 'PATCH',
        headers: obtenerHeadersAuth(true),
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo actualizar el estado');
      }

      setServicios((serviciosActuales) =>
        serviciosActuales.map((servicioActual) =>
          servicioActual.id === id
            ? { ...servicioActual, estado: nuevoEstado }
            : servicioActual
        )
      );
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
    }
  };

  const logout = () => {
    CerrarSesion();
    navigate('/', { replace: true });
  };

  const pendientes = servicios.filter(s => s.estado === 'Pendiente').length;
  const asignados = servicios.filter(s => s.estado === 'Asignado').length;
  const finalizados = servicios.filter(s => s.estado === 'Finalizado').length;

  return (
    <div className="pantalla-servicios">
      <div className="encabezado">
        <button
          type="button"
          className="btn-tema-toggle"
          onClick={alternarTema}
        >
          {esClaro ? '🌙 Modo Oscuro' : '☀️ Modo Claro'}
        </button>

        <button type="button" onClick={logout}>
          Cerrar Sesión
        </button>
      </div>

      <div className="modulo">
        <div className="textmodulo">
          <h2>ASIGNAR SERVICIOS</h2>
          <p>Gestión y asignación de trabajos a empleados</p>
        </div>
      </div>

      <div className="contenedor">
        <div className="panel-izquierdo">
          <div className="card">
            <h3>Servicios Pendientes</h3>
            <span>{pendientes}</span>
          </div>

          <div className="card">
            <h3>Asignados</h3>
            <span>{asignados}</span>
          </div>

          <div className="card">
            <h3>Finalizados</h3>
            <span>{finalizados}</span>
          </div>
        </div>

        <div className="panel-derecho">
          <div className="formulario">
            <input
              type="text"
              placeholder="Nombre del servicio"
              value={servicio}
              onChange={(e) => setServicio(e.target.value)}
            />

            <input
              type="text"
              placeholder="Descripción del servicio"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />

            <select
              value={trabajadorId}
              onChange={(e) => setTrabajadorId(e.target.value)}
            >
              <option value="">
                {trabajadoresRegistrados.length === 0
                  ? 'No hay trabajadores registrados'
                  : 'Seleccionar trabajador'}
              </option>
              {trabajadoresRegistrados.map((t) => {
                const nombreCompleto =
                  t.fullName ||
                  `${t.nombre || t.firstName || ''} ${t.apellido || t.lastName || ''}`.trim() ||
                  t.email ||
                  t.correo;

                return (
                  <option key={t.id} value={t.id}>
                    {nombreCompleto}
                  </option>
                );
              })}
            </select>

            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />

            <button
              className="asignar"
              onClick={handleAsignarServicio}
              disabled={trabajadoresRegistrados.length === 0}
            >
              Asignar Servicio
            </button>
          </div>

          <div className="tabla-responsive">
            <table>
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Descripción</th>
                  <th>Trabajador</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {servicios.map((s) => (
                  <tr key={s.id}>
                    <td>{s.servicio}</td>
                    <td>{s.descripcion}</td>
                    <td>{s.trabajador}</td>
                    <td>{s.fecha}</td>
                    <td>
                      <select
                        value={s.estado}
                        onChange={(e) => handleCambiarEstado(s.id, e.target.value)}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Asignado">Asignado</option>
                        <option value="Finalizado">Finalizado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}