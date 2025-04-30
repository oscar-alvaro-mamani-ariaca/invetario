// controllers/authController.js - Versión sin encriptación
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 1. Validación de entrada
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email y contraseña son requeridos' 
      });
    }

    // 2. Obtener usuario
    const [users] = await pool.query(
      'SELECT id, nombre, email, password, rol FROM usuarios WHERE email = ?', 
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        error: 'Credenciales inválidas' 
      });
    }

    const user = users[0];
    
    // 3. Comparación directa de contraseñas (sin bcrypt)
    console.log('Contraseña almacenada:', user.password);
    console.log('Contraseña recibida:', password);
    
    if (password !== user.password) {
      return res.status(401).json({ 
        success: false, 
        error: 'Contraseña incorrecta' 
      });
    }

    // 4. Generar token JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // 5. Respuesta exitosa
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error en el servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};