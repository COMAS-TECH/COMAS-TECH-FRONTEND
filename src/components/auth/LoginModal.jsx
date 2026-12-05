import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import useFormValidation from '../../hooks/useFormValidation.js';
import './AuthModals.css';

export default function LoginModal({ onClose, onSwitchToRegister, onSuccess }) {
  const { login } = useAuth();
  const form = useFormValidation({ email: '', password: '' });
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
      const user = await login(
        form.values.email.trim().toLowerCase(),
        form.values.password
      );
      onSuccess?.(user);
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    `auth__field ${form.errors[name] && form.touched[name] ? 'has-error' : ''}`;
  const errorMsg = (name) =>
    form.errors[name] && form.touched[name] ? (
      <span className="auth__field-error" id={`login-${name}-error`}>
        {form.errors[name]}
      </span>
    ) : null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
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
          <span className="auth__eyebrow">Acceso</span>
          <h2 className="auth__title" id="login-title">
            Iniciar sesión
          </h2>
          <p className="auth__subtitle">
            Ingresa para inscribirte y acceder a tus cursos.
          </p>
        </header>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <div className={fieldClass('email')}>
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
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
                  ? 'login-email-error'
                  : undefined
              }
              required
            />
            {errorMsg('email')}
          </div>

          <div className={fieldClass('password')}>
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={form.values.password}
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              maxLength={72}
              autoComplete="current-password"
              placeholder="Tu contraseña"
              aria-invalid={Boolean(
                form.errors.password && form.touched.password
              )}
              aria-describedby={
                form.errors.password && form.touched.password
                  ? 'login-password-error'
                  : undefined
              }
              required
            />
            {errorMsg('password')}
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
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>

          <p className="auth__switch">
            ¿No tienes cuenta?{' '}
            <button type="button" onClick={onSwitchToRegister}>
              Regístrate
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}