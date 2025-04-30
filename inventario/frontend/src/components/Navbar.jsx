// Navbar.jsx
import { Link } from 'react-router-dom';
import './Navbar.css';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="app-navbar">
      <div className="navbar-brand">
        <Link to="/">🏥 FarmaSalud</Link>
      </div>

      <div className="navbar-links">
        <Link to="/">Inicio</Link>
        <Link to="/productos">Productos</Link>
        <Link to="/ventas">Ventas</Link>
      </div>

      <div className="navbar-user">
        <span>{user.nombre} ({user.rol === 'admin' ? 'Administrador' : 'Vendedor'})</span>
        <button onClick={onLogout}>Cerrar sesión</button>
      </div>
    </nav>
  );
}