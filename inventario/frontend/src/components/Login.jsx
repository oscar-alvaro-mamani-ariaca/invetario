import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import './Login.css';

export default function Login({ onLogin }) {
    const [form, setForm] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Iniciar Sesión | Sistema de Farmacia';
        const savedEmail = localStorage.getItem('rememberedEmail');
        if (savedEmail) {
            setForm(prev => ({ ...prev, email: savedEmail }));
            setRememberMe(true);
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Validación mejorada con mensajes específicos
            if (!form.email.trim()) {
                throw new Error('El correo electrónico es requerido');
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
                throw new Error('Ingrese un correo electrónico válido');
            }

            if (!form.password) {
                throw new Error('La contraseña es requerida');
            }

            // Debug: Verificar datos antes de enviar
            console.log('Datos enviados:', {
                email: form.email.trim().toLowerCase(),
                password: form.password
            });

            const response = await login({
                email: form.email.trim().toLowerCase(),
                password: form.password // No hacer trim() a la contraseña
            });

            if (!response?.token) {
                throw new Error('No se recibió un token válido del servidor');
            }

            // Guardar datos de autenticación
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            
            // Recordar email si está marcado
            if (rememberMe) {
                localStorage.setItem('rememberedEmail', form.email.trim());
            } else {
                localStorage.removeItem('rememberedEmail');
            }

            // Redirigir y notificar
            onLogin(response.user);
            navigate('/dashboard', { replace: true });

        } catch (err) {
            console.error('Error completo en login:', {
                error: err,
                response: err.response
            });
            
            setError(
                err.response?.data?.error || 
                err.message || 
                'Error al iniciar sesión. Por favor intente nuevamente.'
            );
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Iniciar Sesión</h2>
                
                {error && (
                    <div className="alert-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico:</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="ejemplo@farmacia.com"
                            required
                            autoComplete="email"
                            className="input-field"
                            disabled={loading}
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">Contraseña:</label>
                        <div className="password-input-container">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Ingrese su contraseña"
                                required
                                autoComplete="current-password"
                                className="input-field"
                                disabled={loading}
                            />
                            <button 
                                type="button" 
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading}
                                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            >
                                {showPassword ? "🙈" : "👁️"}
                            </button>
                        </div>
                    </div>

                    <div className="form-options">
                        <div className="remember-me">
                            <input
                                type="checkbox"
                                id="rememberMe"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                disabled={loading}
                            />
                            <label htmlFor="rememberMe">Recordar mi usuario</label>
                        </div>
                        <a href="/recuperar-contrasena" className="forgot-password">
                            ¿Olvidó su contraseña?
                        </a>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={loading}
                        className={`login-button ${loading ? 'loading' : ''}`}
                        aria-busy={loading}
                    >
                        {loading ? (
                            <span className="button-loader">
                                <span className="loader-dot"></span>
                                <span className="loader-dot"></span>
                                <span className="loader-dot"></span>
                            </span>
                        ) : 'Ingresar'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>© {new Date().getFullYear()} Farmacia APP - v2.0</p>
                </div>
            </div>
        </div>
    );
}