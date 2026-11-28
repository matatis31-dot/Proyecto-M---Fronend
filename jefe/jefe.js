
        // Muestra u oculta el campo Especialidad según el rol elegido
        function verificarRol() {
            const rol = document.getElementById('rol').value;
            const grupoEspecialidad = document.getElementById('grupo-especialidad');
            grupoEspecialidad.style.display = (rol === 'Trabajador') ? 'block' : 'none';
        }

        // Agrega el nuevo registro a la tabla
        function agregarUsuario(event) {
            event.preventDefault();

            const rol = document.getElementById('rol').value;
            const nombre = document.getElementById('nombre').value;
            const documento = document.getElementById('documento').value;
            const telefono = document.getElementById('telefono').value;
            const especialidad = document.getElementById('especialidad').value;
            const correo = document.getElementById('correo').value;

            const detalle = (rol === 'Trabajador') ? especialidad : `Tel: ${telefono}`;
            const claseTag = (rol === 'Trabajador') ? 'tag-trabajador' : 'tag-cliente';

            const tbody = document.getElementById('tabla-cuerpo');
            const fila = document.createElement('tr');
            fila.setAttribute('data-rol', rol);

            fila.innerHTML = `
                <td><strong>${nombre}</strong><br><small>CC: ${documento}</small></td>
                <td><span class="tag ${claseTag}">${rol}</span></td>
                <td>${detalle}</td>
                <td>${correo}</td>
                <td><button class="btn-eliminar" onclick="eliminarFila(this)" title="Eliminar"><i class="fa-solid fa-trash"></i></button></td>
            `;

            tbody.prepend(fila);
            document.getElementById('form-crear-usuario').reset();
            verificarRol();
            actualizarContadores();
            filtrarTabla();
        }

        // Elimina una fila de la tabla
        function eliminarFila(boton) {
            if (confirm('¿Deseas eliminar este usuario del listado?')) {
                boton.closest('tr').remove();
                actualizarContadores();
            }
        }

        // Actualiza los números superiores
        function actualizarContadores() {
            const filas = document.querySelectorAll('#tabla-cuerpo tr');
            let trabajadores = 0;
            let clientes = 0;

            filas.forEach(fila => {
                if (fila.getAttribute('data-rol') === 'Trabajador') trabajadores++;
                if (fila.getAttribute('data-rol') === 'Cliente') clientes++;
            });

            document.getElementById('total-usuarios').textContent = filas.length;
            document.getElementById('total-trabajadores').textContent = trabajadores;
            document.getElementById('total-clientes').textContent = clientes;
        }

        // Filtra la tabla por Trabajadores o Clientes
        function filtrarTabla() {
            const filtro = document.getElementById('filtro-rol').value;
            const filas = document.querySelectorAll('#tabla-cuerpo tr');

            filas.forEach(fila => {
                const rolFila = fila.getAttribute('data-rol');
                fila.style.display = (filtro === 'Todos' || rolFila === filtro) ? '' : 'none';
            });
        }
