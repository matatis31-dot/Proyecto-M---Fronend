import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';

const API_AUTH = 'http://localhost:8080/api/auth';

export default function RecuperarPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Si viene ?token=... en la URL del correo, pasa directo al paso 2
  const tokenUrl = searchParams.get('token') || '';
  const [paso, setPaso] = useState(tokenUrl ? 2 : 1);
  const [correo, setCorreo] = useState('');
  const [token, setToken] = useState(tokenUrl);
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    if (!correo.trim()) {
      Swal.fire('Atención', 'Ingresa tu correo registrado', 'warning');
      return;
    }

    setCargando(true);
    try {
      const resp = await fetch(`${API_AUTH}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: correo.trim() })
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data.message || data.mensaje || 'No se pudo enviar el correo');
      }

      Swal.fire('Revisa tu correo', data.mensaje || 'Te enviamos el enlace/token de recuperación.', 'success');
      setPaso(2);
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecer = async (e) => {
    e.preventDefault();

    if (!token.trim()) {
      Swal.fire('Atención', 'Ingresa el token recibido en tu correo', 'warning');
      return;
    }
    if (nuevaPassword.length < 8 || nuevaPassword.length > 72) {
      Swal.fire('Contraseña inválida', 'Debe tener entre 8 y 72 caracteres', 'warning');
      return;
    }
    if (nuevaPassword !== confirmarPassword) {
      Swal.fire('No coinciden', 'Las contraseñas no son iguales', 'warning');
      return;
    }

    setCargando(true);
    try {
      const resp = await fetch(`${API_AUTH}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: token.trim(),
          nuevaPassword
        })
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.message || 'Enlace o token inválido o vencido');
      }

      await Swal.fire('¡Contraseña actualizada!', 'Ya puedes iniciar sesión con tu nueva contraseña.', 'success');
      navigate('/', { replace: true });
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '60px auto', padding: '28px', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.12)', background: '#fff' }}>
      <h2 style={{ marginBottom: '12px', textAlign: 'center' }}>Recuperar Contraseña</h2>

      {paso === 1 ? (
        <form onSubmit={handleSolicitarCodigo} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ fontSize: '14px', color: '#555' }}>
            Ingresa el correo electrónico asociado a tu cuenta para enviarte las instrucciones.
          </p>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          <button
            type="submit"
            disabled={cargando}
            style={{ padding: '10px', borderRadius: '6px', border: 'none', background: '#1b6ca8', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {cargando ? 'Enviando...' : 'Enviar instrucciones'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRestablecer} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ fontSize: '14px', color: '#555' }}>
            Ingresa el token recibido en tu correo y escribe tu nueva contraseña (mínimo 8 caracteres).
          </p>
          <input
            type="text"
            placeholder="Token de recuperación"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          <input
            type="password"
            placeholder="Nueva contraseña (8 - 72 caracteres)"
            value={nuevaPassword}
            onChange={(e) => setNuevaPassword(e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          <input
            type="password"
            placeholder="Confirmar nueva contraseña"
            value={confirmarPassword}
            onChange={(e) => setConfirmarPassword(e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          <button
            type="submit"
            disabled={cargando}
            style={{ padding: '10px', borderRadius: '6px', border: 'none', background: '#1b6ca8', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {cargando ? 'Guardando...' : 'Restablecer contraseña'}
          </button>
        </form>
      )}

      <div style={{ marginTop: '16px', textAlign: 'center' }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{ background: 'transparent', border: 'none', color: '#1b6ca8', textDecoration: 'underline', cursor: 'pointer' }}
        >
          Volver al inicio de sesión
        </button>
      </div>
    </div>
  );
}