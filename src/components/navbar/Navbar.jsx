import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useTheme from '../../hooks/useTheme.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LoginModal from '../auth/LoginModal.jsx';
import RegisterModal from '../auth/RegisterModal.jsx';
import './Navbar.css';

const LINKS = [
  { to: '/cursos', label: 'Cursos' },
  { to: '/capacitacion', label: 'Capacitación' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

function getFirstName(fullName) {
  if (typeof fullName !== 'string' || !fullName.trim()) return 'Usuario';
  return fullName.trim().split(/\s+/)[0];
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const openLogin = () => {
    setAuthModal('login');
    closeMenu();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    closeMenu();
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="navbar__logo" onClick={closeMenu}>
            Comas<span>TECH</span>
          </Link>

          <nav
            id="navbar-links"
            className={`navbar__links ${open ? 'is-open' : ''}`}
          >
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className={({ isActive }) => (isActive ? 'is-active' : '')}
              >
                {link.label}
              </NavLink>
            ))}

            {user && (
              <NavLink to="/mis-cursos" onClick={closeMenu}>
                Mis cursos
              </NavLink>
            )}

            {user?.role === 'admin' && (
              <NavLink to="/admin" onClick={closeMenu}>
                Admin
              </NavLink>
            )}

            {/* Acciones en móvil: dentro del menú desplegable */}
            <div className="navbar__links-actions">
              {user ? (
                <>
                  <span className="navbar__links-user">
                    Sesión: {getFirstName(user.full_name)}
                  </span>
                  <button
                    type="button"
                    className="navbar__links-btn"
                    onClick={handleLogout}
                  >
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="navbar__links-btn"
                  onClick={openLogin}
                >
                  Iniciar sesión
                </button>
              )}

              <button
                type="button"
                className="navbar__links-btn"
                onClick={toggleTheme}
              >
                Tema: {theme === 'light' ? 'Oscuro' : 'Claro'}
              </button>
            </div>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="navbar__theme"
              onClick={toggleTheme}
              aria-label="Cambiar tema"
            >
              {theme === 'light' ? 'Oscuro' : 'Claro'}
            </button>

            {user ? (
              <div className="navbar__user">
                <span className="navbar__user-name">
                  {getFirstName(user.full_name)}
                </span>
                <button
                  className="navbar__theme"
                  type="button"
                  onClick={handleLogout}
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <button
                className="navbar__theme"
                type="button"
                onClick={openLogin}
              >
                Iniciar sesión
              </button>
            )}

            <button
              type="button"
              className={`navbar__toggle ${open ? 'is-open' : ''}`}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
              aria-controls="navbar-links"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {authModal === 'login' && (
        <LoginModal
          onClose={() => setAuthModal(null)}
          onSwitchToRegister={() => setAuthModal('register')}
        />
      )}
      {authModal === 'register' && (
        <RegisterModal
          onClose={() => setAuthModal(null)}
          onSwitchToLogin={() => setAuthModal('login')}
        />
      )}
    </>
  );
}