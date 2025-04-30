import pool from '../config/db.js';

export const getAllProductos = async (req, res) => {
  try {
    const [productos] = await pool.query(`
      SELECT p.*, c.nombre as categoria_nombre 
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      ORDER BY p.nombre
    `);
    res.json({ success: true, data: productos });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ success: false, error: 'Error al obtener productos' });
  }
};

export const createProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria_id, fecha_vencimiento } = req.body;
    
    const [result] = await pool.query(
      'INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id, fecha_vencimiento) VALUES (?, ?, ?, ?, ?, ?)',
      [nombre, descripcion, precio, stock, categoria_id, fecha_vencimiento]
    );
    
    res.status(201).json({ 
      success: true, 
      data: { id: result.insertId, ...req.body } 
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ success: false, error: 'Error al crear producto' });
  }
};

export const updateProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock, categoria_id, fecha_vencimiento } = req.body;
    
    await pool.query(
      'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria_id = ?, fecha_vencimiento = ? WHERE id = ?',
      [nombre, descripcion, precio, stock, categoria_id, fecha_vencimiento, id]
    );
    
    res.json({ success: true, message: 'Producto actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar producto' });
  }
};

export const deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    res.json({ success: true, message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ success: false, error: 'Error al eliminar producto' });
  }
};
