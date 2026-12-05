import { useEffect, useState } from 'react';
import CursoCard from '../cursoCard/CursoCard.jsx';
import { getCourses } from '../../api/api.js';
import './Cursos.css';

export default function Cursos({ onInscribirme, limit, title, subtitle }) {
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let activo = true;

    getCourses()
      .then((data) => {
        if (!activo) return;
        const lista = Array.isArray(data) ? data : data.results || [];
        setCursos(limit ? lista.slice(0, limit) : lista);
      })
      .catch((err) => {
        if (!activo) return;
        console.error('Error al cargar cursos:', err);
        setError(
          'No se pudieron cargar los cursos. Verifica que el backend esté corriendo.'
        );
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [limit]);

  const mostrarHeader = Boolean(title || subtitle);

  return (
    <div className="cursos">
      {mostrarHeader && (
        <header className="cursos__header">
          {title && <h2 className="cursos__title">{title}</h2>}
          {subtitle && <p className="cursos__subtitle">{subtitle}</p>}
        </header>
      )}

      {loading && (
        <div className="cursos__loading" aria-live="polite" aria-busy="true">
          <span className="cursos__loading-label">Cargando cursos</span>
          <div className="cursos__grid">
            {Array.from({ length: limit || 6 }).map((_, i) => (
              <div className="cursos__skeleton" key={i} aria-hidden="true">
                <div className="cursos__skeleton-media" />
                <div className="cursos__skeleton-body">
                  <div className="cursos__skeleton-line cursos__skeleton-line--sm" />
                  <div className="cursos__skeleton-line" />
                  <div className="cursos__skeleton-line cursos__skeleton-line--lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="cursos__state cursos__state--error" role="alert">
          <span className="cursos__state-tag">Error</span>
          <p className="cursos__state-title">No se pudieron cargar los cursos</p>
          <p className="cursos__state-text">{error}</p>
        </div>
      )}

      {!loading && !error && cursos.length === 0 && (
        <div className="cursos__state">
          <span className="cursos__state-tag">Sin resultados</span>
          <p className="cursos__state-title">Aún no hay cursos disponibles</p>
          <p className="cursos__state-text">
            Estamos preparando nuevo contenido. Vuelve pronto para descubrir
            las próximas incorporaciones.
          </p>
        </div>
      )}

      {!loading && !error && cursos.length > 0 && (
        <div className="cursos__grid">
          {cursos.map((curso) => (
            <CursoCard
              key={curso.id}
              curso={curso}
              onInscribirme={onInscribirme}
            />
          ))}
        </div>
      )}
    </div>
  );
}