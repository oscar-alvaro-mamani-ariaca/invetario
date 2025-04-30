import db from '../config/db.js';

class Venta {
  static async create({ productos, cliente, usuarioId }) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      let total = 0;
      const [ventaResult] = await connection.query(
        'INSERT INTO ventas (total, cliente, usuario_id) VALUES (?, ?, ?)',
        [total, cliente, usuarioId]
      );
      const ventaId = ventaResult.insertId;
      
      for (const prod of productos) {
        const [rows] = await connection.query('SELECT stock FROM productos WHERE id = ?', [prod.id]);
        if (rows[0].stock < prod.cantidad) throw new Error(`Stock insuficiente de ${prod.nombre}`);

        await connection.query(
          'INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
          [ventaId, prod.id, prod.cantidad, prod.precio]
        );
        await connection.query(
          'UPDATE productos SET stock = stock - ? WHERE id = ?',
          [prod.cantidad, prod.id]
        );
        total += prod.precio * prod.cantidad;
      }

      await connection.query('UPDATE ventas SET total = ? WHERE id = ?', [total, ventaId]);

      await connection.commit();
      return ventaId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
module.exports = Venta;