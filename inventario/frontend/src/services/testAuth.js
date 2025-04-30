import bcrypt from 'bcryptjs';

const testAuth = async () => {
  try {
    const password = 'Admin123';
    const storedHash = '$2a$10$X5wDF5x.YnVfI9UZ7X/0.ev.5W7mZjQ7Jk9Vq3Jd1JdLk5X1zJ5XK';
    
    // 1. Verificar hash
    console.log('=== INICIO PRUEBAS ===');
    console.log('Contraseña a verificar:', password);
    console.log('Hash almacenado:', storedHash);
    
    // 2. Comparación
    const isMatch = await bcrypt.compare(password, storedHash);
    console.log('Resultado comparación:', isMatch);
    
    // 3. Generar nuevo hash
    const newHash = await bcrypt.hash(password, 10);
    console.log('Nuevo hash generado:', newHash);
    console.log('=== PRUEBAS COMPLETADAS ===');
    
    return isMatch;
  } catch (error) {
    console.error('Error en pruebas:', error);
  }
};

testAuth();