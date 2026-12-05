
import { useEffect, useState } from 'react';
import { getCourseReviews } from '../../api/api.js';
import './HomeReviews.css';

function Stars({ value }) {
  const rounded = Math.round(value);
  return (
    <span className="home-reviews__stars" aria-label={`${value} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={i <= rounded ? 'is-filled' : ''}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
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

export default function HomeReviews({ courseIds = [1, 2, 3] }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let activo = true;
    Promise.all(
      courseIds.map((id) =>
        getCourseReviews(id).catch(() => ({ reviews: [], total: 0 }))
      )
    )
      .then((results) => {
        if (!activo) return;
        const all = results
          .flatMap((r) => r.reviews || [])
          .sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt))
          .slice(0, 3);
        setReviews(all);
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [courseIds]);

  if (loading) return null;
  if (reviews.length === 0) return null;

  return (
    <section className="section section--alt home-reviews">
      <div className="container">
        <header className="home-reviews__header">
          <span className="home-reviews__eyebrow">Testimonios</span>
          <h2 className="home-reviews__title">Opiniones de estudiantes</h2>
          <p className="home-reviews__subtitle">
            Lo que dicen quienes ya estudiaron con nosotros.
          </p>
        </header>

        <div className="home-reviews__grid">
          {reviews.map((r) => (
            <article key={r.id} className="home-reviews__card">
              <div className="home-reviews__card-top">
                <div className="home-reviews__avatar" aria-hidden="true">
                  {r.authorInitial}
                </div>
                <div className="home-reviews__author-info">
                  <span className="home-reviews__author">{r.authorName}</span>
                  <span className="home-reviews__date">
                    {formatDate(r.reviewedAt)}
                  </span>
                </div>
              </div>

              <div className="home-reviews__rating">
                <Stars value={r.rating} />
                <span className="home-reviews__rating-value">
                  {Number(r.rating).toFixed(1)}
                </span>
              </div>

              <p className="home-reviews__comment">{r.comment}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}