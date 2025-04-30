// En tu backend (controllers/cliente.js)
export const createCliente = async (req, res) => {
    try {
      const { nombre } = req.body;
      
      const [result] = await pool.query(
        'INSERT INTO clientes (nombre) VALUES (?)',
        [nombre]
      );
      
      res.status(201).json({
        id: result.insertId,
        nombre
      });
    } catch (error) {
      console.error('Error al crear cliente:', error);
      res.status(500).json({ error: 'Error al crear cliente' });
    }
  };