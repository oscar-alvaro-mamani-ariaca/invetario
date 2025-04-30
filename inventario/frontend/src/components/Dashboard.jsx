import { useEffect, useState } from 'react';
import { getEstadisticas } from '../services/dashboardService';
import './Dashboard.css';

export default function Dashboard({ user }) {
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getEstadisticas();
        setEstadisticas(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="dashboard-cargando">Cargando estadísticas...</div>;
  if (error) return <div className="dashboard-error">Error: {error}</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Bienvenido, {user.nombre}</h2>
        <p>Rol: <span>{user.rol === 'admin' ? 'Administrador' : 'Vendedor'}</span></p>
      </div>

      <h3>Resumen de Inventario</h3>
      <div className="estadisticas-grid">
        <div className="card">
          <h4>Productos en stock</h4>
          <p>{estadisticas?.data?.totalProductos || 0}</p>
        </div>

        <div className="card">
          <h4>Stock bajo</h4>
          <p>{estadisticas?.data?.stockBajo || 0}</p>
        </div>

        <div className="card">
          <h4>Sin stock</h4>
          <p>{estadisticas?.data?.sinStock || 0}</p>
        </div>

        <div className="card">
          <h4>Productos críticos</h4>
          <p>{estadisticas?.data?.productosCriticos || 0}</p>
        </div>

        <div className="card">
          <h4>Más vendidos hoy</h4>
          <p>{estadisticas?.data?.masVendidos || 0}</p>
        </div>

        <div className="card">
          <h4>Total vendido hoy</h4>
          <p>S/ {Number(estadisticas?.data?.totalHoy || 0).toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
