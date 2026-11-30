import { useCallback, useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import NavbarJefe from '../components/NavbarJefe';
import {
  listarUsuarios,
  crearUsuario,
  editarUsuario,
  cambiarRol,
  cambiarEstado,
} from '../services/usuarioService';
import { ROLES_ASIGNABLES, DESCRIPCION_ROL, DOMINIO_CORREO } from '../utils/roles';
import '../css/proveedores.css'; // mismo estilo oscuro de las demás pantallas

const FORM_INICIAL = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  role: 'MECANICO',
  cargo: '',
};

// Misma regla que valida el backend: 12+ caracteres con mayúscula, minúscula y número
const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,128}$/;

function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // id del usuario en sesión (se guarda al iniciar sesión): no puede cambiarse su propio rol ni desactivarse
  const miId = sessionStorage.getItem('userId');

  const cargarUsuarios = useCallback(async () => {
    try {
      const data = await listarUsuarios();
      setUsuarios(data.content || []);
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial de la lista
  useEffect(() => {
    let cancelado = false;
    listarUsuarios()
      .then((data) => {
        if (!cancelado) setUsuarios(data.content || []);
      })
      .catch((err) => Swal.fire('Error', err.message, 'error'))
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  // ------------------------------------------------------------ formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const cerrarModal = () => {
    setForm(FORM_INICIAL);
    setEditandoId(null);
    setMostrarModal(false);
  };

  const abrirNuevo = () => {
    setForm(FORM_INICIAL);
    setEditandoId(null);
    setMostrarModal(true);
  };

  const abrirEditar = (u) => {
    setEditandoId(u.id);
    setForm({
      ...FORM_INICIAL,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      phone: u.phone || '',
      role: u.role,
    });
    setMostrarModal(true);
  };

  function validar() {
    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
      return 'El nombre y el apellido deben tener al menos 2 caracteres.';
    }
    if (!form.email.trim().toLowerCase().endsWith(DOMINIO_CORREO)) {
      return `El correo debe pertenecer al dominio ${DOMINIO_CORREO} del taller.`;
    }
    if (!editandoId) {
      if (!REGEX_PASSWORD.test(form.password)) {
        return 'La contraseña debe tener mínimo 12 caracteres, con mayúscula, minúscula y número.';
      }
      if (form.cargo.trim() && form.cargo.trim().length < 2) {
        return 'El cargo debe tener al menos 2 caracteres.';
      }
    }
    return null;
  }

  async function guardarUsuario(e) {
    e.preventDefault();

    const problema = validar();
    if (problema) {
      Swal.fire('Revisa los datos', problema, 'warning');
      return;
    }

    setGuardando(true);
    try {
      const correo = form.email.trim().toLowerCase();

      if (editandoId) {
        await editarUsuario(editandoId, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: correo,
          phone: form.phone.trim(),
        });
        Swal.fire('Actualizado', 'Usuario actualizado correctamente', 'success');
      } else {
        await crearUsuario({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: correo,
          phone: form.phone.trim() || undefined,
          password: form.password,
          role: form.role,
          // El cargo viaja en el perfil de empleado (si no se escribe, el backend pone uno según el rol)
          ...(form.cargo.trim() ? { employeeProfile: { jobTitle: form.cargo.trim() } } : {}),
        });
        Swal.fire('Registrado', `Usuario ${correo} creado correctamente`, 'success');
      }

      cerrarModal();
      await cargarUsuarios();
    } catch (err) {
      Swal.fire('No se pudo guardar', err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  // ------------------------------------------------------------ roles y estado
  async function actualizarRol(u, nuevoRol) {
    if (nuevoRol === u.role) return;

    const confirmacion = await Swal.fire({
      title: '¿Cambiar el rol?',
      text: `${u.firstName} ${u.lastName} pasará de ${u.role} a ${nuevoRol} (${DESCRIPCION_ROL[nuevoRol] || ''}).`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cambiar',
      cancelButtonText: 'Cancelar',
    });
    if (!confirmacion.isConfirmed) return;

    try {
      await cambiarRol(u.id, nuevoRol);
      await cargarUsuarios();
      Swal.fire('Rol actualizado', 'El nuevo rol se aplica desde su siguiente acción en el sistema.', 'success');
    } catch (err) {
      Swal.fire('No se pudo cambiar el rol', err.message, 'error');
    }
  }

  async function actualizarEstado(u) {
    const activar = !u.isActive;

    const confirmacion = await Swal.fire({
      title: activar ? '¿Activar usuario?' : '¿Desactivar usuario?',
      text: activar
        ? `${u.firstName} ${u.lastName} podrá iniciar sesión nuevamente.`
        : `${u.firstName} ${u.lastName} no podrá iniciar sesión y perderá el acceso inmediatamente.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: activar ? 'Activar' : 'Desactivar',
      cancelButtonText: 'Cancelar',
    });
    if (!confirmacion.isConfirmed) return;

    try {
      await cambiarEstado(u.id, activar);
      await cargarUsuarios();
    } catch (err) {
      Swal.fire('No se pudo cambiar el estado', err.message, 'error');
    }
  }

  const activos = usuarios.filter((u) => u.isActive).length;

  return (
    <>
      <NavbarJefe />
      <div className="page-proveedores">
        <div className="encabezado d-flex align-items-center gap-3 p-3">
          <div>
            <h2>Gestión de Usuarios y Roles</h2>
            <h5>Colaboradores del taller con acceso al sistema</h5>
          </div>
        </div>

        <div className="busquedar container-fluid px-0">
          <div className="contenedor-cards row g-3 mb-4">
            <div className="col-md-4">
              <div className="card p-3">
                <span>Total usuarios</span>
                <h2 className="mt-2">{usuarios.length}</h2>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-3">
                <span>Activos</span>
                <h2 className="mt-2 text-success">{activos}</h2>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-3">
                <span>Inactivos</span>
                <h2 className="mt-2 text-danger">{usuarios.length - activos}</h2>
              </div>
            </div>
          </div>

          <div className="tabla-contenedor">
            <div className="card shadow p-3">
              <div className="card-header bg-transparent border-0 d-flex justify-content-between align-items-center px-0 mb-3">
                <h3 className="mb-0 text-white">Listado de Usuarios</h3>
                <button className="btn btn-registrar" onClick={abrirNuevo}>
                  <i className="fa-solid fa-plus"></i> Registrar Usuario
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-hover nowrap w-100">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Cargo</th>
                      <th>Rol de acceso</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cargando && (
                      <tr>
                        <td colSpan="6" className="text-center">Cargando usuarios...</td>
                      </tr>
                    )}
                    {!cargando && usuarios.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center">No hay usuarios registrados</td>
                      </tr>
                    )}
                    {usuarios.map((u) => {
                      const esSuperAdmin = u.role === 'SUPER_ADMIN';
                      const soyYo = String(u.id) === miId;
                      const opcionesRol = ROLES_ASIGNABLES.includes(u.role)
                        ? ROLES_ASIGNABLES
                        : [u.role, ...ROLES_ASIGNABLES];

                      return (
                        <tr key={u.id}>
                          <td>
                            {u.firstName} {u.lastName} {soyYo && <small>(tú)</small>}
                          </td>
                          <td>{u.email}</td>
                          <td>{u.cargo || 'Sin cargo'}</td>
                          <td style={{ minWidth: '190px' }}>
                            <select
                              className="form-select form-select-sm"
                              value={u.role}
                              onChange={(e) => actualizarRol(u, e.target.value)}
                              disabled={esSuperAdmin || soyYo || !u.isActive}
                              title={DESCRIPCION_ROL[u.role]}
                            >
                              {opcionesRol.map((r) => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <span className={u.isActive ? 'badge bg-success' : 'badge bg-danger'}>
                              {u.isActive ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm btn-warning me-2"
                              onClick={() => abrirEditar(u)}
                              disabled={esSuperAdmin}
                              title="Editar datos"
                            >
                              <i className="fa-solid fa-pen"></i>
                            </button>
                            <button
                              className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                              onClick={() => actualizarEstado(u)}
                              disabled={esSuperAdmin || soyYo}
                            >
                              {u.isActive ? 'Desactivar' : 'Activar'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Qué puede hacer cada rol (coincide con la configuración de seguridad del backend) */}
          <div className="card shadow p-3 mt-4">
            <h4 className="text-white mb-3">Roles y permisos</h4>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Rol</th>
                    <th>Acceso</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(DESCRIPCION_ROL).map(([rol, descripcion]) => (
                    <tr key={rol}>
                      <td>{rol}</td>
                      <td>{descripcion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal para registrar / editar */}
        {mostrarModal && (
          <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content text-bg-dark border-secondary">
                <div className="modal-header">
                  <h5 className="modal-title">{editandoId ? 'Editar Usuario' : 'Registrar Usuario'}</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={cerrarModal}></button>
                </div>

                <form onSubmit={guardarUsuario}>
                  <div className="modal-body">
                    <div className="row g-2">
                      <div className="col-md-6">
                        <input
                          type="text"
                          name="firstName"
                          className="form-control"
                          placeholder="Nombre"
                          value={form.firstName}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="text"
                          name="lastName"
                          className="form-control"
                          placeholder="Apellido"
                          value={form.lastName}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="mt-2">
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        placeholder={`correo${DOMINIO_CORREO}`}
                        value={form.email}
                        onChange={handleChange}
                      />
                      <small className="text-secondary">Solo correos del dominio {DOMINIO_CORREO}</small>
                    </div>

                    <div className="mt-2">
                      <input
                        type="text"
                        name="phone"
                        className="form-control"
                        placeholder="Teléfono (opcional)"
                        value={form.phone}
                        onChange={handleChange}
                      />
                    </div>

                    {!editandoId && (
                      <>
                        <div className="mt-2">
                          <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Contraseña"
                            autoComplete="new-password"
                            value={form.password}
                            onChange={handleChange}
                          />
                          <small className="text-secondary">
                            Mínimo 12 caracteres, con mayúscula, minúscula y número. Se guarda cifrada.
                          </small>
                        </div>

                        <div className="mt-2">
                          <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                            {ROLES_ASIGNABLES.map((r) => (
                              <option key={r} value={r}>
                                {r} — {DESCRIPCION_ROL[r]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="mt-2">
                          <input
                            type="text"
                            name="cargo"
                            className="form-control"
                            placeholder="Cargo (opcional, ej. Mecánico de motor)"
                            value={form.cargo}
                            onChange={handleChange}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={cerrarModal}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-registrar" disabled={guardando}>
                      {guardando ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default GestionUsuarios;
