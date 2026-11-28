    const API_URL = 'http://localhost:3000';

function verPassword() {
    const inputPass = document.getElementById('password');
    const icono = document.getElementById('icono-ojo');

    if (inputPass.type === 'password') {
        inputPass.type = 'text';
        icono.classList.remove('fa-eye');
        icono.classList.add('fa-eye-slash');
    } else {
        inputPass.type = 'password';
        icono.classList.remove('fa-eye-slash');
        icono.classList.add('fa-eye');
    }
}

async function iniciarSesion(event) {
    event.preventDefault();

    const correo = document.getElementById('correo').value.trim();
    const clave = document.getElementById('password').value;

    try {
        const respuesta = await fetch(`${API_URL}/usuarios?correo=${encodeURIComponent(correo)}&clave=${encodeURIComponent(clave)}`);
        if (!respuesta.ok) throw new Error('Error al consultar usuarios');

        const usuarios = await respuesta.json();

        if (usuarios.length === 0) {
            alert('Correo o contraseña incorrectos.');
            return;
        }

        const usuario = usuarios[0];
        localStorage.setItem('usuarioNombre', usuario.nombre);
        localStorage.setItem('usuarioRol', usuario.rol);

        // Redirige según el rol registrado en db.json
        if (usuario.rol === 'Jefe de Taller') {
            window.location.href = '../jefe/jefe.html';
        } else if (usuario.rol === 'Trabajador') {
            window.location.href = '../Trabajador/trabajador.html';
        } else {
            window.location.href = '../usuario/usuario.html';
        }
    } catch (error) {
        console.error(error);
        alert('No se pudo conectar con la API. Verifica que "npm run api" esté corriendo en la terminal.');
    }
}
