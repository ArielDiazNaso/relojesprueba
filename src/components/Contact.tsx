import { site, telefonoUrl, whatsappUrl } from '../config/site';

interface Props {
  /** Nombre y referencia del reloj de la página, tal como llegan en el mensaje. */
  pieza: string;
  /** Mensaje prearmado con el que se abre WhatsApp. */
  mensaje: string;
}

/** Ícono de WhatsApp en trazo simple, toma el color del texto del botón. */
export function WhatsAppIcon() {
  return (
    <svg className="wa-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.5-.3Z"
      />
    </svg>
  );
}

/** Consulta directa: un solo botón que abre WhatsApp con el reloj ya nombrado en el mensaje. */
export function Contact({ pieza, mensaje }: Props) {
  return (
    <section id="consulta" className="section contact" aria-labelledby="contact-title">
      <div className="contact__intro">
        <h2 id="contact-title" className="section__title">
          Consultanos por esta pieza
        </h2>
        <p className="section__lead">
          Respondemos por WhatsApp. Podés preguntar por el estado, el precio o coordinar para verlo en el local.
        </p>
        {(site.direccion || site.horario) && (
          <dl className="contact__info">
            {site.direccion && (
              <div>
                <dt>Dirección</dt>
                <dd>{site.direccion}</dd>
              </div>
            )}
            {site.horario && (
              <div>
                <dt>Horario</dt>
                <dd>{site.horario}</dd>
              </div>
            )}
            <div>
              <dt>Celular</dt>
              <dd>
                <a href={telefonoUrl}>{site.telefono}</a>
              </dd>
            </div>
          </dl>
        )}
      </div>

      <div className="contact__card">
        <p className="contact__label">Consulta directa</p>
        <p className="contact__piece">{pieza}</p>
        <a className="btn btn--wa btn--large" href={whatsappUrl(mensaje)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          Consultar por WhatsApp
        </a>
        <p className="contact__note">Se abre WhatsApp con este mensaje listo para enviar: «{mensaje}»</p>
      </div>
    </section>
  );
}
