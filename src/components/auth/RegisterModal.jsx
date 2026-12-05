import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import useFormValidation from '../../hooks/useFormValidation.js';
import './AuthModals.css';

export default function RegisterModal({ onClose, onSwitchToLogin, onSuccess }) {
  const { register } = useAuth();
  const form = useFormValidation({
    full_name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.validateAll()) {
      setError('Revisa los campos marcados.');
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        full_name: form.values.full_name.trim(),
        email: form.values.email.trim().toLowerCase(),
        password: form.values.password,
        phone: form.values.phone.trim() || null,
      });
      onSuccess?.(user);
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    `auth__field ${form.errors[name] && form.touched[name] ? 'has-error' : ''}`;
  const errorMsg = (name) =>
    form.errors[name] && form.touched[name] ? (
      <span className="auth__field-error" id={`register-${name}-error`}>
        {form.errors[name]}
      </span>
    ) : null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-title"
    >
      <div
        className="modal modal--auth"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal__close"
          onClick={onClose}
          aria-label="Cerrar ventana"
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>

        <header className="auth__header">
          <span className="auth__eyebrow">Registro</span>
          <h2 className="auth__title" id="register-title">
            Crear cuenta
          </h2>
          <p className="auth__subtitle">
            Regístrate para inscribirte en nuestros cursos.
          </p>
        </header>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <div className={fieldClass('full_name')}>
            <label htmlFor="register-name">Nombre completo</label>
            <input
              id="register-name"
              name="full_name"
              value={form.values.full_name}
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              maxLength={100}
              autoComplete="name"
              placeholder="Ej. María Pérez"
              aria-invalid={Boolean(
                form.errors.full_name && form.touched.full_name
              )}
              aria-describedby={
                form.errors.full_name && form.touched.full_name
                  ? 'register-full_name-error'
                  : undefined
              }
              required
            />
            {errorMsg('full_name')}
          </div>

          <div className={fieldClass('email')}>
            <label htmlFor="register-email">Correo electrónico</label>
            <input
              id="register-email"
              type="email"
              name="email"
              value={form.values.email}
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              maxLength={150}
              autoComplete="email"
              placeholder="tu@correo.com"
              aria-invalid={Boolean(form.errors.email && form.touched.email)}
              aria-describedby={
                form.errors.email && form.touched.email
                  ? 'register-email-error'
                  : undefined
              }
              required
            />
            {errorMsg('email')}
          </div>

          <div className={fieldClass('password')}>
            <label htmlFor="register-password">Contraseña</label>
            <input
              id="register-password"
              type="password"
              name="password"
              value={form.values.password}
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              maxLength={72}
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              aria-invalid={Boolean(
                form.errors.password && form.touched.password
              )}
              aria-describedby={
                form.errors.password && form.touched.password
                  ? 'register-password-error'
                  : undefined
              }
              required
            />
            {errorMsg('password')}
          </div>

          <div className={fieldClass('phone')}>
            <label htmlFor="register-phone">
              Teléfono <span className="auth__optional">(opcional)</span>
            </label>
            <input
              id="register-phone"
              type="tel"
              name="phone"
              value={form.values.phone}
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              maxLength={15}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="tel"
              placeholder="999 999 999"
              aria-invalid={Boolean(form.errors.phone && form.touched.phone)}
              aria-describedby={
                form.errors.phone && form.touched.phone
                  ? 'register-phone-error'
                  : undefined
              }
            />
            {errorMsg('phone')}
          </div>

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="auth__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>

          <p className="auth__switch">
            ¿Ya tienes cuenta?{' '}
            <button type="button" onClick={onSwitchToLogin}>
              Inicia sesión
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}