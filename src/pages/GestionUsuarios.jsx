import { useEffect, useState, useMemo, useCallback } from 'react';
import Swal from 'sweetalert2';
import {
  listarUsuarios,
  cambiarRol,
  cambiarEstado,
  crearUsuario,
} from '../services/usuarioService';
import NavbarJefe from '../components/NavbarJefe';
import '../css/GestionUsuarios.css';

const ROLES_USUARIO = [
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'MECANICO', label: 'MECANICO' },
  { value: 'CLIENTE', label: 'CLIENTE' },
  { value: 'TRABAJADOR', label: 'TRABAJADOR' },
];

const ESTADO_INICIAL_USUARIO = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  cargo: '',
  password: '',
  role: 'TRABAJADOR',
};

function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(ESTADO_INICIAL_USUARIO);

  const cargarUsuarios = useCallback(async () => {
    try {
      const data = await listarUsuarios();
      const lista = Array.isArray(data) ? data : data?.content || [];
      setUsuarios(lista);
      setError('');
    } catch (err) {
      setError(err.message || 'Error al cargar los usuarios');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let cancelado = false;

    const cargarInicialmente = async () => {
      try {
        const data = await listarUsuarios();
        if (!cancelado) {
          const lista = Array.isArray(data) ? data : data?.content || [];
          setUsuarios(lista);
          setError('');
        }
      } catch (err) {
        if (!cancelado) {
          setError(err.message || 'Error al cargar los usuarios');
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    };

    cargarInicialmente();
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    if (localStorage.getItem('tema') === 'claro') {
      document.body.classList.add('tema-claro');
    } else {
      document.body.classList.remove('tema-claro');
    }
  }, []);

  const actualizarLista = () => {
    setCargando(true);
    cargarUsuarios();
  };

  const usuariosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => {
      const rolUsuario = String(u.role || '').toUpperCase();
      const coincideRol = filtroRol === 'TODOS' || rolUsuario === filtroRol;
      if (!coincideRol) return false;
      if (!q) return true;

      const nombreCompleto = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
      const correo = String(u.email || '').toLowerCase();
      const cargo = String(u.cargo || '').toLowerCase();
      return nombreCompleto.includes(q) || correo.includes(q) || cargo.includes(q);
    });
  }, [usuarios, busqueda, filtroRol]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function crearCuenta(e) {
    e.preventDefault();
    if (cargando) return;

    setCargando(true);
    try {
      const payload = {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        cargo: form.cargo.trim() || null,
        role: form.role,
      };

      await crearUsuario(payload);

      setForm(ESTADO_INICIAL_USUARIO);
      setMostrarForm(false);
      setFiltroRol('TODOS');
      await cargarUsuarios();

      Swal.fire({
        icon: 'success',
        title: 'Usuario creado',
        text: `Cuenta registrada con rol ${payload.role}.`,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      const mensaje =
        err.response?.data?.mensaje ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'No se pudo crear el usuario';
      setError(mensaje);
      Swal.fire('Error', mensaje, 'error');
    } finally {
      setCargando(false);
    }
  }

  async function actualizarRol(id, role) {
    try {
      await cambiarRol(id, role);
      await cargarUsuarios();
      Swal.fire({
        icon: 'success',
        title: `Rol actualizado a ${role}`,
        toast: true,
        position: 'top-end',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      setError(err.message);
      Swal.fire('Error', err.message || 'No se pudo actualizar el rol', 'error');
    }
  }

  async function actualizarEstado(id, isActive) {
    try {
      await cambiarEstado(id, isActive);
      await cargarUsuarios();
      Swal.fire({
        icon: 'success',
        title: isActive ? 'Usuario activado' : 'Usuario desactivado',
        toast: true,
        position: 'top-end',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      setError(err.message);
      Swal.fire('Error', err.message || 'No se pudo cambiar el estado', 'error');
    }
  }

  return (
    <>
      <NavbarJefe />
      <div className="gu-page">
        <div className="gu-container">
          {/* CABECERA */}
          <div className="gu-header">
            <div>
              <h2 className="gu-title">Gestión de Usuarios</h2>
              <p className="gu-subtitle">
                Cuentas de acceso al sistema ({usuarios.length} registradas)
              </p>
            </div>
            <div className="gu-stats-pill">
              Mostrando <strong>{usuariosFiltrados.length}</strong> de {usuarios.length}
            </div>
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          {/* BARRA DE FILTROS Y ACCIONES */}
          <div className="gu-toolbar">
            <div className="gu-filtros">
              <input
                type="text"
                className="form-control gu-input"
                placeholder="Buscar por nombre, correo o cargo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />

              <select
                className="form-select gu-select"
                value={filtroRol}
                onChange={(e) => setFiltroRol(e.target.value)}
              >
                <option value="TODOS">Todos los roles</option>
                {ROLES_USUARIO.map((rol) => (
                  <option key={rol.value} value={rol.value}>
                    {rol.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="gu-acciones">
              <button
                type="button"
                className="btn gu-btn-refresh"
                onClick={actualizarLista}
                disabled={cargando}
              >
                {cargando ? 'Cargando...' : '↻ Actualizar lista'}
              </button>

              <button
                type="button"
                className="btn gu-btn-primary"
                onClick={() => setMostrarForm((prev) => !prev)}
              >
                {mostrarForm ? '✕ Cancelar' : '+ Agregar usuario'}
              </button>
            </div>
          </div>

          {/* FORMULARIO DE CREACIÓN DE USUARIO */}
          {mostrarForm && (
            <form onSubmit={crearCuenta} className="gu-form-card">
              <div className="gu-form-header">
                <h4>Registrar Nuevo Usuario</h4>
                <span className="gu-badge-info">Asignación directa de rol</span>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Nombre *</label>
                  <input
                    type="text"
                    name="firstName"
                    className="form-control"
                    placeholder="Nombres"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Apellido *</label>
                  <input
                    type="text"
                    name="lastName"
                    className="form-control"
                    placeholder="Apellidos"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Correo electrónico *</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="usuario@correo.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Teléfono</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    placeholder="Ej: 3001234567"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Rol de acceso *</label>
                  <select
                    name="role"
                    className="form-select"
                    value={form.role}
                    onChange={handleChange}
                    required
                  >
                    {ROLES_USUARIO.map((rol) => (
                      <option key={rol.value} value={rol.value}>
                        {rol.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Cargo (Opcional)</label>
                  <input
                    type="text"
                    name="cargo"
                    className="form-control"
                    placeholder="Ej: Técnico de frenos"
                    value={form.cargo}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Contraseña *</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Mínimo 12 caracteres"
                    value={form.password}
                    onChange={handleChange}
                    minLength={12}
                    maxLength={128}
                    pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{12,128}"
                    title="Usa entre 12 y 128 caracteres, con mayúscula, minúscula y número."
                    required
                  />
                </div>

                <div className="col-12">
                  <small className="text-muted">
                    La contraseña debe tener al menos 12 caracteres, incluyendo una mayúscula, una minúscula y un número.
                  </small>
                </div>

                <div className="col-12 d-flex gap-2 mt-3">
                  <button type="submit" className="btn btn-success px-4" disabled={cargando}>
                    {cargando ? 'Guardando...' : 'Guardar Usuario'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarForm(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TABLA DE USUARIOS */}
          <div className="gu-table-card">
            <div className="table-responsive">
              <table className="table gu-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Cargo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-5">
                        {busqueda || filtroRol !== 'TODOS'
                          ? 'No hay usuarios que coincidan con el filtro seleccionado.'
                          : 'No hay usuarios registrados.'}
                      </td>
                    </tr>
                  ) : (
                    usuariosFiltrados.map((usuario) => {
                      const rolActual = String(usuario.role || '').toUpperCase();
                      const esSuperAdmin = rolActual === 'SUPER_ADMIN';

                      return (
                        <tr key={usuario.id}>
                          <td>
                            <div className="gu-user-name">
                              {usuario.firstName} {usuario.lastName}
                            </div>
                          </td>
                          <td>
                            <span className="gu-user-email">{usuario.email}</span>
                          </td>
                          <td>
                            <span className="gu-cargo-tag">
                              {usuario.cargo || 'Sin cargo'}
                            </span>
                          </td>
                          <td>
                            {esSuperAdmin ? (
                              <span className="badge bg-dark px-3 py-2">SUPER_ADMIN</span>
                            ) : (
                              <select
                                value={rolActual}
                                onChange={(e) => actualizarRol(usuario.id, e.target.value)}
                                className={`form-select form-select-sm gu-role-select role-${rolActual.toLowerCase()}`}
                                disabled={!usuario.isActive}
                              >
                                {ROLES_USUARIO.map((rol) => (
                                  <option key={rol.value} value={rol.value}>
                                    {rol.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td>
                            <span
                              className={`gu-status-badge ${
                                usuario.isActive ? 'activo' : 'inactivo'
                              }`}
                            >
                              {usuario.isActive ? '● Activo' : '● Inactivo'}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                usuario.isActive ? 'btn-outline-danger' : 'btn-outline-success'
                              }`}
                              onClick={() => actualizarEstado(usuario.id, !usuario.isActive)}
                            >
                              {usuario.isActive ? 'Desactivar' : 'Activar'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default GestionUsuarios;