import pool from './config/db.js';

async function testConnection() {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution, NOW() AS db_time');
    console.log('✅ Conexión a la base de datos exitosa');
    console.log('Resultado:', {
      solution: rows[0].solution,
      dbTime: rows[0].db_time
    });
    process.exit(0);
  } catch (error) {
    console.error('❌ Error de conexión a la base de datos:');
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();