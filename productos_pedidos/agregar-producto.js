
        const STORAGE_KEY = 'tallerChaparro_productos';
        const IMAGEN_DEFECTO = 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=500&q=80';

        // Catálogo inicial por defecto si es la primera vez que se abre
        const productosIniciales = [
            { idProducto: 101, nombre: 'Aceite Sintético 5W-30', categoria: 'Lubricantes', precioUnitario: 45000, stock: 24, unidad: 'unid.', imagen: 'https://images.unsplash.com/photo-1635773054018-22c3883f2f3c?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 102, nombre: 'Pastillas de Freno Delanteras', categoria: 'Frenos', precioUnitario: 95000, stock: 8, unidad: 'juegos', imagen: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 103, nombre: 'Filtro de Aceite Universal', categoria: 'Filtros', precioUnitario: 22000, stock: 35, unidad: 'unid.', imagen: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 104, nombre: 'Batería 12V 65Ah', categoria: 'Eléctrico', precioUnitario: 320000, stock: 2, unidad: 'unid.', imagen: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 105, nombre: 'Kit 4 Bujías Iridium', categoria: 'Motor', precioUnitario: 110000, stock: 19, unidad: 'kits', imagen: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 106, nombre: 'Líquido de Frenos DOT 4', categoria: 'Frenos', precioUnitario: 18500, stock: 6, unidad: 'frascos', imagen: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 107, nombre: 'Amortiguador Hidráulico', categoria: 'Frenos', precioUnitario: 185000, stock: 3, unidad: 'unid.', imagen: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=500&q=80' },
            { idProducto: 108, nombre: 'Refrigerante Galón 50/50', categoria: 'Lubricantes', precioUnitario: 34000, stock: 15, unidad: 'gal.', imagen: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=500&q=80' }
        ];

        function obtenerInventario() {
            const guardado = localStorage.getItem(STORAGE_KEY);
            if (!guardado) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(productosIniciales));
                return productosIniciales;
            }
            return JSON.parse(guardado);
        }

        function guardarInventario(lista) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
            renderizarTablaInventario();
        }

        let imagenActual = IMAGEN_DEFECTO;

        function cargarFoto(event) {
            const archivo = event.target.files[0];
            if (!archivo) return;

            const lector = new FileReader();
            lector.onload = function(e) {
                imagenActual = e.target.result;
                document.getElementById('prev-img').src = imagenActual;
            };
            lector.readAsDataURL(archivo);
        }

        // Detecta si el ID escrito ya existe para rellenar datos y sumar stock
        function verificarIdExistente() {
            const id = parseInt(document.getElementById('idProducto').value);
            const aviso = document.getElementById('aviso-id');
            const labelStock = document.getElementById('label-stock');
            const btnSubmit = document.getElementById('btn-submit-form');

            const inventario = obtenerInventario();
            const existente = inventario.find(p => p.idProducto === id);

            if (existente) {
                aviso.textContent = `✓ ID existente (${existente.nombre} - Stock actual: ${existente.stock}). Se sumará la nueva cantidad.`;
                aviso.style.color = '#235f81';
                labelStock.textContent = `Cantidad a Sumar (Actual: ${existente.stock})`;
                btnSubmit.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Actualizar Producto';

                // Rellena automáticamente si el nombre está vacío
                if (!document.getElementById('nombreProducto').value) {
                    document.getElementById('nombreProducto').value = existente.nombre;
                    document.getElementById('precioUnitario').value = existente.precioUnitario;
                    document.getElementById('unidad').value = existente.unidad;
                    document.getElementById('categoria').value = existente.categoria || 'Lubricantes';
                    imagenActual = existente.imagen;
                    document.getElementById('prev-img').src = imagenActual;
                }
            } else {
                aviso.textContent = id ? '+ Nuevo ID disponible' : '';
                aviso.style.color = '#1e8e3e';
                labelStock.textContent = 'Cantidad Inicial (Stock)';
                btnSubmit.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Guardar Nuevo Producto';
            }
        }

        function actualizarVistaPrevia() {
            const id = parseInt(document.getElementById('idProducto').value);
            const nombre = document.getElementById('nombreProducto').value.trim() || 'Nombre del Producto';
            const precio = parseFloat(document.getElementById('precioUnitario').value) || 0;
            const cantidadIngresada = parseInt(document.getElementById('stock').value) || 0;
            const unidad = document.getElementById('unidad').value;

            const existente = obtenerInventario().find(p => p.idProducto === id);
            const stockFinal = existente ? (existente.stock + cantidadIngresada) : cantidadIngresada;

            document.getElementById('prev-id').textContent = `ID: ${id || '---'}`;
            document.getElementById('prev-nombre').textContent = nombre;
            document.getElementById('prev-precio').textContent = '$' + precio.toLocaleString('es-CO');

            const badgeStock = document.getElementById('prev-stock');
            badgeStock.textContent = `${stockFinal} ${unidad}`;

            badgeStock.className = 'stock-badge ';
            if (stockFinal > 10) badgeStock.classList.add('stock-alto');
            else if (stockFinal >= 4) badgeStock.classList.add('stock-medio');
            else badgeStock.classList.add('stock-bajo');
        }

        function registrarOActualizarProducto(event) {
            event.preventDefault();

            const id = parseInt(document.getElementById('idProducto').value);
            const nombre = document.getElementById('nombreProducto').value.trim();
            const categoria = document.getElementById('categoria').value;
            const precio = parseFloat(document.getElementById('precioUnitario').value);
            const cantidadIngresada = parseInt(document.getElementById('stock').value);
            const unidad = document.getElementById('unidad').value;

            const inventario = obtenerInventario();
            const indice = inventario.findIndex(p => p.idProducto === id);

            if (indice !== -1) {
                // ACTUALIZA el producto existente y suma el stock
                inventario[indice].nombre = nombre;
                inventario[indice].categoria = categoria;
                inventario[indice].precioUnitario = precio;
                inventario[indice].stock += cantidadIngresada;
                inventario[indice].unidad = unidad;
                inventario[indice].imagen = imagenActual;
                alert(`¡Producto #${id} actualizado! Nuevo stock total: ${inventario[indice].stock} ${unidad}.`);
            } else {
                // CREA un nuevo producto
                inventario.push({
                    idProducto: id,
                    nombre: nombre,
                    categoria: categoria,
                    precioUnitario: precio,
                    stock: cantidadIngresada,
                    unidad: unidad,
                    imagen: imagenActual
                });
                alert(`¡Producto "${nombre}" agregado al catálogo!`);
            }

            guardarInventario(inventario);
            limpiarFormulario();
        }

        function cargarParaEditar(id) {
            const producto = obtenerInventario().find(p => p.idProducto === id);
            if (!producto) return;

            document.getElementById('idProducto').value = producto.idProducto;
            document.getElementById('nombreProducto').value = producto.nombre;
            document.getElementById('categoria').value = producto.categoria || 'Lubricantes';
            document.getElementById('precioUnitario').value = producto.precioUnitario;
            document.getElementById('stock').value = 0;
            document.getElementById('unidad').value = producto.unidad;
            imagenActual = producto.imagen;
            document.getElementById('prev-img').src = imagenActual;

            verificarIdExistente();
            actualizarVistaPrevia();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function eliminarProducto(id) {
            if (!confirm(`¿Seguro que deseas eliminar el producto ID #${id} del catálogo?`)) return;
            const filtrado = obtenerInventario().filter(p => p.idProducto !== id);
            guardarInventario(filtrado);
            sugerirSiguienteId();
        }

        function renderizarTablaInventario() {
            const inventario = obtenerInventario();
            const tbody = document.getElementById('tabla-inventario');
            document.getElementById('total-prod-badge').textContent = inventario.length;

            tbody.innerHTML = '';
            inventario.forEach(prod => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${prod.idProducto}</strong></td>
                    <td>
                        <div class="celda-prod">
                            <img src="${prod.imagen}" alt="${prod.nombre}">
                            <span>${prod.nombre}</span>
                        </div>
                    </td>
                    <td>$${prod.precioUnitario.toLocaleString('es-CO')}</td>
                    <td><strong>${prod.stock}</strong> ${prod.unidad}</td>
                    <td style="white-space: nowrap;">
                        <button type="button" onclick="cargarParaEditar(${prod.idProducto})" title="Editar / Sumar Stock"
                                style="background:#e1f2f8; color:#235f81; border:none; padding:6px 8px; border-radius:6px; cursor:pointer; margin-right:4px;">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" class="btn-eliminar" onclick="eliminarProducto(${prod.idProducto})" title="Eliminar">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        function sugerirSiguienteId() {
            const inventario = obtenerInventario();
            const maxId = inventario.reduce((max, p) => Math.max(max, p.idProducto), 100);
            document.getElementById('idProducto').value = maxId + 1;
        }

        function limpiarFormulario() {
            document.getElementById('form-producto').reset();
            imagenActual = IMAGEN_DEFECTO;
            document.getElementById('prev-img').src = imagenActual;
            sugerirSiguienteId();
            verificarIdExistente();
            actualizarVistaPrevia();
        }

        // Inicialización al cargar la página
        renderizarTablaInventario();
        sugerirSiguienteId();
        verificarIdExistente();
        actualizarVistaPrevia();



        function obtenerInventario() {
            const guardado = localStorage.getItem(STORAGE_KEY);
            if (!guardado) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(productosIniciales));
                return productosIniciales;
            }
            return JSON.parse(guardado);
        }

        function guardarInventario(lista) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
            renderizarTablaInventario();
        }


        function cargarFoto(event) {
            const archivo = event.target.files[0];
            if (!archivo) return;

            const lector = new FileReader();
            lector.onload = function(e) {
                imagenActual = e.target.result;
                document.getElementById('prev-img').src = imagenActual;
            };
            lector.readAsDataURL(archivo);
        }

        // Detecta si el ID escrito ya existe para rellenar datos y sumar stock
        function verificarIdExistente() {
            const id = parseInt(document.getElementById('idProducto').value);
            const aviso = document.getElementById('aviso-id');
            const labelStock = document.getElementById('label-stock');
            const btnSubmit = document.getElementById('btn-submit-form');

            const inventario = obtenerInventario();
            const existente = inventario.find(p => p.idProducto === id);

            if (existente) {
                aviso.textContent = `✓ ID existente (${existente.nombre} - Stock actual: ${existente.stock}). Se sumará la nueva cantidad.`;
                aviso.style.color = '#235f81';
                labelStock.textContent = `Cantidad a Sumar (Actual: ${existente.stock})`;
                btnSubmit.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Actualizar Producto';

                // Rellena automáticamente si el nombre está vacío
                if (!document.getElementById('nombreProducto').value) {
                    document.getElementById('nombreProducto').value = existente.nombre;
                    document.getElementById('precioUnitario').value = existente.precioUnitario;
                    document.getElementById('unidad').value = existente.unidad;
                    document.getElementById('categoria').value = existente.categoria || 'Lubricantes';
                    imagenActual = existente.imagen;
                    document.getElementById('prev-img').src = imagenActual;
                }
            } else {
                aviso.textContent = id ? '+ Nuevo ID disponible' : '';
                aviso.style.color = '#1e8e3e';
                labelStock.textContent = 'Cantidad Inicial (Stock)';
                btnSubmit.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Guardar Nuevo Producto';
            }
        }

        function actualizarVistaPrevia() {
            const id = parseInt(document.getElementById('idProducto').value);
            const nombre = document.getElementById('nombreProducto').value.trim() || 'Nombre del Producto';
            const precio = parseFloat(document.getElementById('precioUnitario').value) || 0;
            const cantidadIngresada = parseInt(document.getElementById('stock').value) || 0;
            const unidad = document.getElementById('unidad').value;

            const existente = obtenerInventario().find(p => p.idProducto === id);
            const stockFinal = existente ? (existente.stock + cantidadIngresada) : cantidadIngresada;

            document.getElementById('prev-id').textContent = `ID: ${id || '---'}`;
            document.getElementById('prev-nombre').textContent = nombre;
            document.getElementById('prev-precio').textContent = '$' + precio.toLocaleString('es-CO');

            const badgeStock = document.getElementById('prev-stock');
            badgeStock.textContent = `${stockFinal} ${unidad}`;

            badgeStock.className = 'stock-badge ';
            if (stockFinal > 10) badgeStock.classList.add('stock-alto');
            else if (stockFinal >= 4) badgeStock.classList.add('stock-medio');
            else badgeStock.classList.add('stock-bajo');
        }

        function registrarOActualizarProducto(event) {
            event.preventDefault();

            const id = parseInt(document.getElementById('idProducto').value);
            const nombre = document.getElementById('nombreProducto').value.trim();
            const categoria = document.getElementById('categoria').value;
            const precio = parseFloat(document.getElementById('precioUnitario').value);
            const cantidadIngresada = parseInt(document.getElementById('stock').value);
            const unidad = document.getElementById('unidad').value;

            const inventario = obtenerInventario();
            const indice = inventario.findIndex(p => p.idProducto === id);

            if (indice !== -1) {
                // ACTUALIZA el producto existente y suma el stock
                inventario[indice].nombre = nombre;
                inventario[indice].categoria = categoria;
                inventario[indice].precioUnitario = precio;
                inventario[indice].stock += cantidadIngresada;
                inventario[indice].unidad = unidad;
                inventario[indice].imagen = imagenActual;
                alert(`¡Producto #${id} actualizado! Nuevo stock total: ${inventario[indice].stock} ${unidad}.`);
            } else {
                // CREA un nuevo producto
                inventario.push({
                    idProducto: id,
                    nombre: nombre,
                    categoria: categoria,
                    precioUnitario: precio,
                    stock: cantidadIngresada,
                    unidad: unidad,
                    imagen: imagenActual
                });
                alert(`¡Producto "${nombre}" agregado al catálogo!`);
            }

            guardarInventario(inventario);
            limpiarFormulario();
        }

        function cargarParaEditar(id) {
            const producto = obtenerInventario().find(p => p.idProducto === id);
            if (!producto) return;

            document.getElementById('idProducto').value = producto.idProducto;
            document.getElementById('nombreProducto').value = producto.nombre;
            document.getElementById('categoria').value = producto.categoria || 'Lubricantes';
            document.getElementById('precioUnitario').value = producto.precioUnitario;
            document.getElementById('stock').value = 0;
            document.getElementById('unidad').value = producto.unidad;
            imagenActual = producto.imagen;
            document.getElementById('prev-img').src = imagenActual;

            verificarIdExistente();
            actualizarVistaPrevia();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function eliminarProducto(id) {
            if (!confirm(`¿Seguro que deseas eliminar el producto ID #${id} del catálogo?`)) return;
            const filtrado = obtenerInventario().filter(p => p.idProducto !== id);
            guardarInventario(filtrado);
            sugerirSiguienteId();
        }

        function renderizarTablaInventario() {
            const inventario = obtenerInventario();
            const tbody = document.getElementById('tabla-inventario');
            document.getElementById('total-prod-badge').textContent = inventario.length;

            tbody.innerHTML = '';
            inventario.forEach(prod => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${prod.idProducto}</strong></td>
                    <td>
                        <div class="celda-prod">
                            <img src="${prod.imagen}" alt="${prod.nombre}">
                            <span>${prod.nombre}</span>
                        </div>
                    </td>
                    <td>$${prod.precioUnitario.toLocaleString('es-CO')}</td>
                    <td><strong>${prod.stock}</strong> ${prod.unidad}</td>
                    <td style="white-space: nowrap;">
                        <button type="button" onclick="cargarParaEditar(${prod.idProducto})" title="Editar / Sumar Stock"
                                style="background:#e1f2f8; color:#235f81; border:none; padding:6px 8px; border-radius:6px; cursor:pointer; margin-right:4px;">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" class="btn-eliminar" onclick="eliminarProducto(${prod.idProducto})" title="Eliminar">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        function sugerirSiguienteId() {
            const inventario = obtenerInventario();
            const maxId = inventario.reduce((max, p) => Math.max(max, p.idProducto), 100);
            document.getElementById('idProducto').value = maxId + 1;
        }

        function limpiarFormulario() {
            document.getElementById('form-producto').reset();
            imagenActual = IMAGEN_DEFECTO;
            document.getElementById('prev-img').src = imagenActual;
            sugerirSiguienteId();
            verificarIdExistente();
            actualizarVistaPrevia();
        }

        // Inicialización al cargar la página
        renderizarTablaInventario();
        sugerirSiguienteId();
        verificarIdExistente();
        actualizarVistaPrevia();

