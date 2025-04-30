// src/services/authService.js
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';

export const login = async (credentials) => {
  try {
    // Debug: Verifica las credenciales que se enviarán
    console.log('Credenciales a enviar:', {
      email: credentials.email,
      password: "Debug1234" // <-- Comillas directas aquí
    });

    const response = await axios.post(`${API_URL}/login`, {
      email: credentials.email,
      password: "Debug1234" // <-- Fuerza la contraseña aquí para测试
    });
    
    return response.data;
  } catch (error) {
    console.error('Error en login:', {
      request: error.config,
      response: error.response?.data
    });
    throw error;
  }
};