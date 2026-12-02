import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import '../css/Inventario.css';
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

function Inventario() {
  const [productos, setProductos] = useState([]);
  const [formData, setFormData] = useState({
    id_producto: null,
    nombre: "",
    cantidad: "",
    precio: ""
  });
  const navigate = useNavigate();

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
    const { estado } = obtenerEstadoYBadge(cantidadNum);

    const nuevoProducto = {
      nombre: formData.nombre,
      cantidad: cantidadNum,
      precio: parseFloat(formData.precio) || 0,
      estado: estado
    };

    try {
      await axios.post(API_URL, nuevoProducto, obtenerConfigAuth());
      await consultarP();
      limpiarFormulario();

      const botonCerrar = document.querySelector("#modalProducto .btn-close");
      if (botonCerrar) botonCerrar.click();
    } catch (error) {
      console.error("Error al guardar producto:", error);
      alert("Error al guardar producto.");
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
    const { estado } = obtenerEstadoYBadge(cantidadNum);

    const productoActualizado = {
      id_producto: formData.id_producto,
      nombre: formData.nombre,
      cantidad: cantidadNum,
      precio: parseFloat(formData.precio) || 0,
      estado: estado
    };

    try {
      await axios.put(`${API_URL}/${formData.id_producto}`, productoActualizado, obtenerConfigAuth());
      await consultarP();
      limpiarFormulario();

      const botonCerrar = document.querySelector("#modalModificar .btn-close");
      if (botonCerrar) botonCerrar.click();
    } catch (error) {
      console.error("Error al actualizar producto:", error);
      alert("Error al actualizar producto.");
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
        alert("Ocurrió un error al eliminar.");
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

  return (
    <>
      <div className="dashboard-layout">
        {/* BARRA SUPERIOR AZUL */}
        <header className="navbar-superior">
          <div className="navbar-logo">
            <img src={logoImg} alt="Logo Taller" />
            <div>
              <h2>Taller De Betancourt</h2>
              <p>Módulo de Inventario</p>
            </div>
          </div>

          <nav className="navbar-menu">
            <a href="#inventario" className="active">
              <i className="fa-solid fa-boxes-stacked"></i>
              <span>Inventario</span>
            </a>
            <button type="button" onClick={logout} title="Cerrar Sesión">
              <i className="fa-solid fa-right-from-bracket"></i>
              <span>Cerrar Sesión</span>
            </button>
          </nav>
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <main className="dashboard-main">
          <div className="topbar">
            <div>
              <p>Bienvenido</p>
            </div>
            <div className="inventario-info">
              <i className="fa-solid fa-boxes-stacked"></i>
              <span>Gestión Inventario</span>
            </div>
          </div>

          <section className="row g-4 mb-4">
            <div className="col-lg-4 col-md-4">
              <div className="card-resumen">
                <i className="fa-solid fa-check-to-slot"></i>
                <div>
                  <h3>{activos}</h3>
                  <p>Productos activos</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-4">
              <div className="card-resumen">
                <i className="fa-solid fa-triangle-exclamation"></i>
                <div>
                  <h3>{bajoStock}</h3>
                  <p>Productos con bajo stock</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-4">
              <div className="card-resumen">
                <i className="fa-solid fa-ban"></i>
                <div>
                  <h3>{sinStock}</h3>
                  <p>Productos sin stock</p>
                </div>
              </div>
            </div>
          </section>

          <section className="panel-table container-fluid">
            <div className="cabecera-tabla d-flex justify-content-between align-items-center mb-3">
              <div>
                <span>Productos</span>
              </div>
              <button
                className="btn btn-inventario"
                data-bs-toggle="modal"
                data-bs-target="#modalProducto"
                onClick={limpiarFormulario}
              >
                <i className="fa-solid fa-plus"></i> Agregar
              </button>
            </div>

            <div className="tabla-inventario">
              <table id="tablaProductos" className="table align-middle mb-0">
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
                  {productos.map((prod) => {
                    const idReal = obtenerIdProducto(prod);
                    const { estado, claseBadge } = obtenerEstadoYBadge(prod.cantidad);
                    return (
                      <tr key={idReal}>
                        <td>{prod.nombre}</td>
                        <td>${Number(prod.precio || 0).toLocaleString()}</td>
                        <td>{prod.cantidad}</td>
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
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Nuevo Producto */}
      <div className="modal fade" id="modalProducto" tabIndex="-1" aria-labelledby="modalProductoLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content modal-login border-secondary">
            <div className="modal-header border-0">
              <h2 className="modal-title w-100 text-center" id="modalProductoLabel">
                Nuevo Producto
              </h2>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <form id="formProducto" onSubmit={handleSubmit}>
                <div className="mb-3">
                  <select
                    name="nombre"
                    className="form-select"
                    required
                    value={formData.nombre}
                    onChange={handleChange}
                  >
                    <option value="" disabled hidden>Seleccione una opción</option>
                    {OPCIONES_REPUESTOS.map((item, idx) => (
                      <option key={idx} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <input
                    type="number"
                    name="precio"
                    className="form-control"
                    placeholder="Precio"
                    min="0"
                    step="0.01"
                    value={formData.precio}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <input
                    type="number"
                    name="cantidad"
                    className="form-control"
                    placeholder="Cantidad Inicial"
                    min="0"
                    value={formData.cantidad}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-registrar w-100">
                  Guardar Producto
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Modificar Producto */}
      <div className="modal fade" id="modalModificar" tabIndex="-1" aria-labelledby="modalModificarLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content modal-login border-secondary">
            <div className="modal-header border-0">
              <h2 className="modal-title w-100 text-center" id="modalModificarLabel">
                Modificar Producto
              </h2>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <form id="formModificar" onSubmit={handleUpdate}>
                <div className="mb-3">
                  <label className="form-label">Nombre del Producto</label>
                  <select
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className="form-select"
                    required
                  >
                    <option value="" disabled hidden>
                      Seleccione Nombre del Producto
                    </option>
                    {OPCIONES_REPUESTOS.map((prod, idx) => (
                      <option key={idx} value={prod}>
                        {prod}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Precio</label>
                  <input
                    type="number"
                    name="precio"
                    className="form-control"
                    placeholder="Precio"
                    min="0"
                    step="0.01"
                    value={formData.precio}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Cantidad</label>
                  <input
                    type="number"
                    name="cantidad"
                    className="form-control"
                    placeholder="Cantidad"
                    min="0"
                    value={formData.cantidad}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-registrar w-100">
                  Guardar Cambios
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Inventario;