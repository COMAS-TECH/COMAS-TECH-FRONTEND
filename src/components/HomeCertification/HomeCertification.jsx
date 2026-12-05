import { Link } from 'react-router-dom';
import './HomeCertification.css';

export default function HomeCertification() {
  return (
    <section className="section home-cert">
      <div className="container">
        <div className="home-cert__grid">
          <div className="home-cert__content">
            <span className="home-cert__eyebrow">Certificación</span>
            <h2 className="home-cert__title">
              Obtén tu certificado al finalizar cada curso
            </h2>
            <p className="home-cert__text">
              Al completar satisfactoriamente tu curso, recibirás un
              certificado digital verificable que acredita las competencias
              adquiridas. Ideal para tu currículum y para demostrar tus
              habilidades ante empleadores.
            </p>

            <ul className="home-cert__list">
              <li>Certificado digital con código de verificación</li>
              <li>Válido para adjuntar a tu CV y LinkedIn</li>
              <li>Emitido por Comas TECH</li>
            </ul>

            <div className="home-cert__actions">
              <Link to="/cursos" className="btn">
                Ver cursos disponibles
              </Link>
              <Link to="/contacto" className="btn btn--ghost">
                Consultar
              </Link>
            </div>
          </div>

          <div className="home-cert__media">
            <div className="home-cert__frame">
              <img
                src="/images/certificacion/certificacion.jpg"
                alt="Certificado de Comas TECH"
                className="home-cert__img"
                loading="lazy"
              />
            </div>
            <p className="home-cert__caption">
              Ejemplo de certificado emitido por Comas TECH
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}