
import { useEffect, useState } from 'react';
import {
  listarUsuarios,
  cambiarRol,
  cambiarEstado,
} from '../services/usuarioService';

function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');
//____________________________________________________agregar usuario primero el formularip
const [form, setForm] = useState({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  role: 'MECANICO',
  trabajadorId: '',
});
//___________//
async function crearCuenta(e) {
  e.preventDefault();

  try {
    const { crearUsuario } = await import(
      '../services/usuarioService'
    );

    await crearUsuario({
      ...form,
      trabajadorId: Number(form.trabajadorId),
    });

    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: 'MECANICO',
      trabajadorId: '',
    });

    await cargarUsuarios();

    alert('Usuario creado correctamente');
  } catch (err) {
    setError(err.message);
  }
}

  async function cargarUsuarios() {
    try {
      const data = await listarUsuarios();

      setUsuarios(data.content || []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }
  

  useEffect(() => {
    cargarUsuarios();
  }, []);

  async function actualizarRol(id, role) {
    try {
      await cambiarRol(id, role);
      await cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  async function actualizarEstado(id, isActive) {
    try {
      await cambiarEstado(id, isActive);
      await cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container mt-4">
      <h2>Gestión de usuarios</h2>
//____________es una pruevita esta en desarollo 🤣😭😭😭 //


      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <button
        className="btn btn-primary mb-3"
        onClick={cargarUsuarios}
      >
        Actualizar lista
      </button>

      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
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
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>
                  {usuario.firstName} {usuario.lastName}
                </td>

                <td>{usuario.email}</td>

                <td>{usuario.cargo || 'Sin cargo'}</td>

                <td>
                  <select
                    value={usuario.role}
                    onChange={(e) =>
                      actualizarRol(
                        usuario.id,
                        e.target.value
                      )
                    }
                    className="form-select"
                    disabled={!usuario.isActive}
                  >
                    <option value="ADMIN">
                      ADMIN
                    </option>

                    <option value="ADMINISTRATIVO">
                      ADMINISTRATIVO
                    </option>

                    <option value="AUXILIAR">
                      AUXILIAR
                    </option>

                    <option value="MECANICO">
                      MECANICO
                    </option>
                  </select>
                </td>

                <td>
                  {usuario.isActive
                    ? 'Activo'
                    : 'Inactivo'}
                </td>

                <td>
                  <button
                    className={`btn btn-sm ${
                      usuario.isActive
                        ? 'btn-danger'
                        : 'btn-success'
                    }`}
                    onClick={() =>
                      actualizarEstado(
                        usuario.id,
                        !usuario.isActive
                      )
                    }
                  >
                    {usuario.isActive
                      ? 'Desactivar'
                      : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GestionUsuarios;
