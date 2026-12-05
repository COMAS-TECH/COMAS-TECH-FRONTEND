import { Link } from 'react-router-dom';
import './Footer.css';

const NAV_LINKS = [
  { to: '/cursos', label: 'Cursos' },
  { to: '/capacitacion', label: 'Capacitación' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

const CONTACT_INFO = [
  { label: 'Correo', value: 'contacto@comastech.com', href: 'mailto:contacto@comastech.com' },
  { label: 'Teléfono', value: '+51 999 999 999', href: 'tel:+51999999999' },
  { label: 'Ubicación', value: 'Comas, Lima, Perú' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            Comas<span>TECH</span>
          </Link>
          <p className="footer__tagline">
            Competencias digitales para todas las edades en Comas.
          </p>
        </div>

        <div className="footer__column">
          <h2 className="footer__heading">Navegación</h2>
          <nav className="footer__links" aria-label="Navegación del sitio">
            {NAV_LINKS.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="footer__column">
          <h2 className="footer__heading">Contacto</h2>
          <ul className="footer__contact">
            {CONTACT_INFO.map((item) => (
              <li key={item.label}>
                <span className="footer__contact-label">{item.label}</span>
                {item.href ? (
                  <a href={item.href} className="footer__contact-value">
                    {item.value}
                  </a>
                ) : (
                  <span className="footer__contact-value">{item.value}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer__bottom">
        <span className="footer__copy">
          © {year} Comas TECH. Todos los derechos reservados.
        </span>
      </div>
    </footer>
  );
}