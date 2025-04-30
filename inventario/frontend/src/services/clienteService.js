import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Servicio para manejar operaciones con clientes
 */
export const clienteService = {
  /**
   * Crea un nuevo cliente
   * @param {Object} clienteData - Datos del cliente
   * @param {string} clienteData.nombre - Nombre del cliente (requerido)
   * @param {string} [clienteData.dni] - DNI del cliente (opcional)
   * @param {string} [clienteData.telefono] - Teléfono del cliente (opcional)
   * @param {string} [clienteData.direccion] - Dirección del cliente (opcional)
   * @returns {Promise<Object>} - Respuesta del servidor
   */
  async crearCliente(clienteData) {
    try {
      const response = await axios.post(`${API_URL}/clientes`, clienteData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error al crear cliente:', error);
      throw error;
    }
  },

  /**
   * Busca clientes por nombre o DNI
   * @param {string} query - Término de búsqueda
   * @returns {Promise<Array>} - Lista de clientes encontrados
   */
  async buscarClientes(query) {
    try {
      const response = await axios.get(`${API_URL}/clientes/buscar?q=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error al buscar clientes:', error);
      throw error;
    }
  },

  /**
   * Obtiene un cliente por ID
   * @param {number} id - ID del cliente
   * @returns {Promise<Object>} - Datos del cliente
   */
  async obtenerCliente(id) {
    try {
      const response = await axios.get(`${API_URL}/clientes/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener cliente:', error);
      throw error;
    }
  }
};

export default clienteService;