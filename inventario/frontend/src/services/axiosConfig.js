// axiosConfig.js
import axios from 'axios';

const API_URL = 'http://localhost:3001'; // o la URL de tu backend

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export { api, API_URL };