import axios from 'axios';

const API_URL = 'http://localhost:3001/api/dashboard';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    console.error('No se encontró token en localStorage');
    // Puedes redirigir al login aquí si lo prefieres
    // window.location.href = '/login';
  }
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};

export const getEstadisticas = async () => {
  try {
    const response = await axios.get(API_URL, getAuthHeader());
    return response.data;
  } catch (error) {
    console.error('Error en la solicitud:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response?.status === 401) {
      // Token inválido o expirado - redirigir a login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    throw error;
  }
};