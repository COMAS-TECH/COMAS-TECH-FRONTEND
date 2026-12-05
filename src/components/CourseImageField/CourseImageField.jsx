import { useEffect, useState } from 'react';
import { resolveCourseImage, DEFAULT_COURSE_IMAGE } from '../../api/api.js';
import './CourseImageField.css';

const SUGGESTIONS = [
  '/images/cursos/default.jpg',
  '/images/cursos/python.jpg',
  '/images/cursos/react.jpg',
  '/images/cursos/diseno.jpg',
];

export default function CourseImageField({
  value,
  onChange,
  file,
  onFileChange,
}) {
  const [preview, setPreview] = useState(resolveCourseImage(value));
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      setPreviewError(false);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreview(resolveCourseImage(value));
    setPreviewError(false);
  }, [value, file]);

  const handleClear = () => {
    onChange('');
    onFileChange(null);
    setPreview(DEFAULT_COURSE_IMAGE);
    setPreviewError(false);
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    onFileChange(f);
  };

  return (
    <div className="admin-image-field">
      <label className="admin-image-field__label" htmlFor="course-image-url">
        Imagen de portada
      </label>

      <div className="admin-image-field__row">
        <input
          id="course-image-url"
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… o /images/cursos/archivo.jpg"
          autoComplete="off"
          maxLength={500}
        />
        <button
          type="button"
          className="admin-image-field__clear"
          onClick={handleClear}
        >
          Quitar
        </button>
      </div>

      <p className="admin-image-field__hint">
        Acepta URL externa, ruta local del frontend
        (<code>/images/cursos/…</code>) o ruta del backend
        (<code>/uploads/courses/…</code>).
      </p>

      <div className="admin-image-field__chips">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className={`admin-image-field__chip ${
              value === s ? 'is-active' : ''
            }`}
            onClick={() => onChange(s)}
          >
            {s.split('/').pop()}
          </button>
        ))}
      </div>

      <div className="admin-image-field__file">
        <label className="admin-image-field__file-btn">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
          {file ? `Archivo: ${file.name}` : 'Subir archivo'}
        </label>
        {file && (
          <button
            type="button"
            className="admin-image-field__clear-file"
            onClick={() => onFileChange(null)}
          >
            Cancelar subida
          </button>
        )}
      </div>

      <div className="admin-image-field__preview">
        {previewError ? (
          <div className="admin-image-field__preview-fallback">
            No se pudo cargar la vista previa
          </div>
        ) : (
          <img
            src={preview}
            alt="Vista previa de la portada"
            onError={() => setPreviewError(true)}
          />
        )}
      </div>
    </div>
  );
}