import { useState, useEffect } from 'react';
import { crearProducto, actualizarProducto } from '../services/productoService';
import './ProductoForm.css';


export default function ProductoForm({ productoEdit, onSuccess, onCancel }) {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    categoria_id: 1,
    fecha_vencimiento: ''
  });

  // Cargar categorías y establecer valores iniciales
  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        // Aquí deberías tener una función getCategorias en tu servicio
        const { data } = await getCategorias();
        setCategorias(data);
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      }
    };

    cargarCategorias();

    if (productoEdit) {
      setForm({
        id: productoEdit.id,
        nombre: productoEdit.nombre,
        descripcion: productoEdit.descripcion || '',
        precio: productoEdit.precio,
        stock: productoEdit.stock,
        categoria_id: productoEdit.categoria_id || 1,
        fecha_vencimiento: productoEdit.fecha_vencimiento || ''
      });
    }
  }, [productoEdit]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const productoData = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        precio: Number(form.precio),
        stock: Number(form.stock),
        categoria_id: Number(form.categoria_id),
        fecha_vencimiento: form.fecha_vencimiento || null
      };

      if (form.id) {
        await actualizarProducto(form.id, productoData);
        onSuccess('Producto actualizado correctamente');
      } else {
        await crearProducto(productoData);
        onSuccess('Producto creado correctamente');
      }
      
      // Resetear solo si no estamos editando
      if (!productoEdit) {
        setForm({
          nombre: '',
          descripcion: '',
          precio: 0,
          stock: 0,
          categoria_id: 1,
          fecha_vencimiento: ''
        });
      }
    } catch (error) {
      console.error('Error:', error);
      onSuccess(error.response?.data?.error || 'Error al guardar el producto', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="producto-form">
      <h3>{form.id ? 'Editar' : 'Agregar'} Producto</h3>
      
      <div className="form-group">
        <label>Nombre:</label>
        <input
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          required
        />
      </div>
      
      <div className="form-group">
        <label>Descripción:</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
        />
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Precio (S/):</label>
          <input
            type="number"
            name="precio"
            value={form.precio}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
        </div>
        
        <div className="form-group">
          <label>Stock:</label>
          <input
            type="number"
            name="stock"
            value={form.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>
      </div>
      
      <div className="form-row">
      <div className="form-group">
        <label>Categoría:</label>
        <select
          name="categoria"
          value={form.categoria}
          onChange={handleChange}
          required
        >
          <option value="medicamento">Medicamento</option>
          <option value="cosmetico">Cosmético</option>
          <option value="suplemento">Suplemento</option>
          <option value="otro">Otro</option>
        </select>
      </div>
        
        <div className="form-group">
          <label>Fecha Vencimiento:</label>
          <input
            type="date"
            name="fecha_vencimiento"
            value={form.fecha_vencimiento}
            onChange={handleChange}
          />
        </div>
      </div>
      
      <div className="form-buttons">
        <button type="submit">Guardar</button>
        {productoEdit && (
          <button type="button" onClick={onCancel} className="btn-cancelar">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}