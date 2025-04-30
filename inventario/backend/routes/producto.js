import express from 'express';
import { 
  getAllProductos, 
  createProducto, 
  updateProducto, 
  deleteProducto 
} from '../controllers/producto.js';
import { verifyToken as auth, verifyAdmin as admin } from '../middlewares/auth.js';

const router = express.Router();

// Rutas para productos
router.get('/', auth, getAllProductos);          // Solo requiere autenticación
router.post('/', auth, admin, createProducto);   // Requiere ser admin
router.put('/:id', auth, admin, updateProducto); // Requiere ser admin
router.delete('/:id', auth, admin, deleteProducto); // Requiere ser admin

export default router;