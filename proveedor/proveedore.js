// Base de datos simulada de proveedores registrados y lo que ofrece cada uno
const proveedores = [
    {
        id: 1,
        empresa: "Autopartes Bogotá S.A.S",
        nit: "901.445.221-3",
        contacto: "Diana Ruiz",
        telefono: "320 555 1234",
        correo: "pedidos@autopartesbogota.com",
        categoria: "Frenos y Suspensión",
        productos: [
            { nombre: "Juego Pastillas de Freno Delanteras", precio: 95000 },
            { nombre: "Discos de Freno Ventilados (Par)", precio: 240000 },
            { nombre: "Amortiguador Delantero Hidráulico", precio: 185000 },
            { nombre: "Terminales de Dirección (Par)", precio: 78000 }
        ]
    },
    {
        id: 2,
        empresa: "Lubricantes y Filtros El Motor",
        nit: "900.812.339-1",
        contacto: "Jorge Mendoza",
        telefono: "311 890 4512",
        correo: "ventas@elmotorlubricantes.com",
        categoria: "Aceites y Mantenimiento",
        productos: [
            { nombre: "Aceite Sintético 5W-30 (Galón 4L)", precio: 135000 },
            { nombre: "Aceite Semisintético 10W-40 (Galón 4L)", precio: 92000 },
            { nombre: "Filtro de Aceite Original", precio: 28000 },
            { nombre: "Filtro de Aire de Motor", precio: 35000 },
            { nombre: "Refrigerante Orgánico 50/50 (Galón)", precio: 42000 }
        ]
    },
    {
        id: 3,
        empresa: "ElectroAuto Colombia Ltda.",
        nit: "830.114.908-5",
        contacto: "Camila Torres",
        telefono: "315 234 9876",
        correo: "cotizaciones@electroauto.co",
        categoria: "Baterías y Sistema Eléctrico",
        productos: [
            { nombre: "Batería 12V 65Ah Libre Mantenimiento", precio: 360000 },
            { nombre: "Kit Bombillos LED H4 Alta Potencia", precio: 110000 },
            { nombre: "Alternador Reconstruido Garantizado", precio: 480000 },
            { nombre: "Juego de Bujías Iridium (x4)", precio: 145000 }
        ]
    },
    {
        id: 4,
        empresa: "Importadora Repuestos del Sur",
        nit: "901.998.112-0",
        contacto: "Ricardo Gómez",
        telefono: "300 765 4321",
        correo: "comercial@repuestosdelsur.com",
        categoria: "Repuestos de Motor",
        productos: [
            { nombre: "Kit de Repartición (Correa + Tensor)", precio: 290000 },
            { nombre: "Bomba de Agua Completa", precio: 165000 },
            { nombre: "Empaque de Culata Grafito", precio: 85000 },
            { nombre: "Kit de Embrague (Prensa + Disco + Balinera)", precio: 520000 }
        ]
    }
];

let proveedorActual = null;
let itemsCotizacion = [];

// Formatear moneda en pesos colombianos
function formatoMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
    }).format(valor);
}

