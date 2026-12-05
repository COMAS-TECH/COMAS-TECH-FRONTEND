import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { createOrder, uploadReceipt } from '../../api/api.js';
import useFormValidation from '../../hooks/useFormValidation.js';
import './CheckoutModal.css';

const PAYMENT_INFO = {
  yape: {
    label: 'Yape',
    number: '987 654 321',
    holder: 'Comas TECH',
    qr: '/qr-yape.png',
    color: '#7c3aed',
  },
  plin: {
    label: 'Plin',
    number: '987 654 321',
    holder: 'Comas TECH',
    qr: '/qr-plin.png',
    color: '#0ea5e9',
  },
};

const WHATSAPP_NUMBER = '51987654321';

const STEPS = [
  { n: 1, label: 'Datos' },
  { n: 2, label: 'Pago' },
  { n: 3, label: 'Listo' },
];

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CheckoutModal({ curso, onClose }) {
  const { user } = useAuth();

  const form = useFormValidation({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    document_number: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('yape');
  const [planId, setPlanId] = useState(curso.payment_plans?.[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.validateAll()) {
      setError('Revisa los campos marcados.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        course_id: curso.id,
        payment_plan_id: planId || null,
        full_name: form.values.full_name.trim(),
        email: form.values.email.trim().toLowerCase(),
        phone: form.values.phone.trim(),
        document_number: form.values.document_number.trim(),
        payment_method: paymentMethod,
      };
      const data = await createOrder(payload);
      setOrder(data);
    } catch (err) {
      setError(
        err?.response?.data?.message || 'No se pudo registrar la inscripción.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUploadReceipt = async () => {
    if (!receiptFile || !order) return;
    setError(null);

    const MAX_MB = 5;
    if (receiptFile.size > MAX_MB * 1024 * 1024) {
      setError(`El archivo supera los ${MAX_MB} MB permitidos.`);
      return;
    }
    const okTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!okTypes.includes(receiptFile.type)) {
      setError('Solo se permiten imágenes JPG, PNG, WEBP o PDF.');
      return;
    }

    setUploading(true);
    try {
      await uploadReceipt(order.order_id, receiptFile);
      setSuccess(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || 'No se pudo subir el comprobante.'
      );
    } finally {
      setUploading(false);
    }
  };

  const method = PAYMENT_INFO[paymentMethod];
  const waMessage = `Hola, acabo de inscribirme al curso "${curso.title}". Adjunto la captura de mi pago por ${method.label}. Orden #${order?.order_id ?? ''}`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  const currentStep = success ? 3 : order ? 2 : 1;

  const fieldClass = (name) =>
    `field ${form.errors[name] && form.touched[name] ? 'has-error' : ''}`;
  const errorMsg = (name) =>
    form.errors[name] && form.touched[name] ? (
      <span className="field__error">{form.errors[name]}</span>
    ) : null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="modal modal--checkout" onClick={(e) => e.stopPropagation()}>
        <button
          className="modal__close"
          onClick={onClose}
          aria-label="Cerrar ventana"
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>

        {/* ============ PROGRESO ============ */}
        <div className="checkout-steps" aria-hidden="true">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className={`checkout-step ${currentStep === s.n ? 'is-active' : ''} ${
                currentStep > s.n ? 'is-done' : ''
              }`}
            >
              <span className="checkout-step__num">
                {currentStep > s.n ? <CheckIcon /> : s.n}
              </span>
              <span className="checkout-step__label">{s.label}</span>
            </div>
          ))}
          <div className="checkout-steps__bar">
            <div
              className="checkout-steps__bar-fill"
              style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
            />
          </div>
        </div>

        {/* ============ PASO 3: ÉXITO ============ */}
        {success && (
          <div className="checkout-success">
            <div className="checkout-success__icon">
              <CheckIcon />
            </div>
            <h2 className="checkout-success__title" id="checkout-title">
              Comprobante enviado
            </h2>
            <p className="checkout-success__text">
              Un administrador revisará tu pago. Una vez confirmado, el curso
              aparecerá disponible en <strong>Mis cursos</strong>.
            </p>
            <button
              className="btn btn--block"
              onClick={onClose}
              type="button"
            >
              Entendido
            </button>
          </div>
        )}

        {/* ============ PASO 2: PAGO ============ */}
        {!success && order && (
          <div className="checkout-paso">
            <header className="checkout-header">
              <h2 className="checkout-header__title" id="checkout-title">
                Realiza tu pago
              </h2>
              <p className="checkout-header__subtitle">{curso.title}</p>
            </header>

            <div className="checkout-summary">
              <div className="checkout-summary__row">
                <span className="checkout-summary__label">Orden</span>
                <strong className="checkout-summary__value">
                  #{order.order_id}
                </strong>
              </div>
              <div className="checkout-summary__row">
                <span className="checkout-summary__label">Total a pagar</span>
                <strong className="checkout-summary__amount">
                  S/ {Number(order.amount).toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="checkout-tabs" role="tablist">
              {Object.keys(PAYMENT_INFO).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === m}
                  className={`checkout-tab ${
                    paymentMethod === m ? 'is-active' : ''
                  }`}
                  onClick={() => setPaymentMethod(m)}
                  style={{ '--tab-color': PAYMENT_INFO[m].color }}
                >
                  {PAYMENT_INFO[m].label}
                </button>
              ))}
            </div>

            <div className="checkout-pay">
              <div className="checkout-pay__qr">
                <img
                  src={method.qr}
                  alt={`Código QR para pagar con ${method.label}`}
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://placehold.co/200x200?text=QR';
                  }}
                />
              </div>
              <div className="checkout-pay__info">
                <span
                  className="checkout-pay__badge"
                  style={{ background: method.color }}
                >
                  {method.label}
                </span>
                <span className="checkout-pay__label">Número</span>
                <span className="checkout-pay__number">{method.number}</span>
                <span className="checkout-pay__holder">{method.holder}</span>
              </div>
            </div>

            <p className="checkout-note">
              Escanea el QR o envía el monto al número. Luego{' '}
              <strong>sube tu comprobante</strong> aquí abajo.
            </p>

            <div className="checkout-upload">
              <label className={`checkout-upload__label ${receiptFile ? 'has-file' : ''}`}>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                />
                <span className="checkout-upload__icon" aria-hidden="true">
                  {receiptFile ? <CheckIcon /> : null}
                </span>
                <span className="checkout-upload__text">
                  {receiptFile ? receiptFile.name : 'Toca para subir tu comprobante'}
                </span>
                <span className="checkout-upload__hint">
                  {receiptFile
                    ? 'Listo para enviar'
                    : 'JPG, PNG, WEBP o PDF · máx. 5 MB'}
                </span>
              </label>

              {error && (
                <p className="checkout-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="btn btn--block"
                type="button"
                onClick={handleUploadReceipt}
                disabled={!receiptFile || uploading}
              >
                {uploading ? 'Subiendo…' : 'Enviar comprobante'}
              </button>

              <div className="checkout-divider">
                <span>o</span>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost btn--block"
              >
                Enviar por WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* ============ PASO 1: DATOS ============ */}
        {!success && !order && (
          <div className="checkout-paso">
            <header className="checkout-header">
              <h2 className="checkout-header__title" id="checkout-title">
                Inscripción
              </h2>
              <p className="checkout-header__subtitle">{curso.title}</p>
            </header>

            <form className="checkout-form" onSubmit={handleCreateOrder} noValidate>
              <div className={fieldClass('full_name')}>
                <label htmlFor="checkout-name">Nombre completo</label>
                <input
                  id="checkout-name"
                  name="full_name"
                  value={form.values.full_name}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Ej. María Pérez"
                  required
                />
                {errorMsg('full_name')}
              </div>

              <div className="checkout-form__row">
                <div className={fieldClass('email')}>
                  <label htmlFor="checkout-email">Correo electrónico</label>
                  <input
                    id="checkout-email"
                    type="email"
                    name="email"
                    value={form.values.email}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    maxLength={150}
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    required
                  />
                  {errorMsg('email')}
                </div>

                <div className={fieldClass('phone')}>
                  <label htmlFor="checkout-phone">Teléfono</label>
                  <input
                    id="checkout-phone"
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
                    required
                  />
                  {errorMsg('phone')}
                </div>
              </div>

              <div className={fieldClass('document_number')}>
                <label htmlFor="checkout-doc">Número de documento</label>
                <input
                  id="checkout-doc"
                  name="document_number"
                  value={form.values.document_number}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  maxLength={12}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  placeholder="DNI o carnet"
                  required
                />
                {errorMsg('document_number')}
              </div>

              {curso.payment_plans?.length > 0 && (
                <div className="field">
                  <label htmlFor="checkout-plan">Plan de pago</label>
                  <select
                    id="checkout-plan"
                    value={planId}
                    onChange={(e) => setPlanId(e.target.value)}
                  >
                    {curso.payment_plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — S/ {Number(p.total_amount).toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="field">
                <span className="checkout-form__legend">Método de pago</span>
                <div className="checkout-methods">
                  {Object.keys(PAYMENT_INFO).map((m) => (
                    <label
                      key={m}
                      className={`checkout-method ${
                        paymentMethod === m ? 'is-active' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={m}
                        checked={paymentMethod === m}
                        onChange={() => setPaymentMethod(m)}
                      />
                      {PAYMENT_INFO[m].label}
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <p className="checkout-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="btn btn--block"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Procesando…' : 'Continuar al pago'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}