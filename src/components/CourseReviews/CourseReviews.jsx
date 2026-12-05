import { useEffect, useState } from 'react';
import { getCourseReviews } from '../../api/api.js';
import './CourseReviews.css';

function Stars({ value, size = 'md' }) {
  const rounded = Math.round(value);
  return (
    <span className={`stars stars--${size}`} aria-label={`${value} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`stars__item ${i <= rounded ? 'is-filled' : ''}`}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function CourseReviews({ courseId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    getCourseReviews(courseId)
      .then((d) => {
        if (activo) setData(d);
      })
      .catch(() => {
        if (activo) setError('No se pudieron cargar las reseñas');
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [courseId]);

  if (loading) {
    return (
      <section className="course-reviews">
        <p className="course-reviews__loading">Cargando opiniones…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="course-reviews">
        <p className="course-reviews__error">{error}</p>
      </section>
    );
  }

  if (!data || data.total === 0) {
    return (
      <section className="course-reviews">
        <header className="course-reviews__header">
          <h2 className="course-reviews__title">Opiniones de estudiantes</h2>
          <p className="course-reviews__empty">
            Aún no hay reseñas para este curso.
          </p>
        </header>
      </section>
    );
  }

  return (
    <section className="course-reviews">
      <header className="course-reviews__header">
        <h2 className="course-reviews__title">Opiniones de estudiantes</h2>
      </header>

      <div className="course-reviews__summary">
        <div className="course-reviews__average">
          <span className="course-reviews__average-value">
            {data.average.toFixed(1)}
          </span>
          <Stars value={data.average} size="lg" />
          <span className="course-reviews__average-total">
            {data.total} {data.total === 1 ? 'reseña' : 'reseñas'}
          </span>
        </div>

        <div className="course-reviews__bars">
          {[5, 4, 3, 2, 1].map((stars) => (
            <div key={stars} className="course-reviews__bar-row">
              <span className="course-reviews__bar-label">{stars} ★</span>
              <div className="course-reviews__bar-track">
                <div
                  className="course-reviews__bar-fill"
                  style={{ width: `${data.percentages[stars] || 0}%` }}
                />
              </div>
              <span className="course-reviews__bar-percent">
                {(data.percentages[stars] || 0).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <ul className="course-reviews__list">
        {data.reviews.map((r) => (
          <li key={r.id} className="course-reviews__item">
            <div className="course-reviews__avatar" aria-hidden="true">
              {r.authorInitial}
            </div>

            <div className="course-reviews__content">
              <div className="course-reviews__top">
                <span className="course-reviews__author">{r.authorName}</span>
                <span className="course-reviews__meta">
                  <Stars value={r.rating} size="sm" />
                  <span className="course-reviews__date">
                    · Revisado el {formatDate(r.reviewedAt)}
                  </span>
                </span>
              </div>
              <p className="course-reviews__comment">{r.comment}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}