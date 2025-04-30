import { useState, useEffect } from 'react';
import { getProductos, eliminarProducto } from '../services/productoService';
import ProductoForm from './ProductoForm';
import './ProductosList.css';

export default function ProductosList({ esAdmin, onError }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [productoEditando, setProductoEditando] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const { data } = await getProductos();
      setProductos(data);
    } catch (error) {
      onError('Error al cargar productos');
    } finally {
      setCargando(false);
    }
  };

  const handleEditar = (producto) => {
    setProductoEditando({
      ...producto,
      categoria_id: producto.categoria_id || 1 // Valor por defecto si es null
    });
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    try {
      await eliminarProducto(id);
      cargarProductos();
    } catch (error) {
      onError('Error al eliminar producto');
    }
  };

  const handleGuardarExitoso = () => {
    setProductoEditando(null);
    cargarProductos();
  };

  if (cargando) return <div>Cargando productos...</div>;

  return (
    <div className="productos-list">
      <h3>Inventario de Productos</h3>
      
      {productoEditando && (
        <div className="edicion-form-container">
          <h4>Editando Producto</h4>
          <ProductoForm 
            productoEdit={productoEditando}
            onSuccess={handleGuardarExitoso}
            onCancel={() => setProductoEditando(null)}
          />
        </div>
      )}

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Categoría</th>
            <th>Vencimiento</th>
            {esAdmin && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {productos.map((prod) => (
            <tr key={prod.id}>
              <td>{prod.nombre}</td>
              <td>{prod.descripcion}</td>
              <td>S/ {Number(prod.precio).toFixed(2)}</td>
              <td className={prod.stock < 10 ? 'stock-bajo' : ''}>
                {prod.stock}
              </td>
              <td>
                {prod.categoria_nombre || 'Sin categoría'}
              </td>
              <td>{prod.fecha_vencimiento || 'N/A'}</td>
              {esAdmin && (
                <td className="acciones">
                  <button 
                    className="btn-editar"
                    onClick={() => handleEditar(prod)}
                  >
                    Editar
                  </button>
                  <button 
                    className="btn-eliminar"
                    onClick={() => handleEliminar(prod.id)}
                  >
                    Eliminar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}