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

const ESTADO_INICIAL_USUARIO = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  role: 'MECANICO',
  trabajadorId: '',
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

  const actualizarLista = () => {
    setCargando(true);
    cargarUsuarios();
  };

  const usuariosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => {
      const coincideRol = filtroRol === 'TODOS' || u.role === filtroRol;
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
      await crearUsuario({
        ...form,
        trabajadorId: Number(form.trabajadorId),
      });

      setForm(ESTADO_INICIAL_USUARIO);
      setMostrarForm(false);
      await cargarUsuarios();

      Swal.fire({
        icon: 'success',
        title: 'Usuario creado',
        text: 'La cuenta de acceso fue registrada correctamente.',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      setError(err.message || 'No se pudo crear el usuario');
      Swal.fire('Error', err.message || 'No se pudo crear el usuario', 'error');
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
        title: 'Rol actualizado',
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
      <div className="container py-4">
      <style>{`
        .gestion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .toolbar-gestion {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }
        .filtros-grupo {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          flex: 1;
          min-width: 240px;
        }
        .acciones-grupo {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        @media (max-width: 576px) {
          .acciones-grupo button {
            flex: 1 1 100%;
          }
          .filtros-grupo input,
          .filtros-grupo select {
            width: 100% !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      {/* CABECERA */}
      <div className="gestion-header">
        <div>
          <h2 className="mb-1">Gestión de Usuarios</h2>
          <p className="text-muted mb-0 small">
            Cuentas de acceso al sistema ({usuarios.length} registradas)
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {/* BARRA DE FILTROS Y ACCIONES */}
      <div className="toolbar-gestion">
        <div className="filtros-grupo">
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: '300px' }}
            placeholder="Buscar por nombre, correo o cargo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <select
            className="form-select"
            style={{ maxWidth: '190px' }}
            value={filtroRol}
            onChange={(e) => setFiltroRol(e.target.value)}
          >
            <option value="TODOS">Todos los roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="ADMINISTRATIVO">ADMINISTRATIVO</option>
            <option value="AUXILIAR">AUXILIAR</option>
            <option value="MECANICO">MECANICO</option>
          </select>
        </div>

        <div className="acciones-grupo">
          <button
            className="btn btn-outline-secondary"
            onClick={actualizarLista}
            disabled={cargando}
          >
            Actualizar lista
          </button>

          <button
            className="btn btn-primary"
            onClick={() => setMostrarForm((prev) => !prev)}
          >
            {mostrarForm ? 'Cancelar' : '+ Agregar usuario'}
          </button>
        </div>
      </div>

      {/* FORMULARIO DE CREACIÓN DE USUARIO */}
      {mostrarForm && (
        <form onSubmit={crearCuenta} className="card card-body shadow-sm mb-4 bg-light text-dark">
          <h4 className="mb-3">Nuevo Usuario</h4>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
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
              <label className="form-label">Apellido</label>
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
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="usuario@taller.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Teléfono</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                placeholder="Ej: 3001234567"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Mínimo 6 caracteres"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">ID Trabajador</label>
              <input
                type="number"
                name="trabajadorId"
                className="form-control"
                placeholder="ID Trabajador"
                value={form.trabajadorId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Rol</label>
              <select
                name="role"
                className="form-select"
                value={form.role}
                onChange={handleChange}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="ADMINISTRATIVO">ADMINISTRATIVO</option>
                <option value="AUXILIAR">AUXILIAR</option>
                <option value="MECANICO">MECANICO</option>
                <option value="TRABAJADOR">TRABAJADOR</option>
              </select>
            </div>

            <div className="col-12 mt-3">
              <button type="submit" className="btn btn-success me-2" disabled={cargando}>
                {cargando ? 'Guardando...' : 'Guardar'}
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
      <div className="table-responsive shadow-sm rounded">
        <table className="table table-striped table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Cargo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                  {busqueda || filtroRol !== 'TODOS'
                    ? 'No hay usuarios que coincidan con el filtro.'
                    : 'No hay usuarios registrados.'}
                </td>
              </tr>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id}>
                  <td className="fw-semibold">
                    {usuario.firstName} {usuario.lastName}
                  </td>
                  <td>{usuario.email}</td>
                  <td>{usuario.cargo || 'Sin cargo'}</td>
                  <td>
                    <select
                      value={usuario.role}
                      onChange={(e) => actualizarRol(usuario.id, e.target.value)}
                      className="form-select form-select-sm"
                      style={{ minWidth: '145px' }}
                      disabled={!usuario.isActive}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="ADMINISTRATIVO">ADMINISTRATIVO</option>
                      <option value="AUXILIAR">AUXILIAR</option>
                      <option value="MECANICO">MECANICO</option>
                      <option value="TRABAJADOR">TRABAJADOR</option>
                    </select>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        usuario.isActive ? 'bg-success' : 'bg-secondary'
                      }`}
                    >
                      {usuario.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${
                        usuario.isActive ? 'btn-danger' : 'btn-success'
                      }`}
                      onClick={() => actualizarEstado(usuario.id, !usuario.isActive)}
                    >
                      {usuario.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </div>
    </>
  );
}

export default GestionUsuarios;