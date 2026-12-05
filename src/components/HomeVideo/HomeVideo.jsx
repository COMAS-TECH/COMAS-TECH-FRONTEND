import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHomeVideo, API_BASE } from '../../api/api.js';
import './HomeVideo.css';

function resolveVideoUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return `${API_BASE}/${url}`;
}

function extractYouTubeId(url) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  );
  return match ? match[1] : null;
}

const FALLBACK_VIDEO = '/uploads/home-video/home-video-1791172816598-823605.mp4';

export default function HomeVideo() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let activo = true;
    getHomeVideo()
      .then((d) => {
        if (activo) setData(d);
      })
      .catch(() => {
        if (activo) setData(null);
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const rawUrl = data?.video_url || FALLBACK_VIDEO;
  const src = resolveVideoUrl(rawUrl);
  const isYouTube = /youtube\.com|youtu\.be/.test(rawUrl);
  const youtubeId = isYouTube ? extractYouTubeId(rawUrl) : null;

  const title = data?.title || 'Conoce Comas TECH';
  const description =
    data?.description ||
    'Formación tecnológica para todas las edades. Descubre cómo aprendemos haciendo.';

  return (
    <section className="section home-video">
      <div className="container">
        <header className="home-video__header">
          <span className="home-video__eyebrow">Presentación</span>
          <h2 className="home-video__title">{title}</h2>
          <p className="home-video__subtitle">{description}</p>
        </header>

        <div className="home-video__frame">
          {loading ? (
            <div className="home-video__placeholder" aria-hidden="true" />
          ) : youtubeId ? (
            <iframe
              className="home-video__iframe"
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              className="home-video__video"
              src={src}
              controls
              playsInline
              preload="metadata"
            >
              Tu navegador no soporta video HTML5.
            </video>
          )}
        </div>

        <div className="home-video__footer">
          <p className="home-video__caption">
            Un recorrido por nuestro enfoque formativo, instalaciones y
            proyectos estudiantiles.
          </p>
          <Link to="/nosotros" className="home-video__link">
            Conoce más sobre nosotros
          </Link>
        </div>
      </div>
    </section>
  );
}