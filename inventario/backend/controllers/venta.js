import pool from '../config/db.js';

export const createVenta = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    // Validar campos requeridos
    if (!req.body.usuario_id) {
      return res.status(400).json({ 
        success: false, 
        error: "El campo usuario_id es requerido" 
      });
    }

    if (!req.body.cliente_id) {
      return res.status(400).json({ 
        success: false, 
        error: "El campo cliente_id es requerido" 
      });
    }

    const { productos, cliente_id, usuario_id, total } = req.body;
    
    // Validar productos
    if (!productos || !Array.isArray(productos)) {
      return res.status(400).json({ 
        success: false, 
        error: "Debe proporcionar al menos un producto" 
      });
    }

    // Insertar venta principal
    const [ventaResult] = await connection.query(
      'INSERT INTO ventas (cliente_id, usuario_id, total) VALUES (?, ?, ?)',
      [cliente_id, usuario_id, total]
    );
    const ventaId = ventaResult.insertId;

    // Procesar cada producto
    for (const producto of productos) {
      // Validar stock
      const [stockRows] = await connection.query(
        'SELECT stock FROM productos WHERE id = ? FOR UPDATE',
        [producto.id]
      );
      
      if (stockRows.length === 0) {
        throw new Error(`Producto con ID ${producto.id} no encontrado`);
      }

      if (stockRows[0].stock < producto.cantidad) {
        throw new Error(`Stock insuficiente para el producto ID ${producto.id}`);
      }

      // Insertar detalle de venta
      await connection.query(
        'INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [ventaId, producto.id, producto.cantidad, producto.precio]
      );

      // Actualizar stock
      await connection.query(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [producto.cantidad, producto.id]
      );
    }

    await connection.commit();
    res.status(201).json({ 
      success: true, 
      data: { ventaId } 
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error en createVenta:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Error al registrar venta',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  } finally {
    connection.release();
  }
};

export const getVentas = async (req, res) => {
  try {
    const [ventas] = await pool.query(`
      SELECT 
        v.*, 
        c.nombre as cliente_nombre, 
        u.nombre as vendedor_nombre,
        DATE_FORMAT(v.fecha, '%Y-%m-%d %H:%i:%s') as fecha_formateada
      FROM ventas v
      LEFT JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN usuarios u ON v.usuario_id = u.id
      ORDER BY v.fecha DESC
    `);
    res.json({ success: true, data: ventas });
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener ventas',
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
};

export const getVentaDetalles = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener información principal de la venta
    const [venta] = await pool.query(`
      SELECT 
        v.*, 
        c.nombre as cliente_nombre, 
        u.nombre as vendedor_nombre,
        DATE_FORMAT(v.fecha, '%Y-%m-%d %H:%i:%s') as fecha_formateada
      FROM ventas v
      LEFT JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN usuarios u ON v.usuario_id = u.id
      WHERE v.id = ?
    `, [id]);
    
    if (!venta.length) {
      return res.status(404).json({ success: false, error: 'Venta no encontrada' });
    }
    
    // Obtener detalles de los productos vendidos
    const [detalles] = await pool.query(`
      SELECT 
        dv.*, 
        p.nombre as producto_nombre,
        (dv.cantidad * dv.precio_unitario) as subtotal
      FROM detalle_ventas dv
      JOIN productos p ON dv.producto_id = p.id
      WHERE dv.venta_id = ?
    `, [id]);
    
    // Calcular total para verificación
    const totalCalculado = detalles.reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0);
    
    res.json({ 
      success: true, 
      data: { 
        ...venta[0], 
        detalles,
        total_coincide: venta[0].total === totalCalculado 
      } 
    });
  } catch (error) {
    console.error('Error al obtener detalles de venta:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener detalles de venta',
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
};