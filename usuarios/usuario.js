const API_URL = 'http://localhost:3000';

// Carga el nombre del usuario activo en sesión
const usuarioGuardado = localStorage.getItem('usuarioNombre') || 'Andrés Gómez';
document.getElementById('pedido-solicitante').value = usuarioGuardado;
document.getElementById('header-usuario').innerHTML = `<i class="fa-solid fa-user-check"></i> ${usuarioGuardado}`;

// ==========================================
// 1. REGISTRO DE CITAS (POST a /citas)
// ==========================================
async function registrarCita(event) {
    event.preventDefault();

    const nuevaCitaObj = {
        cliente: usuarioGuardado,
        placa: document.getElementById('cita-placa').value.trim().toUpperCase(),
        vehiculo: document.getElementById('cita-vehiculo').value.trim(),
        servicio: document.getElementById('cita-servicio').value,
        prioridad: document.getElementById('cita-prioridad').value,
        fecha: document.getElementById('cita-fecha').value,
        hora: document.getElementById('cita-hora').value,
        tecnico: document.getElementById('cita-tecnico').value,
        descripcion: document.getElementById('cita-descripcion').value.trim(),
        estado: 'Pendiente'
    };

    try {
        const respuesta = await fetch(`${API_URL}/citas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevaCitaObj)
        });

        if (!respuesta.ok) throw new Error('Error al guardar en json-server');

        const citaGuardada = await respuesta.json();

        document.getElementById('detalle-ticket-cita').innerHTML = `
            <p><strong>Código Cita:</strong> #${citaGuardada.id}</p>
            <p><strong>Vehículo:</strong> ${citaGuardada.vehiculo} (${citaGuardada.placa})</p>
            <p><strong>Servicio:</strong> ${citaGuardada.servicio}</p>
            <p><strong>Fecha y Hora:</strong> ${citaGuardada.fecha} a las ${citaGuardada.hora}</p>
            <p><strong>Mecánico:</strong> ${citaGuardada.tecnico}</p>
        `;

        document.getElementById('formulario-cita-contenedor').style.display = 'none';
        document.getElementById('confirmacion-cita').style.display = 'block';
    } catch (error) {
        console.error(error);
        alert('No se pudo conectar con la API. Asegúrate de tener corriendo "npm run api" en la terminal.');
    }
}

function nuevaCita() {
    document.getElementById('form-cita').reset();
    document.getElementById('confirmacion-cita').style.display = 'none';
    document.getElementById('formulario-cita-contenedor').style.display = 'block';
}

// ==========================================
// 2. SOLICITUD DE REPUESTOS (POST a /pedidos)
// ==========================================
let repuestos = [];

function agregarItemLista() {
    const inputNombre = document.getElementById('nombre-repuesto');
    const inputCantidad = document.getElementById('cantidad-repuesto');
    const nombre = inputNombre.value.trim();
    const cantidad = parseInt(inputCantidad.value);

    if (!nombre || isNaN(cantidad) || cantidad < 1) {
        alert('Escribe el nombre del repuesto y una cantidad válida.');
        return;
    }

    repuestos.push({ nombre, cantidad });
    inputNombre.value = '';
    inputCantidad.value = 1;
    inputNombre.focus();
    renderizarLista();
}

function eliminarItem(index) {
    repuestos.splice(index, 1);
    renderizarLista();
}

function renderizarLista() {
    const ul = document.getElementById('lista-repuestos');
    ul.innerHTML = '';

    if (repuestos.length === 0) {
        ul.innerHTML = '<li class="lista-vacia">Aún no has añadido repuestos a la lista.</li>';
        return;
    }

    repuestos.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'item-agregado';
        li.innerHTML = `
            <span><strong>${item.cantidad}x</strong> ${item.nombre}</span>
            <button type="button" class="btn-quitar" onclick="eliminarItem(${index})" title="Quitar">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        ul.appendChild(li);
    });
}

async function enviarPedido(event) {
    event.preventDefault();

    if (repuestos.length === 0) {
        alert('Debes añadir al menos un repuesto antes de registrar el pedido.');
        return;
    }

    const nuevoPedidoObj = {
        solicitante: document.getElementById('pedido-solicitante').value,
        placa: document.getElementById('pedido-placa').value.trim().toUpperCase(),
        vehiculo: document.getElementById('pedido-vehiculo').value.trim(),
        prioridad: document.getElementById('pedido-prioridad').value,
        repuestos: repuestos,
        observaciones: document.getElementById('pedido-observaciones').value.trim(),
        estado: 'Pendiente',
        fechaPedido: new Date().toISOString().split('T')[0]
    };

    try {
        const respuesta = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoPedidoObj)
        });

        if (!respuesta.ok) throw new Error('Error al guardar pedido en json-server');

        const pedidoGuardado = await respuesta.json();
        const listaTexto = pedidoGuardado.repuestos.map(r => `${r.cantidad}x ${r.nombre}`).join(', ');

        document.getElementById('detalle-ticket-pedido').innerHTML = `
            <p><strong>Código Pedido:</strong> #${pedidoGuardado.id}</p>
            <p><strong>Creado por:</strong> ${pedidoGuardado.solicitante}</p>
            <p><strong>Vehículo:</strong> ${pedidoGuardado.vehiculo} (${pedidoGuardado.placa})</p>
            <p><strong>Prioridad:</strong> ${pedidoGuardado.prioridad}</p>
            <p><strong>Repuestos solicitados:</strong> ${listaTexto}</p>
        `;

        document.getElementById('formulario-pedido-contenedor').style.display = 'none';
        document.getElementById('confirmacion-pedido').style.display = 'block';
    } catch (error) {
        console.error(error);
        alert('No se pudo conectar con la API. Asegúrate de tener corriendo "npm run api" en la terminal.');
    }
}

function nuevoPedido() {
    repuestos = [];
    renderizarLista();
    document.getElementById('form-pedido').reset();
    document.getElementById('pedido-solicitante').value = usuarioGuardado;
    document.getElementById('confirmacion-pedido').style.display = 'none';
    document.getElementById('formulario-pedido-contenedor').style.display = 'block';
}