import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { CerrarSesion } from "../utils/CerrarSesion.js";
import mecanico from "../assets/macanicoEjemplo.png";
import "../css/Trabajadores.css";

const API_MIS_TRABAJOS = "http://localhost:8080/api/servicios/mis-trabajos";
const API_SERVICIOS = "http://localhost:8080/api/servicios";

function Trabajador() {
  const navigate = useNavigate();

  // Datos reales del trabajador logueado guardados en sessionStorage
  const nombreTrabajador = sessionStorage.getItem("nombre") || "Trabajador";
  const correoTrabajador = sessionStorage.getItem("correo") || "Sin correo registrado";

  const [esActivo, setEsActivo] = useState(true);
  const [servicios, setServicios] = useState([]);

  // Estado sincronizado con la clase tema-claro del body
  const [esClaro, setEsClaro] = useState(() =>
    localStorage.getItem("tema") === "claro" ||
    document.body.classList.contains("tema-claro")
  );

  const alternarTema = () => {
    const nuevoEstado = !esClaro;
    setEsClaro(nuevoEstado);
    if (nuevoEstado) {
      document.body.classList.add("tema-claro");
      localStorage.setItem("tema", "claro");
    } else {
      document.body.classList.remove("tema-claro");
      localStorage.setItem("tema", "oscuro");
    }
  };

  useEffect(() => {
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "claro") {
      document.body.classList.add("tema-claro");
    }
  }, []);

  const hora = new Date().getHours();
  const saludo = hora < 12
    ? "¡Buenos días!"
    : hora < 18
      ? "¡Buenas tardes!"
      : "¡Buenas noches!";

  const obtenerHeadersAuth = useCallback((conJson = false) => {
    const token = sessionStorage.getItem("token");
    const headers = {};
    if (conJson) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }, []);

  const cargarServicios = useCallback(async () => {
    try {
      const respuesta = await fetch(API_MIS_TRABAJOS, {
        headers: obtenerHeadersAuth(),
      });

      if (!respuesta.ok) {
        const error = await respuesta.json();
        throw new Error(error.mensaje || error.detail || `HTTP ${respuesta.status}`);
      }

      const datos = await respuesta.json();
      setServicios(Array.isArray(datos) ? datos : []);
    } catch (error) {
      console.error(error);
      Swal.fire("Error", `No se pudieron cargar tus servicios asignados: ${error.message}`, "error");
    }
  }, [obtenerHeadersAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarServicios();
  }, [cargarServicios]);

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      const respuesta = await fetch(`${API_SERVICIOS}/${id}`, {
        method: "PATCH",
        headers: obtenerHeadersAuth(true),
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      if (!respuesta.ok) {
        const error = await respuesta.json();
        throw new Error(error.mensaje || error.detail || `HTTP ${respuesta.status}`);
      }

      setServicios((prev) =>
        prev.map((s) => (s.id === id ? { ...s, estado: nuevoEstado } : s))
      );

      Swal.fire("Actualizado", `Estado cambiado a ${nuevoEstado}`, "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", `No se pudo actualizar el estado del servicio: ${error.message}`, "error");
    }
  };

  const toggleEstado = () => {
    setEsActivo(!esActivo);
  };

  const logout = () => {
    CerrarSesion();
    navigate("/", { replace: true });
  };

  const asignados = servicios.filter((servicio) => servicio.estado === "Asignado").length;
  const finalizados = servicios.filter((servicio) => servicio.estado === "Finalizado").length;
  const pendientes = servicios.filter((servicio) => servicio.estado === "Pendiente").length;

  const horarios = [
    { dia: "Lunes", entrada: "8:00 AM", salida: "6:00 PM" },
    { dia: "Martes", entrada: "8:00 AM", salida: "6:00 PM" },
    { dia: "Miércoles", entrada: "8:00 AM", salida: "6:00 PM" },
    { dia: "Jueves", entrada: "8:00 AM", salida: "6:00 PM" },
    { dia: "Viernes", entrada: "8:00 AM", salida: "6:00 PM" },
    { dia: "Sábado", entrada: "8:00 AM", salida: "2:00 PM" },
  ];

  return (
    <div className="trabajador-wrapper">
      <header>
        <div className="logo">
          <h2>
            <span>TALLER DE BETANCOURT</span>
          </h2>
        </div>

        <nav>
          <button
            type="button"
            className="btn-tema-toggle"
            onClick={alternarTema}
          >
            {esClaro ? "🌙 Modo Oscuro" : "☀️ Modo Claro"}
          </button>
          <button type="button" onClick={cargarServicios}>
            Actualizar Trabajos
          </button>
          <button type="button" onClick={logout}>
            Cerrar Sesión
          </button>
        </nav>
      </header>

      <main className="contenedor">
        {/* SECCIÓN PERFIL */}
        <section className="perfil">
          <div className="foto">
            <img className="fotoMeca" src={mecanico} alt="foto mecanico" />
          </div>

          <div className="datos">
            <p className="saludo-texto">{saludo}</p>
            <h1>{nombreTrabajador}</h1>
            <h3>Trabajador / Mecánico Automotriz</h3>

            <span
              className={esActivo ? "activo activo-activo" : "activo activo-descanso"}
              onClick={toggleEstado}
            >
              {esActivo ? "● Activo" : "● En descanso"}
            </span>

            <p>
              Especialista en mantenimiento preventivo y correctivo de vehículos livianos
            </p>
          </div>
        </section>

        {/* SECCIÓN INFORMACIÓN Y ESPECIALIDAD */}
        <section className="info">
          <div className="card">
            <h2>Información</h2>
            <p><i className="fa-solid fa-user"></i> {nombreTrabajador}</p>
            <p><i className="fa-solid fa-envelope"></i> {correoTrabajador}</p>
            <p><i className="fa-solid fa-location-dot"></i> Bogotá, Colombia</p>
          </div>

          <div className="card">
            <h2>Especialidad</h2>
            <ul>
              <li>Motores</li>
              <li>Electricidad</li>
              <li>Frenos</li>
              <li>Suspensión</li>
              <li>Diagnóstico</li>
            </ul>
          </div>
        </section>

        {/* SECCIÓN ESTADÍSTICAS */}
        <section className="estadisticas">
          <div className="stat">
            <h3>Servicios Asignados</h3>
            <h1 id="asignados">{asignados}</h1>
          </div>

          <div className="stat">
            <h3>Servicios Finalizados</h3>
            <h1 id="finalizados">{finalizados}</h1>
          </div>

          <div className="stat">
            <h3>Pendientes</h3>
            <h1 id="pendientes">{pendientes}</h1>
          </div>
        </section>

        {/* SECCIÓN TRABAJOS ASIGNADOS AL TRABAJADOR */}
        <section className="horario">
          <h2>Mis Servicios Asignados ({servicios.length})</h2>
          <table>
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Descripción</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {servicios.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "14px" }}>
                    No tienes servicios asignados por el momento.
                  </td>
                </tr>
              ) : (
                servicios.map((s) => (
                  <tr key={s.id}>
                    <td>{s.servicio}</td>
                    <td>{s.descripcion}</td>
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
                ))
              )}
            </tbody>
          </table>
        </section>

        {/* SECCIÓN HORARIO */}
        <section className="horario">
          <h2>Horario de Trabajo</h2>
          <table>
            <thead>
              <tr>
                <th>Día</th>
                <th>Entrada</th>
                <th>Salida</th>
              </tr>
            </thead>
            <tbody>
              {horarios.map((h, i) => (
                <tr key={i}>
                  <td>{h.dia}</td>
                  <td>{h.entrada}</td>
                  <td>{h.salida}</td>
                </tr>
              ))}
              <tr>
                <td>Domingo</td>
                <td colSpan="2">Descanso</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

export default Trabajador;