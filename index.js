// --- LÓGICA DEL CARRUSEL ---
let indiceActual = 0;
const slides = document.getElementById('slides');
const dots = document.querySelectorAll('.dot');
const totalSlides = dots.length;

function actualizarCarrusel() {
    slides.style.transform = `translateX(-${indiceActual * 100}%)`;
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === indiceActual);
    });
}

function moverCarrusel(direccion) {
    indiceActual = (indiceActual + direccion + totalSlides) % totalSlides;
    actualizarCarrusel();
}

function irASlide(indice) {
    indiceActual = indice;
    actualizarCarrusel();
}

setInterval(() => {
    moverCarrusel(1);
}, 4000);

// --- LÓGICA DEL MENÚ SUPERIOR EN MÓVILES ---
function toggleMenu() {
    document.getElementById('userDropdown').classList.toggle('active');
}

window.addEventListener('click', function(e) {
    const dropdown = document.getElementById('userDropdown');
    if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

// --- LÓGICA DE BOTONES DESPLEGABLES (UBICACIÓN Y HORARIOS) ---
function togglePanel(idPanel, idBoton) {
    const panelSeleccionado = document.getElementById(idPanel);
    const botonSeleccionado = document.getElementById(idBoton);
    const estabaAbierto = panelSeleccionado.classList.contains('abierto');

    // Cierra todos los paneles primero para que no se acumulen
    cerrarPaneles();

    // Si estaba cerrado, lo abre y marca el botón como activo
    if (!estabaAbierto) {
        panelSeleccionado.classList.add('abierto');
        botonSeleccionado.classList.add('activo');
    }
}

function cerrarPaneles() {
    document.querySelectorAll('.panel-desplegable').forEach(panel => {
        panel.classList.remove('abierto');
    });
    document.querySelectorAll('.visitanos-btn').forEach(btn => {
        btn.classList.remove('activo');
    });
}