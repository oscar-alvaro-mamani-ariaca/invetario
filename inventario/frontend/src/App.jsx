import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import ProductosList from './components/ProductosList';
import ProductoForm from './components/ProductoForm';
import Ventas from './components/Ventas';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    mostrarNotificacion(`Bienvenido ${userData.nombre}`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    mostrarNotificacion('Sesión cerrada', 'info');
  };

  const mostrarNotificacion = (mensaje, tipo) => {
    setNotification({ mensaje, tipo });
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <Router>
      <div className="app-container">
        {user && <Navbar user={user} onLogout={handleLogout} />}

        {notification && (
          <div className={`notification ${notification.tipo}`}>
            {notification.mensaje}
          </div>
        )}

        <main className="main-content">
          <Routes>
            <Route path="/login" element={
              !user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />
            } />
            
            <Route path="/" element={
              user ? <Dashboard user={user} /> : <Navigate to="/login" />
            } />
            
            <Route path="/productos" element={
              user ? (
                <>
                  {user.rol === 'admin' && (
                    <ProductoForm 
                      onSuccess={() => mostrarNotificacion('Producto guardado', 'success')}
                    />
                  )}
                  <ProductosList 
                    esAdmin={user?.rol === 'admin'}
                    onError={(msg) => mostrarNotificacion(msg, 'error')}
                  />
                </>
              ) : <Navigate to="/login" />
            } />
            
            <Route path="/ventas" element={
              user ? <Ventas mostrarNotificacion={mostrarNotificacion} /> : <Navigate to="/login" />
            } />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>© {new Date().getFullYear()} Botica FarmaSalud - v2.0</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;