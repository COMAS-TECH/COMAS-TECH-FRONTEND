import Hero from '../../components/hero/Hero.jsx';
import HomeVideo from '../../components/HomeVideo/HomeVideo.jsx';
import HomeCertification from '../../components/HomeCertification/HomeCertification.jsx';
import HomeReviews from '../../components/HomeReviews/HomeReviews.jsx';
import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <>
      <Hero />
      <HomeVideo />

      <section className="section">
        <div className="container">
          <header className="section__header">
            <h2 className="section__title">Cursos destacados</h2>
            <p className="section__subtitle">
              Elige el curso que impulse tu carrera digital.
            </p>
          </header>

          <div className="home__more">
            <Link to="/cursos" className="btn btn--ghost">
              Ver todos los cursos
            </Link>
          </div>
        </div>
      </section>

      <HomeCertification />
      <HomeReviews />
    </>
  );
}