import React, { useState, useEffect } from 'react';
import { api } from '../services/ventaService';
import { getProductos } from '../services/productoService';
import { crearVenta } from '../services/ventaService';
import './Ventas.css';

export default function Ventas({ mostrarNotificacion }) {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cliente, setCliente] = useState({
    nombre: '',
    dni: '',
    telefono: '',
    direccion: ''
  });
  const [cargando, setCargando] = useState(true);

  // Cargar productos disponibles
  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const { data } = await getProductos();
        setProductos(data.filter(p => p.stock > 0));
        setCargando(false);
      } catch (error) {
        mostrarNotificacion('Error al cargar productos', 'error');
        setCargando(false);
      }
    };
    cargarProductos();
  }, [mostrarNotificacion]);

  // Agregar producto al carrito
  const agregarAlCarrito = (producto) => {
    const existente = carrito.find(item => item.id === producto.id);

    if (existente) {
      if (existente.cantidad + 1 > producto.stock) {
        mostrarNotificacion(`No hay suficiente stock de ${producto.nombre}`, 'error');
        return;
      }
      setCarrito(carrito.map(item =>
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { 
        ...producto, 
        cantidad: 1,
        precio: producto.precio
      }]);
    }
  };

  // Quitar producto del carrito
  const quitarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  // Actualizar cantidad de un producto en el carrito
  const actualizarCantidad = (id, cantidad) => {
    if (cantidad < 1) return;

    const producto = productos.find(p => p.id === id);
    if (!producto || cantidad > producto.stock) {
      mostrarNotificacion(`No hay suficiente stock`, 'error');
      return;
    }

    setCarrito(carrito.map(item =>
      item.id === id ? { ...item, cantidad } : item
    ));
  };

  // Calcular total del carrito
  const calcularTotal = () => {
    return carrito.reduce((total, item) => {
      return total + (item.precio * item.cantidad);
    }, 0).toFixed(2);
  };

  // Finalizar la venta
  const finalizarVenta = async () => {
    if (carrito.length === 0) {
      mostrarNotificacion('El carrito está vacío', 'error');
      return;
    }

    if (!cliente.nombre?.trim()) {
      mostrarNotificacion('Ingrese el nombre del cliente', 'error');
      return;
    }

    try {
      const usuario = JSON.parse(localStorage.getItem('user'));
      if (!usuario?.id) {
        throw new Error('Usuario no autenticado');
      }

      // 1. Crear cliente
      const { data: clienteResp } = await api.post('/clientes', {
        nombre: cliente.nombre.trim(),
        dni: cliente.dni?.trim() || null,
        telefono: cliente.telefono?.trim() || null,
        direccion: cliente.direccion?.trim() || null
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      // 2. Preparar datos de la venta
      const ventaData = {
        productos: carrito.map(item => ({
          producto_id: item.id,
          cantidad: Number(item.cantidad),
          precio_unitario: Number(item.precio)
        })),
        cliente_id: clienteResp.data.id,
        usuario_id: usuario.id,
        total: parseFloat(calcularTotal())
      };

      // 3. Registrar venta
      const { data: ventaResp } = await crearVenta(ventaData);
      
      // 4. Actualizar stocks localmente
      const productosActualizados = productos.map(p => {
        const itemCarrito = carrito.find(item => item.id === p.id);
        if (itemCarrito) {
          return { ...p, stock: p.stock - itemCarrito.cantidad };
        }
        return p;
      });

      // 5. Actualizar estado y mostrar confirmación
      mostrarNotificacion(`Venta #${ventaResp.data.ventaId} registrada`, 'success');
      setProductos(productosActualizados.filter(p => p.stock > 0));
      setCarrito([]);
      setCliente({
        nombre: '',
        dni: '',
        telefono: '',
        direccion: ''
      });

    } catch (error) {
      console.error('Error en venta:', {
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      });

      let mensaje = 'Error al procesar venta';
      if (error.response?.data?.error) mensaje = error.response.data.error;
      else if (error.message) mensaje = error.message;

      mostrarNotificacion(mensaje, 'error');
    }
  };

  // Filtrar productos según búsqueda
  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) return <div className="ventas-cargando">Cargando productos...</div>;

  return (
    <div className="ventas-container">
      <h2>Registro de Ventas</h2>

      <div className="ventas-content">
        {/* Sección de Productos Disponibles */}
        <div className="productos-disponibles">
          <h3>Productos Disponibles</h3>
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="busqueda-input"
          />

          <div className="productos-grid">
            {productosFiltrados.length > 0 ? (
              productosFiltrados.map((prod) => (
                <div key={prod.id} className="producto-card">
                  <h4>{prod.nombre}</h4>
                  <p className="precio">S/ {Number(prod.precio).toFixed(2)}</p>
                  <p className={prod.stock < 5 ? 'stock-bajo' : ''}>
                    Stock: {prod.stock}
                  </p>
                  <button 
                    onClick={() => agregarAlCarrito(prod)} 
                    disabled={prod.stock === 0}
                  >
                    {prod.stock === 0 ? 'Sin stock' : 'Agregar'}
                  </button>
                </div>
              ))
            ) : (
              <p>No se encontraron productos.</p>
            )}
          </div>
        </div>

        {/* Sección del Carrito */}
        <div className="carrito">
          <h3>Carrito de Venta</h3>

          {/* Formulario de Cliente */}
          <div className="cliente-form">
            <div className="form-group">
              <label>Nombre*:</label>
              <input
                type="text"
                name="nombre"
                value={cliente.nombre}
                onChange={(e) => setCliente({...cliente, nombre: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>DNI:</label>
              <input
                type="text"
                name="dni"
                value={cliente.dni}
                onChange={(e) => setCliente({...cliente, dni: e.target.value})}
                placeholder="Opcional"
              />
            </div>
            <div className="form-group">
              <label>Teléfono:</label>
              <input
                type="text"
                name="telefono"
                value={cliente.telefono}
                onChange={(e) => setCliente({...cliente, telefono: e.target.value})}
                placeholder="Opcional"
              />
            </div>
            <div className="form-group">
              <label>Dirección:</label>
              <input
                type="text"
                name="direccion"
                value={cliente.direccion}
                onChange={(e) => setCliente({...cliente, direccion: e.target.value})}
                placeholder="Opcional"
              />
            </div>
          </div>

          {/* Lista de Productos en Carrito */}
          {carrito.length === 0 ? (
            <p className="carrito-vacio">No hay productos en el carrito</p>
          ) : (
            <>
              <div className="carrito-items">
                {carrito.map((item) => (
                  <div key={item.id} className="carrito-item">
                    <div className="item-info">
                      <h4>{item.nombre}</h4>
                      <p>S/ {Number(item.precio).toFixed(2)} c/u</p>
                    </div>

                    <div className="item-cantidad">
                      <button
                        onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                        disabled={item.cantidad <= 1}
                      >
                        -
                      </button>
                      <span>{item.cantidad}</span>
                      <button
                        onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                        disabled={item.cantidad >= productos.find(p => p.id === item.id)?.stock}
                      >
                        +
                      </button>
                    </div>

                    <p className="item-total">S/ {(item.precio * item.cantidad).toFixed(2)}</p>
                    <button 
                      className="btn-eliminar" 
                      onClick={() => quitarDelCarrito(item.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="carrito-total">
                <h4>Total: S/ {calcularTotal()}</h4>
                <button 
                  className="btn-finalizar" 
                  onClick={finalizarVenta}
                >
                  Finalizar Venta
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}