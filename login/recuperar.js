function enviarRecuperacion(e) {
    e.preventDefault();
    const correo = document.getElementById('correoRecuperar').value;
    document.getElementById('correoMostrado').textContent = correo;
    document.getElementById('formRecuperar').style.display = 'none';
    document.getElementById('mensajeExito').style.display = 'flex';
}