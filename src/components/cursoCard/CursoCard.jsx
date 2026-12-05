import { useState } from 'react';
import { resolveCourseImage, DEFAULT_COURSE_IMAGE } from '../../api/api.js';
import './CursoCard.css';

export default function CursoCard({ curso, onInscribirme }) {
  const initialSrc = resolveCourseImage(curso.image_url);
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [imgFailed, setImgFailed] = useState(false);

  const handleError = () => {
    if (imgSrc === DEFAULT_COURSE_IMAGE) {
      setImgFailed(true);
      return;
    }
    setImgSrc(DEFAULT_COURSE_IMAGE);
  };

  // Metadatos: solo duration_weeks y modality, sin fallback al título
  const metaParts = [];
  if (curso.duration_weeks) metaParts.push(`${curso.duration_weeks} semanas`);
  if (curso.modality) metaParts.push(curso.modality);
  const meta = metaParts.join(' · ');

  return (
    <article className="curso-card">
      <div className="curso-card__media">
        {imgFailed ? (
          <div className="curso-card__placeholder">Sin portada</div>
        ) : (
          <img
            src={imgSrc}
            alt={curso.title}
            className="curso-card__img"
            loading="lazy"
            onError={handleError}
          />
        )}
      </div>

      <div className="curso-card__body">
        {meta && <span className="curso-card__meta">{meta}</span>}

        <h3 className="curso-card__title">{curso.title}</h3>

        {curso.description && (
          <p className="curso-card__desc">{curso.description}</p>
        )}

        <div className="curso-card__footer">
          <span className="curso-card__price">
            S/ {Number(curso.price).toFixed(2)}
          </span>
          <button
            type="button"
            className="curso-card__cta"
            onClick={() => onInscribirme?.(curso)}
          >
            Inscribirme
          </button>
        </div>
      </div>
    </article>
  );
}