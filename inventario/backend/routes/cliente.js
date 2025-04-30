import express from 'express';
import pool from '../config/db.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

// Crear un nuevo cliente (con DNI opcional)
router.post('/', verifyToken, async (req, res) => {
  const { nombre, dni, telefono, direccion } = req.body;

  // Validación modificada: solo nombre es obligatorio
  if (!nombre) {
    return res.status(400).json({
      success: false,
      error: 'El nombre es un campo requerido'
    });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO clientes (nombre, dni, telefono, direccion) VALUES (?, ?, ?, ?)',
      [nombre, dni || null, telefono || null, direccion || null]
    );
    
    res.status(201).json({ 
      success: true, 
      data: { 
        id: result.insertId,
        nombre,
        dni,
        telefono,
        direccion 
      } 
    });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    
    // Manejo específico para duplicados (si el DNI es único)
    if (error.code === 'ER_DUP_ENTRY' && error.message.includes('dni')) {
      return res.status(409).json({
        success: false,
        error: 'El cliente con este DNI ya existe'
      });
    }

    res.status(500).json({ 
      success: false, 
      error: 'Error al crear cliente',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;