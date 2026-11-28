// Lógica equivalente a cambiarEstado() de SoporteList.jsx
function avanzarEstado(boton) {
    const tarjeta = boton.closest('.orden-card');
    const pill = tarjeta.querySelector('.status-pill');
    const estadoActual = tarjeta.getAttribute('data-estado');

    const estados = ['Pendiente', 'En Reparación', 'Listo para Entrega'];
    const clases = ['estado-pendiente', 'estado-proceso', 'estado-resuelto'];

    const indice = estados.indexOf(estadoActual);
    const siguienteIndice = (indice + 1) % estados.length;

    const nuevoEstado = estados[siguienteIndice];
    const nuevaClase = clases[siguienteIndice];

    tarjeta.setAttribute('data-estado', nuevoEstado);
    pill.textContent = nuevoEstado;
    pill.className = `status-pill ${nuevaClase}`;
}

function filtrarOrdenes(estado, boton) {
    document.querySelectorAll('.filtro-btn').forEach(btn => btn.classList.remove('activo'));
    boton.classList.add('activo');

    const tarjetas = document.querySelectorAll('.orden-card');
    tarjetas.forEach(card => {
        const estadoCard = card.getAttribute('data-estado');
        card.style.display = (estado === 'Todos' || estadoCard === estado) ? 'flex' : 'none';
    });
}