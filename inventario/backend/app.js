import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import path from 'path';
import pool from './config/db.js'; // Importar pool para la prueba de conexión

// Importar rutas
import authRoutes from './routes/auth.js';
import productoRoutes from './routes/producto.js';
import ventaRoutes from './routes/venta.js';
import dashboardRoutes from './routes/dashboard.js';
import clienteRoutes from './routes/cliente.js';

// Configuración de ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear aplicación Express
const app = express();

// Configuración de middlewares
// En app.js
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(helmet()); // Seguridad HTTP
app.use(morgan('dev')); // Logging de solicitudes
app.use(cookieParser()); // Manejo de cookies
app.use(express.json()); // Parseo de JSON en el body (colocado antes de las rutas)
app.use(express.urlencoded({ extended: true })); // Parseo de formularios

// Servir archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API de Inventario Farmacéutico - Versión 1.0',
    documentation: `${req.protocol}://${req.get('host')}/api-docs`
  });
});

// Ruta para probar conexión a la base de datos
app.get('/test-db', async (req, res) => {
  try {
    const [result] = await pool.query('SELECT NOW() as time');
    res.json({
      success: true,
      message: 'Conexión a la base de datos exitosa',
      time: result[0].time,
      dbHost: process.env.DB_HOST // Opcional: para debug
    });
  } catch (error) {
    console.error('Error DB:', error);
    res.status(500).json({
      success: false,
      error: 'Error al conectar con la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Configuración de rutas API
app.use('/api/auth', authRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/ventas', ventaRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/clientes', clienteRoutes);

// Manejo de errores 404
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Manejo de errores globales
app.use((err, req, res, next) => {
  console.error('Error global:', err.stack);
  
  // Manejo específico para errores JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ 
      success: false, 
      error: 'Token inválido',
      code: 'INVALID_TOKEN'
    });
  }
  
  // Manejo específico para errores de validación
  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      success: false, 
      error: err.message,
      code: 'VALIDATION_ERROR'
    });
  }

  // Error genérico del servidor
  res.status(500).json({ 
    success: false, 
    error: 'Error interno del servidor',
    code: 'SERVER_ERROR',
    details: process.env.NODE_ENV === 'development' ? {
      message: err.message,
      stack: err.stack
    } : undefined
  });
});

// Configuración del puerto
const PORT = process.env.PORT || 3001;

// Iniciar servidor
const server = app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`🔹 Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔹 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log(`🔹 Documentación API: http://localhost:${PORT}/api-docs`);
  console.log(`🔹 Database: ${process.env.DB_HOST}/${process.env.DB_NAME}`);
});

// Manejo de cierre elegante
const shutdown = () => {
  console.log('\nRecibida señal de apagado...');
  server.close(async () => {
    console.log('Servidor HTTP cerrado');
    try {
      await pool.end();
      console.log('Conexiones a DB cerradas');
      process.exit(0);
    } catch (err) {
      console.error('Error al cerrar conexiones:', err);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Manejo de promesas no capturadas
process.on('unhandledRejection', (err) => {
  console.error('Error no manejado:', err);
  server.close(() => process.exit(1));
});

export default app;