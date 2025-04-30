import pool from '../config/db.js';

export const getEstadisticas = async (req, res) => {
  try {
    // Obtener estadísticas en paralelo para mejor performance
    const [
      totalProductos,
      stockBajo,
      ventasHoy,
      totalHoy,
      productosProximosVencer
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as total FROM productos'),
      pool.query('SELECT COUNT(*) as total FROM productos WHERE stock < 10'),
      pool.query('SELECT COUNT(*) as total FROM ventas WHERE DATE(fecha) = CURDATE()'),
      pool.query('SELECT COALESCE(SUM(total), 0) as total FROM ventas WHERE DATE(fecha) = CURDATE()'),
      pool.query(`
        SELECT COUNT(*) as total 
        FROM productos 
        WHERE fecha_vencimiento IS NOT NULL 
        AND fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
      `)
    ]);

    res.json({
      success: true,
      data: {
        totalProductos: totalProductos[0][0].total,
        stockBajo: stockBajo[0][0].total,
        ventasHoy: ventasHoy[0][0].total,
        totalHoy: totalHoy[0][0].total,
        productosProximosVencer: productosProximosVencer[0][0].total
      }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener estadísticas',
      details: error.message 
    });
  }
};