import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import logoImg from '../assets/logo.png';
import supraImg from '../assets/hero.png';
import { useNavigate } from 'react-router-dom';
import NavbarJefe from '../components/NavbarJefe';
import '../css/Clientes.css';
import { CerrarSesion } from '../utils/CerrarSesion.js';

const API_CLIENTES = "http://localhost:8080/api/clientes";

const ICONO_EXITO_SVG = `
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
        <path d="M7 12.5l3 3 7-7" />
    </svg>
`;

const EstadoInicialForm = {
    id: null,
    vehiculoId: null,
    cedula: '',
    nombre: '',
    apellido: '',
    telefono: '',
    correo: '',
    estado: 'ACTIVO',
    tipoVehiculo: '',
    placa: '',
    marca: '',
    modelo: '',
    color: ''
};

function GestionClientes() {
    const [clientes, setClientes] = useState([]);
    const [filasTabla, setFilasTabla] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [formData, setFormData] = useState(EstadoInicialForm);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [clienteExistenteBloqueado, setClienteExistenteBloqueado] = useState(null);
    const [carga, setCarga] = useState(false);
    const navigate = useNavigate();

    const esJefe = sessionStorage.getItem('role') === 'SUPER_ADMIN';

    const obtenerConfigAuth = useCallback(() => {
        const token = sessionStorage.getItem('token');
        return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    }, []);

    const obtenerDatos = useCallback(async () => {
        try {
            const resp = await axios.get(API_CLIENTES, obtenerConfigAuth());
            const listaClientes = Array.isArray(resp.data) ? resp.data : [];

            const filas = [];
            for (const c of listaClientes) {
                const listaVehiculos = Array.isArray(c.vehiculos) ? c.vehiculos : [];
                if (listaVehiculos.length > 0) {
                    for (const v of listaVehiculos) {
                        filas.push({
                            key: `${c.id}-${v.id}`,
                            cliente: c,
                            vehiculo: v
                        });
                    }
                }
            }
            return { listaClientes, filas };
        } catch (error) {
            console.error("Error al cargar clientes desde el backend:", error);
            return null;
        }
    }, [obtenerConfigAuth]);

    useEffect(() => {
        let activo = true;
        obtenerDatos().then(datos => {
            if (!activo || !datos) return;
            setClientes(datos.listaClientes);
            setFilasTabla(datos.filas);
        });

        return () => {
            activo = false;
        };
    }, [obtenerDatos]);

    const filasFiltradas = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        if (!q) return filasTabla;
        return filasTabla.filter(({ cliente, vehiculo }) => {
            const nom = `${cliente.nombre || ''} ${cliente.apellido || ''}`.toLowerCase();
            const ced = String(cliente.cedula || '').toLowerCase();
            const pla = String(vehiculo.placa || '').toLowerCase();
            const mar = String(vehiculo.marca || '').toLowerCase();
            return nom.includes(q) || ced.includes(q) || pla.includes(q) || mar.includes(q);
        });
    }, [filasTabla, busqueda]);

    const handleChange = (e) => {
        const { id, value } = e.target;

        if (id === 'cedula' && formData.id === null) {
            setFormData(prev => ({ ...prev, [id]: value }));

            const encontrado = value.trim()
                ? clientes.find(c => String(c.cedula) === value.trim())
                : null;

            if (encontrado) {
                setFormData(prev => ({
                    ...prev,
                    nombre: encontrado.nombre || '',
                    apellido: encontrado.apellido || '',
                    telefono: encontrado.telefono || '',
                    correo: encontrado.correo || '',
                    estado: encontrado.estado || 'ACTIVO'
                }));
                setClienteExistenteBloqueado(encontrado);
            } else {
                if (clienteExistenteBloqueado) {
                    setFormData(prev => ({
                        ...prev,
                        nombre: '',
                        apellido: '',
                        telefono: '',
                        correo: '',
                        estado: 'ACTIVO'
                    }));
                }
                setClienteExistenteBloqueado(null);
            }
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const abrirNuevoRegistro = () => {
        setFormData(EstadoInicialForm);
        setClienteExistenteBloqueado(null);
        setMostrarModal(true);
    };

    const abrirEdicion = (cliente, vehiculoAsociado) => {
        setFormData({
            id: cliente.id,
            vehiculoId: vehiculoAsociado ? vehiculoAsociado.id : null,
            cedula: cliente.cedula || '',
            nombre: cliente.nombre || '',
            apellido: cliente.apellido || '',
            telefono: cliente.telefono || '',
            correo: cliente.correo || '',
            estado: cliente.estado || 'ACTIVO',
            tipoVehiculo: vehiculoAsociado ? vehiculoAsociado.tipoVehiculo || '' : '',
            placa: vehiculoAsociado ? vehiculoAsociado.placa || '' : '',
            marca: vehiculoAsociado ? vehiculoAsociado.marca || '' : '',
            modelo: vehiculoAsociado ? vehiculoAsociado.modelo || '' : '',
            color: vehiculoAsociado ? vehiculoAsociado.color || '' : ''
        });
        setClienteExistenteBloqueado(null);
        setMostrarModal(true);
    };

    const cerrarModal = () => {
        setMostrarModal(false);
        setClienteExistenteBloqueado(null);
        setFormData(EstadoInicialForm);
    };

    const guardarCliente = async (e) => {
        e.preventDefault();
        if (carga) return;

        const placaNormalizada = formData.placa ? formData.placa.trim().toUpperCase() : '';

        const existePlaca = filasTabla.some(
            ({ vehiculo }) =>
                vehiculo &&
                vehiculo.placa &&
                placaNormalizada &&
                vehiculo.placa.toUpperCase() === placaNormalizada &&
                vehiculo.id !== formData.vehiculoId
        );

        if (existePlaca) {
            Swal.fire("Atención", "Ya existe un vehículo registrado con esta placa.", "warning");
            return;
        }

        setCarga(true);

        const payload = {
            cedula: formData.cedula,
            nombre: formData.nombre,
            apellido: formData.apellido,
            telefono: formData.telefono,
            correo: formData.correo,
            estado: formData.estado || 'ACTIVO',
            tipoVehiculo: formData.tipoVehiculo,
            placa: placaNormalizada,
            marca: formData.marca,
            modelo: formData.modelo,
            color: formData.color
        };

        try {
            const config = obtenerConfigAuth();

            if (formData.id === null) {
                await axios.post(API_CLIENTES, payload, config);
                Swal.fire({
                    title: "Registro Guardado",
                    text: "Cliente y vehículo registrados correctamente.",
                    iconHtml: ICONO_EXITO_SVG,
                    background: '#101624',
                    color: '#f1f5f9'
                });
            } else {
                await axios.put(`${API_CLIENTES}/${formData.id}`, payload, config);
                Swal.fire({
                    title: "Registro Actualizado",
                    text: "Datos actualizados correctamente.",
                    iconHtml: ICONO_EXITO_SVG,
                    background: '#101624',
                    color: '#f1f5f9'
                });
            }

            await obtenerDatos();
            cerrarModal();
        } catch (error) {
            console.error("Error al guardar en el backend:", error.response?.status, error.response?.data, error.message);
            Swal.fire("Error", "No se pudo procesar el registro.", "error");
        } finally {
            setCarga(false);
        }
    };

    const eliminarRegistro = async (cliente, vehiculo) => {
        if (carga) return;

        const confirmacion = await Swal.fire({
            title: "¿Eliminar vehículo?",
            text: `¿Deseas eliminar el vehículo con placa ${vehiculo?.placa || ''} de ${cliente.nombre || ''} ${cliente.apellido || ''}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
            background: '#101624',
            color: '#f1f5f9'
        });

        if (!confirmacion.isConfirmed) return;

        setCarga(true);
        try {
            const config = obtenerConfigAuth();

            if (vehiculo?.id) {
                await axios.delete(`http://localhost:8080/api/vehiculos/${vehiculo.id}`, config);
            }

            const vehiculosRestantes = filasTabla.filter(
                fila => fila.cliente.id === cliente.id && fila.vehiculo?.id !== vehiculo?.id
            );

            if (vehiculosRestantes.length === 0 && cliente?.id) {
                await axios.delete(`${API_CLIENTES}/${cliente.id}`, config);
            }

            Swal.fire({
                title: "Eliminado",
                text: "El registro fue eliminado.",
                iconHtml: ICONO_EXITO_SVG,
                background: '#101624',
                color: '#f1f5f9'
            });
            await obtenerDatos();
        } catch (error) {
            console.error("Error al eliminar el registro:", error.response?.status, error.response?.data, error.message);
            Swal.fire("Error", "No se pudo eliminar el registro.", "error");
        } finally {
            setCarga(false);
        }
    };

    function logout() {
        CerrarSesion();
        navigate('/', { replace: true });
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            {/* BARRA SUPERIOR: Usa NavbarJefe si es SUPER_ADMIN, o barra de cliente */}
            {esJefe ? (
                <NavbarJefe />
            ) : (
                <header className="navbar-clientes-pro">
                    <div className="navbar-clientes-logo">
                        <img src={logoImg} alt="Logo Taller" />
                        <div>
                            <h2>TALLER CHAPARRO</h2>
                            <p>Gestión de Clientes &amp; Vehículos</p>
                        </div>
                    </div>

                    <div className="navbar-clientes-acciones">
                        <button
                            type="button"
                            className="btn-cerrar-sesion-pro"
                            onClick={logout}
                        >
                            <i className="fa-solid fa-right-from-bracket me-1"></i> Cerrar Sesión
                        </button>
                    </div>
                </header>
            )}

            {/* CONTENIDO PRINCIPAL */}
            <main className="clientes-page-wrap">
                <section className="clientes-hero">
                    <div>
                        <span className="clientes-hero-tag">Directorio Automotriz · Taller Chaparro</span>
                        <h1>GESTIÓN Y REGISTRO DE CLIENTES</h1>
                        <p>Control de propietarios, placas activas y flota vehicular del taller.</p>
                    </div>
                    <img src={supraImg} className="carro" alt="Vehículo decorativo" />
                </section>

                <section className="clientes-kpis">
                    <div className="cliente-kpi-card">
                        <div className="cliente-kpi-label">Clientes Registrados</div>
                        <div className="cliente-kpi-val">{clientes.length}</div>
                    </div>
                    <div className="cliente-kpi-card kpi-naranja">
                        <div className="cliente-kpi-label">Vehículos Activos</div>
                        <div className="cliente-kpi-val">{filasTabla.length}</div>
                    </div>
                    <div className="cliente-kpi-card kpi-verde">
                        <div className="cliente-kpi-label">Resultados Visibles</div>
                        <div className="cliente-kpi-val">{filasFiltradas.length}</div>
                    </div>
                </section>

                <div className="contenedor-principal">
                    <div className="cabecera-tabla">
                        <h2>Clientes y Vehículos</h2>

                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <input
                                type="text"
                                className="buscador-clientes"
                                placeholder="Buscar placa, cédula o propietario..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                            <button className="btn btn-taller" onClick={abrirNuevoRegistro} disabled={carga}>
                                <i className="fa-solid fa-plus me-1"></i> Nuevo Cliente / Vehículo
                            </button>
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table id="tablaUsuarios" className="table align-middle table-hover">
                            <thead>
                                <tr>
                                    <th>Cédula</th>
                                    <th>Propietario</th>
                                    <th>Teléfono / Correo</th>
                                    <th>Vehículo</th>
                                    <th>Placa</th>
                                    <th>Detalles Vehículo</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filasFiltradas.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center text-muted py-4">
                                            No hay vehículos registrados que coincidan.
                                        </td>
                                    </tr>
                                ) : (
                                    filasFiltradas.map(({ key, cliente, vehiculo }) => (
                                        <tr key={key}>
                                            <td>
                                                <span className="badge bg-dark border border-secondary font-monospace">
                                                    {cliente.cedula || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="fw-semibold">{cliente.nombre} {cliente.apellido}</td>
                                            <td>
                                                <div className="small">
                                                    <i className="fa-solid fa-phone text-info me-1"></i> {cliente.telefono}
                                                </div>
                                                <div className="small text-secondary">
                                                    <i className="fa-solid fa-envelope text-warning me-1"></i> {cliente.correo}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge bg-info text-dark fw-bold">
                                                    {vehiculo.tipoVehiculo}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="placa-badge">
                                                    {vehiculo.placa ? vehiculo.placa.toUpperCase() : ''}
                                                </span>
                                            </td>
                                            <td className="small">
                                                {vehiculo.marca} {vehiculo.modelo} ({vehiculo.color})
                                            </td>
                                            <td>
                                                <button className="btn btn-sm btn-outline-info me-1" onClick={() => abrirEdicion(cliente, vehiculo)} disabled={carga}>
                                                    <i className="fa-solid fa-pen"></i>
                                                </button>
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => eliminarRegistro(cliente, vehiculo)} disabled={carga}>
                                                    <i className="fa-solid fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {mostrarModal && (
                    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.78)' }} tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h4 className="modal-title w-100 text-center fw-bold">
                                        {formData.id ? "Modificar Registro" : "Nuevo Registro de Cliente / Vehículo"}
                                    </h4>
                                    <button type="button" className="btn-close" onClick={cerrarModal}></button>
                                </div>

                                <div className="modal-body p-4">
                                    <form onSubmit={guardarCliente}>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <div className="seccion-titulo-modal">Datos del propietario</div>

                                                <div className="mb-3">
                                                    <label className="form-label">Cédula:</label>
                                                    <input
                                                        type="number"
                                                        id="cedula"
                                                        className="form-control"
                                                        placeholder="Cédula de ciudadanía"
                                                        value={formData.cedula}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>

                                                {clienteExistenteBloqueado && (
                                                    <div className="alert alert-info py-2 small mb-3">
                                                        <i className="fa-solid fa-circle-info me-1"></i>
                                                        Cliente existente detectado. Sus datos serán autocompletados.
                                                    </div>
                                                )}

                                                <div className="mb-3">
                                                    <label className="form-label">Nombre:</label>
                                                    <input
                                                        type="text"
                                                        id="nombre"
                                                        className="form-control"
                                                        placeholder="Nombres"
                                                        value={formData.nombre}
                                                        onChange={handleChange}
                                                        disabled={clienteExistenteBloqueado !== null}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Apellido:</label>
                                                    <input
                                                        type="text"
                                                        id="apellido"
                                                        className="form-control"
                                                        placeholder="Apellidos"
                                                        value={formData.apellido}
                                                        onChange={handleChange}
                                                        disabled={clienteExistenteBloqueado !== null}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Teléfono:</label>
                                                    <input
                                                        type="tel"
                                                        id="telefono"
                                                        className="form-control"
                                                        placeholder="Número de celular"
                                                        value={formData.telefono}
                                                        onChange={handleChange}
                                                        disabled={clienteExistenteBloqueado !== null}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Correo Electrónico:</label>
                                                    <input
                                                        type="email"
                                                        id="correo"
                                                        className="form-control"
                                                        placeholder="correo@ejemplo.com"
                                                        value={formData.correo}
                                                        onChange={handleChange}
                                                        disabled={clienteExistenteBloqueado !== null}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <div className="seccion-titulo-modal">Datos del vehículo</div>

                                                <div className="mb-3">
                                                    <label className="form-label">Tipo de vehículo:</label>
                                                    <select id="tipoVehiculo" className="form-select" value={formData.tipoVehiculo} onChange={handleChange} required>
                                                        <option value="">Seleccione un tipo</option>
                                                        <option value="Automóvil">Automóvil</option>
                                                        <option value="Camioneta">Camioneta</option>
                                                        <option value="Motocicleta">Motocicleta</option>
                                                        <option value="Camión">Camión</option>
                                                    </select>
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Placa:</label>
                                                    <input type="text" id="placa" className="form-control" placeholder="Ej: ABC123" value={formData.placa} onChange={handleChange} required />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Marca:</label>
                                                    <input type="text" id="marca" className="form-control" placeholder="Ej: Chevrolet" value={formData.marca} onChange={handleChange} required />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Modelo:</label>
                                                    <input type="text" id="modelo" className="form-control" placeholder="Ej: 2024" value={formData.modelo} onChange={handleChange} required />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Color:</label>
                                                    <input type="text" id="color" className="form-control" placeholder="Ej: Negro" value={formData.color} onChange={handleChange} required />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row mt-3">
                                            <div className="col-12">
                                                <button type="submit" className="btn btn-taller w-100 py-2" disabled={carga}>
                                                    {carga
                                                        ? "Guardando..."
                                                        : formData.id
                                                            ? "Actualizar Cambios"
                                                            : (clienteExistenteBloqueado ? "Asociar Nuevo Vehículo" : "Guardar Registro")}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default GestionClientes;