import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getCourseById,
  adminUpdateCourse,
} from '../../api/api.js';
import CourseImageField from '../../components/CourseImageField/CourseImageField.jsx';
import './AdminCursoEdit.css';

export default function AdminCursoEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [curso, setCurso] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [okMsg, setOkMsg] = useState(null);

  useEffect(() => {
    getCourseById(id)
      .then((data) => {
        setCurso(data);
        setImageUrl(data.image_url || '');
      })
      .catch(() => setError('No se pudo cargar el curso'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurso((c) => ({
      ...c,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setOkMsg(null);

    // Validaciones mínimas
    if (!String(curso.title ?? '').trim()) {
      setError('El título es obligatorio.');
      return;
    }
    const price = Number(curso.price);
    if (!Number.isFinite(price) || price < 0) {
      setError('El precio debe ser un número positivo.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: curso.title,
        description: curso.description || '',
        category: curso.category || '',
        duration_weeks: curso.duration_weeks ?? '',
        modality: curso.modality || '',
        price: curso.price,
        has_certification: curso.has_certification ? '1' : '0',
        active: curso.active ? '1' : '0',
        image_url: imageUrl, // ← se envía siempre; vacío borra la imagen
      };

      const updated = await adminUpdateCourse(id, payload, imageFile);

      setCurso(updated);
      setImageUrl(updated.image_url || '');
      setImageFile(null);
      setOkMsg('Curso actualizado correctamente');
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Error al guardar'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <p className="text-muted">Cargando curso…</p>
        </div>
      </section>
    );
  }

  if (!curso) {
    return (
      <section className="section">
        <div className="container">
          <p className="text-error">{error || 'Curso no encontrado'}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <header className="admin-curso__header">
          <h1 className="section__title admin-curso__title">
            Editar curso #{curso.id}
          </h1>
          <button
            className="btn btn--sm btn--ghost"
            type="button"
            onClick={() => navigate('/admin/cursos')}
          >
            Volver a la lista
          </button>
        </header>

        <form className="admin-curso__form" onSubmit={handleSubmit}>
          <div className="admin-curso__image-col">
            <CourseImageField
              value={imageUrl}
              onChange={setImageUrl}
              file={imageFile}
              onFileChange={setImageFile}
            />
          </div>

          <div className="admin-curso__fields">
            <div className="admin-curso__field">
              <label htmlFor="curso-title">Título</label>
              <input
                id="curso-title"
                name="title"
                value={curso.title}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>

            <div className="admin-curso__field">
              <label htmlFor="curso-desc">Descripción</label>
              <textarea
                id="curso-desc"
                name="description"
                value={curso.description || ''}
                onChange={handleChange}
                rows={4}
                maxLength={5000}
              />
            </div>

            <div className="admin-curso__field">
              <label htmlFor="curso-category">Categoría</label>
              <input
                id="curso-category"
                name="category"
                value={curso.category || ''}
                onChange={handleChange}
                maxLength={100}
              />
            </div>

            <div className="admin-curso__row">
              <div className="admin-curso__field">
                <label htmlFor="curso-duration">Duración (semanas)</label>
                <input
                  id="curso-duration"
                  type="number"
                  min="1"
                  name="duration_weeks"
                  value={curso.duration_weeks ?? ''}
                  onChange={handleChange}
                />
              </div>

              <div className="admin-curso__field">
                <label htmlFor="curso-modality">Modalidad</label>
                <select
                  id="curso-modality"
                  name="modality"
                  value={curso.modality || 'virtual'}
                  onChange={handleChange}
                >
                  <option value="virtual">Virtual</option>
                  <option value="presencial">Presencial</option>
                  <option value="hibrido">Híbrido</option>
                </select>
              </div>
            </div>

            <div className="admin-curso__field">
              <label htmlFor="curso-price">Precio (S/)</label>
              <input
                id="curso-price"
                type="number"
                step="0.01"
                min="0"
                name="price"
                value={curso.price}
                onChange={handleChange}
                required
              />
            </div>

            <label className="admin-curso__check">
              <input
                type="checkbox"
                name="has_certification"
                checked={!!curso.has_certification}
                onChange={handleChange}
              />
              Tiene certificación
            </label>

            <label className="admin-curso__check">
              <input
                type="checkbox"
                name="active"
                checked={!!curso.active}
                onChange={handleChange}
              />
              Activo
            </label>

            {error && <p className="text-error">{error}</p>}
            {okMsg && <p className="text-success">{okMsg}</p>}

            <div className="admin-curso__actions">
              <button className="btn" type="submit" disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
              <button
                className="btn btn--ghost"
                type="button"
                onClick={() => navigate('/admin/cursos')}
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}