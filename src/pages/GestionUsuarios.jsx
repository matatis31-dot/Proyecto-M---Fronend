import { useEffect, useState } from 'react'; 

import { 

  listarUsuarios, 

  cambiarRol, 

  cambiarEstado, 

  crearUsuario, 

} from '../services/usuarioService'; 

 

function GestionUsuarios() { 

 

 

   

  const [usuarios, setUsuarios] = useState([]); 

  const [error, setError] = useState(''); 

  const [mostrarForm, setMostrarForm] = useState(false); 

 

  const [form, setForm] = useState({ 

    firstName: '', 

    lastName: '', 

    email: '', 

    phone: '', 

    password: '', 

    role: 'MECANICO', 

    trabajadorId: '', 

  }); 

 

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

 

  const handleChange = (e) => { 

    const { name, value } = e.target; 

    setForm((prev) => ({ 

      ...prev, 

      [name]: value, 

    })); 

  }; 

 

  async function crearCuenta(e) { 

    e.preventDefault(); 

 

    try { 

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

 

      setMostrarForm(false); 

      await cargarUsuarios(); 

      alert('Usuario creado correctamente'); 

    } catch (err) { 

      setError(err.message); 

    } 

  } 

 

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

 

      {error && <div className="alert alert-danger">{error}</div>} 

 

      <div className="d-flex gap-2 mb-3"> 

        <button className="btn btn-secondary" onClick={cargarUsuarios}> 

          Actualizar lista 

        </button> 

 

        <button 

          className="btn btn-primary" 

          onClick={() => setMostrarForm(!mostrarForm)} 

        > 

          {mostrarForm ? 'Cancelar' : 'Agregar usuario'} 

        </button> 

      </div> 

 

      {/* FORMULARIO DE CREACIÓN */} 

      {mostrarForm && ( 

        <form onSubmit={crearCuenta} className="card card-body mb-4 bg-light text-dark"> 

          <h4 className="mb-3">Nuevo Usuario</h4> 

          <div className="row g-3"> 

            <div className="col-md-6"> 

              <label className="form-label">Nombre</label> 

              <input 

                type="text" 

                name="firstName" 

                className="form-control" 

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

                value={form.email} 

                onChange={handleChange} 

                required 

              /> 

            </div> 

 

            <div className="col-md-6"> 

              <label className="form-label">Teléfono</label> 

              <input 

                type="text" 

                name="phone" 

                className="form-control" 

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

              </select> 

            </div> 

 

            <div className="col-12 mt-3"> 

              <button type="submit" className="btn btn-success me-2"> 

                Guardar 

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

      <div className="table-responsive"> 

        <table className="table table-striped align-middle"> 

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

                      actualizarRol(usuario.id, e.target.value) 

                    } 

                    className="form-select form-select-sm" 

                    disabled={!usuario.isActive} 

                  > 

                    <option value="ADMIN">ADMIN</option> 

                    <option value="ADMINISTRATIVO">ADMINISTRATIVO</option> 

                    <option value="AUXILIAR">AUXILIAR</option> 

                    <option value="MECANICO">MECANICO</option> 

                  </select> 

                </td> 

                <td>{usuario.isActive ? 'Activo' : 'Inactivo'}</td> 

                <td> 

                  <button 

                    className={`btn btn-sm ${ 

                      usuario.isActive ? 'btn-danger' : 'btn-success' 

                    }`} 

                    onClick={() => 

                      actualizarEstado(usuario.id, !usuario.isActive) 

                    } 

                  > 

                    {usuario.isActive ? 'Desactivar' : 'Activar'} 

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