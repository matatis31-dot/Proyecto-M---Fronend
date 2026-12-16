import axios from 'axios';

const API_USUARIOS = 'http://localhost:8080/api/v1/users';

function configAuth() {
  const token = sessionStorage.getItem('token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}

export async function listarUsuarios() {
  const { data } = await axios.get(API_USUARIOS, configAuth());
  return data;
}

export async function crearUsuario(usuario) {
  const { data } = await axios.post(API_USUARIOS, usuario, configAuth());
  return data;
}

export async function cambiarRol(id, role) {
  const { data } = await axios.patch(
    `${API_USUARIOS}/${id}/role`,
    { role },
    configAuth(),
  );
  return data;
}

export async function cambiarEstado(id, isActive) {
  const { data } = await axios.patch(
    `${API_USUARIOS}/${id}/status`,
    { isActive },
    configAuth(),
  );
  return data;
}
