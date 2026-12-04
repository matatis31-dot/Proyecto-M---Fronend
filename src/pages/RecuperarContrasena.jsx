import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const API_URL = 'http://localhost:8080/api/auth';
const REGLA_CONTRASENA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,128}$/;

function RecuperarContrasena() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [completado, setCompletado] = useState(false);

  useEffect(() => {
    if (!token) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('token');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, [token]);

  const enviarFormulario = async (event) => {
    event.preventDefault();
    setMensaje('');
    setError('');

    if (token && !REGLA_CONTRASENA.test(contrasena)) {
      setError('La contraseña debe tener entre 12 y 128 caracteres, con mayúscula, minúscula y número.');
      return;
    }
    if (token && contrasena !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      const respuesta = await fetch(
        `${API_URL}/${token ? 'reset-password' : 'forgot-password'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(token
            ? { token, nuevaContrasena: contrasena }
            : { correo }),
        },
      );
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(datos.mensaje || datos.detail || `Error HTTP ${respuesta.status}`);
      }

      setMensaje(datos.mensaje || 'Solicitud completada.');
      setCompletado(true);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo completar la solicitud.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container min-vh-100 d-flex align-items-center justify-content-center py-4">
      <section className="card bg-dark text-light border-secondary w-100" style={{ maxWidth: '480px' }}>
        <div className="card-body p-4">
          <h1 className="h3 text-center mb-3">
            {token ? 'Crear nueva contraseña' : 'Recuperar contraseña'}
          </h1>

          {!completado && (
            <p className="text-secondary text-center">
              {token
                ? 'Elige una contraseña segura para tu cuenta.'
                : 'Ingresa el correo de tu cuenta y te enviaremos un enlace de recuperación.'}
            </p>
          )}

          {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!completado && (
            <form onSubmit={enviarFormulario}>
              {!token ? (
                <div className="mb-3">
                  <label htmlFor="correoRecuperacion" className="form-label">Correo electrónico</label>
                  <input
                    id="correoRecuperacion"
                    className="form-control"
                    type="email"
                    autoComplete="email"
                    value={correo}
                    onChange={(event) => setCorreo(event.target.value)}
                    required
                  />
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <label htmlFor="nuevaContrasena" className="form-label">Nueva contraseña</label>
                    <input
                      id="nuevaContrasena"
                      className="form-control"
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      value={contrasena}
                      onChange={(event) => setContrasena(event.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="confirmarContrasena" className="form-label">Confirmar contraseña</label>
                    <input
                      id="confirmarContrasena"
                      className="form-control"
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      value={confirmacion}
                      onChange={(event) => setConfirmacion(event.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <button className="btn btn-primary w-100" type="submit" disabled={cargando}>
                {cargando ? 'Procesando...' : token ? 'Guardar nueva contraseña' : 'Enviar enlace'}
              </button>
            </form>
          )}

          <button
            className="btn btn-link w-100 mt-3"
            type="button"
            onClick={() => navigate('/')}
          >
            Volver al inicio de sesión
          </button>
        </div>
      </section>
    </main>
  );
}

export default RecuperarContrasena;
