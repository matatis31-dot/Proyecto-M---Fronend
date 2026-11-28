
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

