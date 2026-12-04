import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import NavbarJefe from '../components/NavbarJefe';
import logoImg from '../assets/logo.png';
import { CerrarSesion } from '../utils/CerrarSesion.js';

const API_URL = "http://localhost:8080/api/productos";

const OPCIONES_REPUESTOS = [
  "Aceite Sintético 10W40",
  "Filtro de Aceite",
  "Filtro de Aire",
  "Pastillas de Freno Delanteras",
  "Discos de Freno",
  "Batería 12V 800A",
  "Líquido de Frenos DOT4",
  "Amortiguador Delantero",
  "Líquido Refrigerante",
  "Bujía de Iridio"
];

const obtenerMensajeError = (error, mensajePredeterminado) => {
  const detalle = error.response?.data?.mensaje || error.response?.data?.detail;
  if (detalle) return detalle;
  if (error.response?.status) return `${mensajePredeterminado} (HTTP ${error.response.status})`;
  return `${mensajePredeterminado} ${error.message || ""}`.trim();
};

function Inventario() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [temaClaro, setTemaClaro] = useState(() => localStorage.getItem('tema') === 'claro');
  const [formData, setFormData] = useState({
    id_producto: null,
    nombre: "",
    cantidad: "",
    precio: ""
  });
  const navigate = useNavigate();

  const esJefe = sessionStorage.getItem('role') === 'SUPER_ADMIN';

  useEffect(() => {
    document.body.classList.toggle('tema-claro', temaClaro);
    localStorage.setItem('tema', temaClaro ? 'claro' : 'oscuro');
  }, [temaClaro]);

  const obtenerConfigAuth = useCallback(() => {
    const token = sessionStorage.getItem('token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }, []);

  const consultarP = useCallback(async () => {
    try {
      const respuesta = await axios.get(API_URL, obtenerConfigAuth());
      setProductos(Array.isArray(respuesta.data) ? respuesta.data : []);
    } catch (error) {
      console.error("Error al consultar API:", error);
    }
  }, [obtenerConfigAuth]);

  useEffect(() => {
    let cancelado = false;

    axios.get(API_URL, obtenerConfigAuth())
      .then((respuesta) => {
        if (!cancelado) {
          setProductos(Array.isArray(respuesta.data) ? respuesta.data : []);
        }
      })
      .catch((error) => {
        if (!cancelado) {
          console.error("Error al consultar API:", error);
        }
      });

    return () => {
      cancelado = true;
    };
  }, [obtenerConfigAuth]);

  const obtenerIdProducto = (producto) => {
    return producto?.id_producto ?? producto?.id_Producto ?? producto?.idProducto ?? null;
  };

  const obtenerEstadoYBadge = (cantidadNum) => {
    if (cantidadNum === 0) {
      return { estado: "Sin Stock", claseBadge: "bg-danger" };
    } else if (cantidadNum <= 5) {
      return { estado: "Bajo Stock", claseBadge: "bg-warning text-dark" };
    }
    return { estado: "Activo", claseBadge: "bg-success" };
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    setFormData({
      id_producto: null,
      nombre: "",
      cantidad: "",
      precio: ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cantidadNum = parseInt(formData.cantidad, 10) || 0;

    const nuevoProducto = {
      nombre: formData.nombre,
      cantidad: cantidadNum,
      precio: parseFloat(formData.precio) || 0
    };

    try {
      await axios.post(API_URL, nuevoProducto, obtenerConfigAuth());
      await consultarP();
      limpiarFormulario();

      const botonCerrar = document.querySelector("#modalProducto .btn-close");
      if (botonCerrar) botonCerrar.click();
    } catch (error) {
      console.error("Error al guardar producto:", error);
      alert(obtenerMensajeError(error, "Error al guardar producto."));
    }
  };

  const prepararModificacion = (producto) => {
    setFormData({
      id_producto: obtenerIdProducto(producto),
      nombre: producto.nombre,
      cantidad: producto.cantidad,
      precio: producto.precio
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!formData.id_producto) {
      alert("No se encontró el ID del producto para actualizar.");
      return;
    }

    const cantidadNum = parseInt(formData.cantidad, 10) || 0;

    const productoActualizado = {
      nombre: formData.nombre,
      cantidad: cantidadNum,
      precio: parseFloat(formData.precio) || 0
    };

    try {
      await axios.put(`${API_URL}/${formData.id_producto}`, productoActualizado, obtenerConfigAuth());
      await consultarP();
      limpiarFormulario();

      const botonCerrar = document.querySelector("#modalModificar .btn-close");
      if (botonCerrar) botonCerrar.click();
    } catch (error) {
      console.error("Error al actualizar producto:", error);
      alert(obtenerMensajeError(error, "Error al actualizar producto."));
    }
  };

  const eliminarProducto = async (producto) => {
    const idReal = obtenerIdProducto(producto);
    if (!idReal) {
      alert("No se encontró el ID del producto.");
      return;
    }

    if (window.confirm(`¿Desea eliminar este producto? ${producto.nombre}`)) {
      try {
        await axios.delete(`${API_URL}/${idReal}`, obtenerConfigAuth());
        consultarP();
      } catch (error) {
        console.error("Error al eliminar:", error);
        alert(obtenerMensajeError(error, "Ocurrió un error al eliminar."));
      }
    }
  };

  const logout = () => {
    CerrarSesion();
    navigate('/', { replace: true });
  };

  const activos = productos.filter((p) => p.cantidad > 5).length;
  const bajoStock = productos.filter((p) => p.cantidad > 0 && p.cantidad <= 5).length;
  const sinStock = productos.filter((p) => p.cantidad === 0).length;

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((prod) => {
      const { estado } = obtenerEstadoYBadge(prod.cantidad);
      const estActual = prod.estado || estado;
      const coincideEstado = filtroEstado === "TODOS" || estActual === filtroEstado;
      if (!coincideEstado) return false;
      if (!q) return true;
      return String(prod.nombre || "").toLowerCase().includes(q);
    });
  }, [productos, busqueda, filtroEstado]);

  return (
    <>
      <style>{`
        html, body, #root {
          min-height: 100vh !important;
          background-color: #07090f !important;
          background-image:
            radial-gradient(circle at 12% 18%, rgba(255, 94, 26, 0.14) 0%, transparent 38%),
            radial-gradient(circle at 88% 80%, rgba(0, 229, 255, 0.11) 0%, transparent 40%),
            linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px) !important;
          background-size: 100% 100%, 100% 100%, 34px 34px, 34px 34px !important;
          background-attachment: fixed !important;
          color: #f1f5f9 !important;
        }
        .inv-layout { display: flex; flex-direction: column; min-height: 100vh; }
        .inv-navbar {
          position: sticky; top: 0; z-index: 1030; width: 100%;
          background: rgba(9, 12, 20, 0.9); backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(0, 229, 255, 0.35);
          padding: 12px 28px; display: flex; justify-content: space-between;
          align-items: center; flex-wrap: wrap; gap: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
        }
        .inv-logo { display: flex; align-items: center; gap: 12px; }
        .inv-logo img { width: 44px; height: 44px; object-fit: contain; }
        .inv-logo h2 { font-size: 1.5rem; font-weight: 800; letter-spacing: 1.5px; color: #fff; margin: 0; }
        .inv-logo p { color: #00e5ff; font-size: 0.76rem; font-weight: 600; margin: 0; }
        .inv-nav-actions { display: flex; align-items: center; gap: 10px; }
        .inv-btn-tema {
          background: rgba(255,255,255,0.08); color: #f1f5f9;
          border: 1px solid rgba(255,255,255,0.2); padding: 7px 14px;
          border-radius: 999px; font-size: 13px; font-weight: 700; cursor: pointer;
        }
        .inv-btn-salir {
          background: linear-gradient(135deg, #ff5e1a 0%, #ff8a3d 100%);
          color: #fff; border: none; padding: 8px 18px; border-radius: 999px;
          font-weight: 700; font-size: 13px; cursor: pointer;
          box-shadow: 0 6px 20px rgba(255, 94, 26, 0.38);
        }
        .inv-main { max-width: 1280px; width: 100%; margin: 0 auto; padding: 28px 20px 60px; flex: 1; }
        .inv-hero {
          background: linear-gradient(125deg, rgba(16, 22, 36, 0.94), rgba(28, 36, 58, 0.88));
          border: 1px solid rgba(0, 229, 255, 0.32); border-left: 5px solid #00e5ff;
          border-radius: 20px; padding: 24px 28px; margin-bottom: 24px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
        }
        .inv-hero-tag {
          font-size: 0.72rem; letter-spacing: 1.4px; text-transform: uppercase;
          color: #00e5ff; background: rgba(0, 229, 255, 0.12);
          border: 1px solid rgba(0, 229, 255, 0.3); padding: 4px 12px;
          border-radius: 999px; display: inline-block; margin-bottom: 8px;
        }
        .inv-hero h1 { font-size: 2rem; font-weight: 800; color: #fff; margin: 0; }
        .inv-hero p { color: #94a3b8; margin: 4px 0 0; }
        .inv-kpi {
          background: rgba(14, 19, 31, 0.9); backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08); border-top: 3px solid #00e5ff;
          border-radius: 18px; padding: 20px 22px; display: flex; align-items: center; gap: 18px;
          box-shadow: 0 16px 38px rgba(0, 0, 0, 0.45);
        }
        .inv-kpi.act { border-top-color: #10b981; }
        .inv-kpi.baj { border-top-color: #f59e0b; }
        .inv-kpi.sin { border-top-color: #ef4444; }
        .inv-kpi i { font-size: 1.6rem; padding: 14px; border-radius: 14px; }
        .inv-kpi.act i { background: rgba(16,185,129,0.15); color: #34d399; }
        .inv-kpi.baj i { background: rgba(245,158,11,0.15); color: #fbbf24; }
        .inv-kpi.sin i { background: rgba(239,68,68,0.15); color: #f87171; }
        .inv-kpi h3 { font-size: 2rem; font-weight: 800; color: #fff; margin: 0; }
        .inv-kpi p { color: #94a3b8; font-size: 0.82rem; font-weight: 600; text-transform: uppercase; margin: 2px 0 0; }
        .inv-panel {
          background: rgba(14, 19, 31, 0.9); backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.08); border-top: 3px solid #00e5ff;
          border-radius: 22px; padding: 26px 28px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        }
        .inv-pill {
          background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14);
          color: #cbd5e1; padding: 6px 14px; border-radius: 999px; font-size: 0.78rem;
          font-weight: 700; cursor: pointer; transition: all 0.2s ease;
        }
        .inv-pill.activo, .inv-pill:hover {
          background: rgba(0, 229, 255, 0.22); border-color: #00e5ff; color: #ffffff;
        }
        .inv-search {
          background: #090d16; border: 1px solid rgba(255,255,255,0.16);
          color: #f1f5f9; border-radius: 999px; padding: 7px 16px; font-size: 0.85rem; min-width: 210px;
        }
        .inv-btn-add {
          background: linear-gradient(135deg, #00c6ff 0%, #0072ff 100%);
          color: #fff; border: none; border-radius: 10px; padding: 8px 18px; font-weight: 700;
          box-shadow: 0 6px 20px rgba(0, 198, 255, 0.35);
        }
        .inv-table { --bs-table-bg: transparent; --bs-table-color: #e2e8f0; color: #e2e8f0; }
        .inv-table thead th {
          font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.8px;
          background: #141c2f !important; color: #00e5ff !important; padding: 14px 12px;
        }
        .inv-table tbody td { padding: 14px 12px; background: transparent !important; color: #e2e8f0 !important; box-shadow: none !important; }
        .inv-table tbody tr:hover, .inv-table tbody tr:hover td {
          background: #1b2236 !important; color: #ffffff !important; box-shadow: none !important;
        }

        /* MODO CLARO */
        body.tema-claro, body.tema-claro #root {
          background-color: #f1f5f9 !important;
          background-image: radial-gradient(circle at 10% 10%, rgba(0, 198, 255, 0.08), transparent 40%) !important;
          color: #0f172a !important;
        }
        body.tema-claro .inv-navbar, body.tema-claro .inv-hero, body.tema-claro .inv-kpi, body.tema-claro .inv-panel {
          background: #ffffff !important; color: #0f172a !important; border-color: #e2e8f0 !important;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08) !important;
        }
        body.tema-claro .inv-logo h2, body.tema-claro .inv-hero h1, body.tema-claro .inv-kpi h3, body.tema-claro .inv-table tbody td {
          color: #0f172a !important;
        }
        body.tema-claro .inv-btn-tema { background: #0f172a; color: #fff; }
        body.tema-claro .inv-pill { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
        body.tema-claro .inv-pill.activo { background: #0072ff; color: #fff; border-color: #0072ff; }
        body.tema-claro .inv-search { background: #f8fafc; color: #0f172a; border-color: #cbd5e1; }
        body.tema-claro .inv-table tbody tr:hover, body.tema-claro .inv-table tbody tr:hover td {
          background: #eef8ff !important; color: #0f172a !important;
        }
      `}</style>

      <div className="inv-layout">
        {esJefe ? (
          <NavbarJefe />
        ) : (
          <header className="inv-navbar">
            <div className="inv-logo">
              <img src={logoImg} alt="Logo Taller" />
              <div>
                <h2>TALLER CHAPARRO</h2>
                <p>Módulo de Inventario</p>
              </div>
            </div>

            <div className="inv-nav-actions">
              <button
                type="button"
                className="inv-btn-tema"
                onClick={() => setTemaClaro(!temaClaro)}
              >
                {temaClaro ? '🌙 Oscuro' : '☀️ Claro'}
              </button>
              <button type="button" className="inv-btn-salir" onClick={logout}>
                <i className="fa-solid fa-right-from-bracket me-1"></i> Cerrar Sesión
              </button>
            </div>
          </header>
        )}

        <main className="inv-main">
          <section className="inv-hero">
            <span className="inv-hero-tag">Almacén &amp; Repuestos · Taller Chaparro</span>
            <h1>CONTROL DE INVENTARIO</h1>
            <p>Monitoreo de existencias, alertas de stock crítico y precios unitarios.</p>
          </section>

          <section className="row g-4 mb-4">
            <div className="col-lg-4 col-md-4">
              <div className="inv-kpi act">
                <i className="fa-solid fa-check-to-slot"></i>
                <div>
                  <h3>{activos}</h3>
                  <p>Productos activos</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-4">
              <div className="inv-kpi baj">
                <i className="fa-solid fa-triangle-exclamation"></i>
                <div>
                  <h3>{bajoStock}</h3>
                  <p>Productos con bajo stock</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-4">
              <div className="inv-kpi sin">
                <i className="fa-solid fa-ban"></i>
                <div>
                  <h3>{sinStock}</h3>
                  <p>Productos sin stock</p>
                </div>
              </div>
            </div>
          </section>

          <section className="inv-panel">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <h4 className="m-0 fw-bold">Productos ({productosFiltrados.length})</h4>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {['TODOS', 'Activo', 'Bajo Stock', 'Sin Stock'].map((est) => (
                  <button
                    key={est}
                    type="button"
                    className={`inv-pill ${filtroEstado === est ? 'activo' : ''}`}
                    onClick={() => setFiltroEstado(est)}
                  >
                    {est === 'TODOS' ? 'Todos' : est}
                  </button>
                ))}

                <input
                  type="text"
                  className="inv-search"
                  placeholder="Buscar repuesto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />

                <button
                  className="btn inv-btn-add"
                  data-bs-toggle="modal"
                  data-bs-target="#modalProducto"
                  onClick={limpiarFormulario}
                >
                  <i className="fa-solid fa-plus me-1"></i> Agregar
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table id="tablaProductos" className="table inv-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Nombre Producto</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No hay productos registrados que coincidan.
                      </td>
                    </tr>
                  ) : (
                    productosFiltrados.map((prod) => {
                      const idReal = obtenerIdProducto(prod);
                      const { estado, claseBadge } = obtenerEstadoYBadge(prod.cantidad);
                      return (
                        <tr key={idReal}>
                          <td className="fw-semibold">{prod.nombre}</td>
                          <td className="font-monospace text-info">${Number(prod.precio || 0).toLocaleString()}</td>
                          <td className="font-monospace fw-bold">{prod.cantidad}</td>
                          <td>
                            <span className={`badge ${claseBadge}`}>
                              {prod.estado || estado}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm btn-warning me-2"
                              data-bs-toggle="modal"
                              data-bs-target="#modalModificar"
                              onClick={() => prepararModificacion(prod)}
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger me-2"
                              onClick={() => eliminarProducto(prod)}
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Nuevo Producto */}
      <div className="modal fade" id="modalProducto" tabIndex="-1" aria-labelledby="modalProductoLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content text-bg-dark border-secondary">
            <div className="modal-header border-0">
              <h2 className="modal-title w-100 text-center" id="modalProductoLabel">Nuevo Producto</h2>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <form id="formProducto" onSubmit={handleSubmit}>
                <div className="mb-3">
                  <select name="nombre" className="form-select" required value={formData.nombre} onChange={handleChange}>
                    <option value="" disabled hidden>Seleccione una opción</option>
                    {OPCIONES_REPUESTOS.map((item, idx) => (
                      <option key={idx} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <input type="number" name="precio" className="form-control" placeholder="Precio" min="0" step="0.01" value={formData.precio} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <input type="number" name="cantidad" className="form-control" placeholder="Cantidad Inicial" min="0" value={formData.cantidad} onChange={handleChange} required />
                </div>
                <button type="submit" className="btn inv-btn-add w-100">Guardar Producto</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Modificar Producto */}
      <div className="modal fade" id="modalModificar" tabIndex="-1" aria-labelledby="modalModificarLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content text-bg-dark border-secondary">
            <div className="modal-header border-0">
              <h2 className="modal-title w-100 text-center" id="modalModificarLabel">Modificar Producto</h2>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <form id="formModificar" onSubmit={handleUpdate}>
                <div className="mb-3">
                  <label className="form-label">Nombre del Producto</label>
                  <select name="nombre" value={formData.nombre} onChange={handleChange} className="form-select" required>
                    <option value="" disabled hidden>Seleccione Nombre del Producto</option>
                    {OPCIONES_REPUESTOS.map((prod, idx) => (
                      <option key={idx} value={prod}>{prod}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Precio</label>
                  <input type="number" name="precio" className="form-control" placeholder="Precio" min="0" step="0.01" value={formData.precio} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Cantidad</label>
                  <input type="number" name="cantidad" className="form-control" placeholder="Cantidad" min="0" value={formData.cantidad} onChange={handleChange} required />
                </div>
                <button type="submit" className="btn inv-btn-add w-100">Guardar Cambios</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Inventario;