import express from 'express';
import { verifyToken } from '../middlewares/auth.js';
import pool from '../config/db.js';

const router = express.Router();

/**
 * @api {post} /api/ventas Crear una nueva venta
 * @apiName CrearVenta
 * @apiGroup Ventas
 * 
 * @apiHeader {String} Authorization Token de autenticación
 * 
 * @apiBody {Number} cliente_id ID del cliente
 * @apiBody {Number} usuario_id ID del usuario que realiza la venta
 * @apiBody {Number} total Total de la venta
 * @apiBody {Object[]} productos Lista de productos
 * @apiBody {Number} productos.producto_id ID del producto
 * @apiBody {Number} productos.cantidad Cantidad vendida
 * @apiBody {Number} productos.precio_unitario Precio unitario al momento de la venta
 * 
 * @apiSuccess {Boolean} success Indica si la operación fue exitosa
 * @apiSuccess {Object} data Datos de la venta creada
 * @apiSuccess {Number} data.ventaId ID de la venta creada
 */
router.post('/', verifyToken, async (req, res) => {
  const { productos, cliente_id, usuario_id, total } = req.body;

  // Validaciones exhaustivas
  if (!productos || !Array.isArray(productos) || productos.length === 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Debe proporcionar al menos un producto en la venta' 
    });
  }

  if (!cliente_id || isNaN(cliente_id)) {
    return res.status(400).json({ 
      success: false, 
      error: 'cliente_id es requerido y debe ser un número válido' 
    });
  }

  if (!usuario_id || isNaN(usuario_id)) {
    return res.status(400).json({ 
      success: false, 
      error: 'usuario_id es requerido y debe ser un número válido' 
    });
  }

  if (!total || isNaN(total) || total <= 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'total es requerido y debe ser un número positivo' 
    });
  }

  // Validación de estructura de productos
  for (const [index, producto] of productos.entries()) {
    if (!producto.producto_id || isNaN(producto.producto_id)) {
      return res.status(400).json({ 
        success: false, 
        error: `productos[${index}].producto_id es requerido y debe ser un número válido` 
      });
    }
    if (!producto.cantidad || isNaN(producto.cantidad) || producto.cantidad <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: `productos[${index}].cantidad es requerida y debe ser un número positivo` 
      });
    }
    if (!producto.precio_unitario || isNaN(producto.precio_unitario) || producto.precio_unitario <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: `productos[${index}].precio_unitario es requerido y debe ser un número positivo` 
      });
    }
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Insertar venta principal con verificación de cliente/usuario
    const [clienteExistente] = await connection.query(
      'SELECT id FROM clientes WHERE id = ?',
      [cliente_id]
    );
    
    if (clienteExistente.length === 0) {
      throw { code: 'CLIENTE_NO_ENCONTRADO', id: cliente_id };
    }

    const [usuarioExistente] = await connection.query(
      'SELECT id FROM usuarios WHERE id = ?',
      [usuario_id]
    );
    
    if (usuarioExistente.length === 0) {
      throw { code: 'USUARIO_NO_ENCONTRADO', id: usuario_id };
    }

    const [ventaResult] = await connection.query(
      'INSERT INTO ventas (cliente_id, usuario_id, total) VALUES (?, ?, ?)',
      [cliente_id, usuario_id, total]
    );
    const ventaId = ventaResult.insertId;

    // 2. Procesar cada producto con validación de existencia y stock
    for (const producto of productos) {
      const [productoDB] = await connection.query(
        'SELECT id, nombre, stock FROM productos WHERE id = ? FOR UPDATE',
        [producto.producto_id]
      );

      if (productoDB.length === 0) {
        throw { 
          code: 'PRODUCTO_NO_ENCONTRADO', 
          id: producto.producto_id,
          position: productos.indexOf(producto) + 1
        };
      }

      if (productoDB[0].stock < producto.cantidad) {
        throw { 
          code: 'STOCK_INSUFICIENTE', 
          id: producto.producto_id,
          nombre: productoDB[0].nombre,
          stock: productoDB[0].stock,
          solicitado: producto.cantidad
        };
      }

      // Insertar detalle de venta
      await connection.query(
        'INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [ventaId, producto.producto_id, producto.cantidad, producto.precio_unitario]
      );

      // Actualizar stock
      await connection.query(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [producto.cantidad, producto.producto_id]
      );
    }

    // Verificar consistencia del total
    const [totalCalculado] = await connection.query(
      'SELECT SUM(cantidad * precio_unitario) as total FROM detalle_ventas WHERE venta_id = ?',
      [ventaId]
    );

    if (Math.abs(totalCalculado[0].total - total) > 0.01) {
      throw { 
        code: 'TOTAL_INCONSISTENTE',
        totalRegistrado: total,
        totalCalculado: totalCalculado[0].total
      };
    }

    await connection.commit();
    
    res.status(201).json({ 
      success: true, 
      data: { 
        ventaId,
        message: 'Venta registrada exitosamente'
      } 
    });

  } catch (error) {
    await connection.rollback();
    
    console.error('Error en registro de venta:', {
      error,
      body: req.body,
      timestamp: new Date().toISOString()
    });

    // Manejo específico de errores conocidos
    switch (error.code) {
      case 'CLIENTE_NO_ENCONTRADO':
        return res.status(404).json({
          success: false,
          error: `Cliente con ID ${error.id} no encontrado`
        });
        
      case 'USUARIO_NO_ENCONTRADO':
        return res.status(404).json({
          success: false,
          error: `Usuario con ID ${error.id} no encontrado`
        });
        
      case 'PRODUCTO_NO_ENCONTRADO':
        return res.status(404).json({
          success: false,
          error: `Producto en posición ${error.position} (ID: ${error.id}) no encontrado`
        });
        
      case 'STOCK_INSUFICIENTE':
        return res.status(409).json({
          success: false,
          error: `Stock insuficiente para ${error.nombre} (ID: ${error.id}). Stock actual: ${error.stock}, solicitado: ${error.solicitado}`
        });
        
      case 'TOTAL_INCONSISTENTE':
        return res.status(400).json({
          success: false,
          error: `Inconsistencia en el total. Registrado: ${error.totalRegistrado}, Calculado: ${error.totalCalculado}`
        });
        
      default:
        return res.status(500).json({ 
          success: false, 
          error: 'Error interno al procesar la venta',
          details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
  } finally {
    connection.release();
  }
});

export default router;