// Renderizar tarjetas de proveedores
function renderizarProveedores(lista) {
    const grid = document.getElementById('grid-proveedores');
    grid.innerHTML = '';

    if (lista.length === 0) {
        grid.innerHTML = `<p class="sin-resultados">No se encontraron proveedores con ese criterio.</p>`;
        return;
    }

    lista.forEach(prov => {
        const tagsProductos = prov.productos
            .map(p => `<span class="tag-producto"><i class="fa-solid fa-check"></i> ${p.nombre}</span>`)
            .join('');

        const card = document.createElement('div');
        card.className = 'proveedor-card';
        card.innerHTML = `
            <div class="card-top">
                <span class="categoria-badge">${prov.categoria}</span>
                <h3>${prov.empresa}</h3>
                <p class="nit-texto"><strong>NIT:</strong> ${prov.nit}</p>
            </div>

            <div class="card-contacto">
                <p><i class="fa-solid fa-user"></i> ${prov.contacto}</p>
                <p><i class="fa-solid fa-phone"></i> ${prov.telefono}</p>
                <p><i class="fa-solid fa-envelope"></i> ${prov.correo}</p>
            </div>

            <div class="card-productos">
                <h4>Lo que ofrece este proveedor:</h4>
                <div class="tags-contenedor">
                    ${tagsProductos}
                </div>
            </div>

            <div class="card-acciones">
                <button type="button" class="btn-cotizar" onclick="abrirModalCotizacion(${prov.id})">
                    <i class="fa-solid fa-file-invoice-dollar"></i> Hacer Cotización
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Filtrar proveedores desde el buscador
function filtrarProveedores() {
    const texto = document.getElementById('buscador-proveedor').value.toLowerCase();
    const filtrados = proveedores.filter(p =>
        p.empresa.toLowerCase().includes(texto) ||
        p.categoria.toLowerCase().includes(texto) ||
        p.nit.toLowerCase().includes(texto) ||
        p.productos.some(prod => prod.nombre.toLowerCase().includes(texto))
    );
    renderizarProveedores(filtrados);
}

// Abrir modal de cotización para un proveedor específico
function abrirModalCotizacion(idProveedor) {
    proveedorActual = proveedores.find(p => p.id === idProveedor);
    if (!proveedorActual) return;

    document.getElementById('modal-subtitulo-proveedor').textContent = `${proveedorActual.empresa} (NIT: ${proveedorActual.nit})`;
    document.getElementById('resumen-proveedor').innerHTML = `
        <div><strong>Asesor:</strong> ${proveedorActual.contacto}</div>
        <div><strong>Teléfono:</strong> ${proveedorActual.telefono}</div>
        <div><strong>Correo:</strong> ${proveedorActual.correo}</div>
    `;

    // Cargar productos del proveedor (por defecto los 2 primeros marcados)
    itemsCotizacion = proveedorActual.productos.map((prod, index) => ({
        seleccionado: index === 0,
        nombre: prod.nombre,
        cantidad: 1,
        precio: prod.precio
    }));

    renderizarTablaModal();
    document.getElementById('modal-cotizacion').classList.add('activo');
}

function cerrarModal() {
    document.getElementById('modal-cotizacion').classList.remove('activo');
}

// Renderizar tabla editable dentro del modal
function renderizarTablaModal() {
    const tbody = document.getElementById('lista-productos-cotizar');
    tbody.innerHTML = '';

    itemsCotizacion.forEach((item, idx) => {
        const subtotal = item.seleccionado ? item.cantidad * item.precio : 0;
        const tr = document.createElement('tr');
        if (!item.seleccionado) tr.classList.add('fila-inactiva');

        tr.innerHTML = `
            <td style="text-align:center;">
                <input type="checkbox" ${item.seleccionado ? 'checked' : ''} onchange="toggleItem(${idx}, this.checked)">
            </td>
            <td>${item.nombre}</td>
            <td>
                <input type="number" class="input-tabla" min="1" value="${item.cantidad}" 
                    ${!item.seleccionado ? 'disabled' : ''} 
                    onchange="actualizarCantidad(${idx}, this.value)">
            </td>
            <td>
                <input type="number" class="input-tabla" min="0" step="1000" value="${item.precio}" 
                    ${!item.seleccionado ? 'disabled' : ''} 
                    onchange="actualizarPrecio(${idx}, this.value)">
            </td>
            <td><strong>${formatoMoneda(subtotal)}</strong></td>
        `;
        tbody.appendChild(tr);
    });

    calcularTotales();
}

function toggleItem(idx, estado) {
    itemsCotizacion[idx].seleccionado = estado;
    renderizarTablaModal();
}

function actualizarCantidad(idx, valor) {
    itemsCotizacion[idx].cantidad = Math.max(1, parseInt(valor) || 1);
    renderizarTablaModal();
}

function actualizarPrecio(idx, valor) {
    itemsCotizacion[idx].precio = Math.max(0, parseFloat(valor) || 0);
    renderizarTablaModal();
}

function agregarProductoExtra() {
    const nombreInput = document.getElementById('extra-nombre');
    const cantInput = document.getElementById('extra-cant');
    const precioInput = document.getElementById('extra-precio');

    const nombre = nombreInput.value.trim();
    if (!nombre) {
        alert('Escribe el nombre del repuesto que deseas agregar.');
        return;
    }

    itemsCotizacion.push({
        seleccionado: true,
        nombre: nombre,
        cantidad: Math.max(1, parseInt(cantInput.value) || 1),
        precio: Math.max(0, parseFloat(precioInput.value) || 0)
    });

    nombreInput.value = '';
    cantInput.value = 1;
    precioInput.value = 0;
    renderizarTablaModal();
}

function calcularTotales() {
    const subtotal = itemsCotizacion
        .filter(i => i.seleccionado)
        .reduce((acc, i) => acc + (i.cantidad * i.precio), 0);

    const iva = subtotal * 0.19;
    const total = subtotal + iva;

    document.getElementById('txt-subtotal').textContent = formatoMoneda(subtotal);
    document.getElementById('txt-iva').textContent = formatoMoneda(iva);
    document.getElementById('txt-total').textContent = formatoMoneda(total);

    return { subtotal, iva, total };
}

// Generar y descargar PDF con jsPDF
function generarPDF() {
    const seleccionados = itemsCotizacion.filter(i => i.seleccionado);
    if (seleccionados.length === 0) {
        alert('Selecciona al menos un producto para generar la cotización en PDF.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const totales = calcularTotales();
    const fechaHoy = new Date().toLocaleDateString('es-CO');
    const numCotizacion = 'COT-' + Math.floor(1000 + Math.random() * 9000);
    const notas = document.getElementById('notas-cotizacion').value.trim();

    // Encabezado Azul Taller Chaparro
    doc.setFillColor(35, 95, 129); // #235f81
    doc.rect(0, 0, 210, 38, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('TALLER CHAPARRO', 15, 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Solicitud Formal de Cotización a Proveedor', 15, 26);

    doc.setFont('helvetica', 'bold');
    doc.text(`N°: ${numCotizacion}`, 195, 18, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${fechaHoy}`, 195, 26, { align: 'right' });

    // Bloque Datos del Proveedor
    doc.setTextColor(35, 95, 129);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL PROVEEDOR', 15, 50);

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Empresa: ${proveedorActual.empresa}`, 15, 58);
    doc.text(`NIT: ${proveedorActual.nit}`, 15, 64);
    doc.text(`Contacto: ${proveedorActual.contacto}`, 15, 70);
    doc.text(`Teléfono: ${proveedorActual.telefono}   |   Correo: ${proveedorActual.correo}`, 15, 76);

    // Tabla de ítems
    const filasTabla = seleccionados.map((item, index) => [
        index + 1,
        item.nombre,
        item.cantidad,
        formatoMoneda(item.precio),
        formatoMoneda(item.cantidad * item.precio)
    ]);

    doc.autoTable({
        startY: 85,
        head: [['#', 'Descripción del Repuesto / Producto', 'Cant.', 'Valor Unitario', 'Subtotal']],
        body: filasTabla,
        theme: 'striped',
        headStyles: { fillColor: [35, 95, 129], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9.5, cellPadding: 4 },
        columnStyles: {
            0: { halign: 'center', cellWidth: 12 },
            2: { halign: 'center', cellWidth: 18 },
            3: { halign: 'right', cellWidth: 35 },
            4: { halign: 'right', cellWidth: 35 }
        }
    });

    // Cuadro de Totales
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(`Subtotal: ${formatoMoneda(totales.subtotal)}`, 195, finalY, { align: 'right' });
    doc.text(`IVA (19%): ${formatoMoneda(totales.iva)}`, 195, finalY + 6, { align: 'right' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(35, 95, 129);
    doc.text(`TOTAL ESTIMADO: ${formatoMoneda(totales.total)}`, 195, finalY + 14, { align: 'right' });

    // Observaciones si existen
    if (notas) {
        doc.setFontSize(10);
        doc.setTextColor(35, 95, 129);
        doc.text('Observaciones:', 15, finalY + 24);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(70, 70, 70);
        const lineasNotas = doc.splitTextToSize(notas, 180);
        doc.text(lineasNotas, 15, finalY + 30);
    }

    // Pie de página
    doc.setFontSize(8.5);
    doc.setTextColor(130, 130, 130);
    doc.text('Documento generado desde el sistema de gestión de Taller Chaparro.', 105, 285, { align: 'center' });

    // Descargar archivo
    const nombreArchivo = `Cotizacion_${proveedorActual.empresa.replace(/\s+/g, '_')}_${numCotizacion}.pdf`;
    doc.save(nombreArchivo);
}

// Inicializar vista al cargar la página
renderizarProveedores(proveedores);