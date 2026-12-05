import './Contacto.css';

const CONTACTO = [
  {
    label: 'Teléfono',
    value: '+51 999 999 999',
    href: 'tel:+51999999999',
  },
  {
    label: 'Correo',
    value: 'contacto@comastech.com',
    href: 'mailto:contacto@comastech.com',
  },
  {
    label: 'Dirección',
    value: 'Comas, Lima, Perú',
  },
  {
    label: 'Horario',
    value: 'Lunes a sábado, 9:00 a 18:00',
  },
];

export default function Contacto() {
  return (
    <section className="section contacto">
      <div className="container">
        <header className="contacto__header">
          <h1 className="section__title contacto__title">Contáctanos</h1>
          <p className="contacto__lead">
            Escríbenos y te responderemos a la brevedad. También puedes
            visitarnos en nuestras instalaciones.
          </p>
        </header>

        <div className="contacto__info">
          <h2 className="contacto__info-title">Información de contacto</h2>
          <ul className="contacto__list">
            {CONTACTO.map((item) => (
              <li key={item.label} className="contacto__item">
                <span className="contacto__item-label">{item.label}</span>
                {item.href ? (
                  <a className="contacto__item-value" href={item.href}>
                    {item.value}
                  </a>
                ) : (
                  <span className="contacto__item-value">{item.value}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}