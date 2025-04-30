import express from 'express';
import { getEstadisticas } from '../controllers/dashboard.js';
import { verifyToken as auth } from '../middlewares/auth.js'; // Usando alias consistente

const router = express.Router();

// Ruta protegida que requiere autenticación
router.get('/', auth, getEstadisticas);

export default router;