import { useState, type FormEvent } from 'react';
import { site, whatsappUrl } from '../config/site';

const MOTIVOS = ['Quiero este reloj', 'Reparación o service', 'Tasación', 'Otra consulta'] as const;

interface Props {
  /** Nombre del reloj de la página, para que el mensaje llegue con contexto. */
  pieza: string;
  mensajeWhatsapp: string;
}

interface Errors {
  nombre?: string;
  mensaje?: string;
}

/**
 * Consulta rápida: el formulario arma el mensaje y abre WhatsApp con el texto listo para enviar.
 * No necesita servidor.
 */
export function Contact({ pieza, mensajeWhatsapp }: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const nombre = String(data.get('nombre') ?? '').trim();
    const motivo = String(data.get('motivo') ?? MOTIVOS[0]);
    const reloj = String(data.get('reloj') ?? '').trim();
    const mensaje = String(data.get('mensaje') ?? '').trim();

    const next: Errors = {};
    if (!nombre) next.nombre = 'Escribí tu nombre para saber cómo llamarte.';
    if (mensaje.length < 5) next.mensaje = 'Contanos en una línea qué necesitás.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`);
      first?.focus();
      return;
    }

    const texto = [
      `Hola, soy ${nombre}.`,
      `Motivo: ${motivo === MOTIVOS[0] ? `${motivo} (${pieza})` : motivo}.`,
      reloj ? `Reloj: ${reloj}.` : '',
      mensaje,
    ]
      .filter(Boolean)
      .join('\n');
    const url = whatsappUrl(texto);
    setSentUrl(url);
    window.open(url, '_blank', 'noopener');
  };

  return (
    <section id="consulta" className="section contact" aria-labelledby="contact-title">
      <div className="contact__intro">
        <h2 id="contact-title" className="section__title">
          Consultanos por esta pieza
        </h2>
        <p className="section__lead">
          Respondemos por WhatsApp. Podés preguntar por el estado, coordinar para verlo en el local o consultar por tu
          propio reloj.
        </p>
        <a className="btn btn--accent btn--large" href={whatsappUrl(mensajeWhatsapp)} target="_blank" rel="noopener noreferrer">
          Escribir por WhatsApp
        </a>
        {(site.direccion || site.horario || site.email) && (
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
            {site.email && (
              <div>
                <dt>Correo</dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="f-nombre">Nombre</label>
          <input
            id="f-nombre"
            name="nombre"
            autoComplete="name"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? 'e-nombre' : undefined}
          />
          {errors.nombre && (
            <p id="e-nombre" className="field__error">
              {errors.nombre}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="f-motivo">Motivo</label>
          <select id="f-motivo" name="motivo" defaultValue={MOTIVOS[0]}>
            {MOTIVOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-reloj">
            Tu reloj <span className="field__optional">(opcional)</span>
          </label>
          <input id="f-reloj" name="reloj" placeholder="Marca y modelo, si lo sabés" />
        </div>
        <div className="field">
          <label htmlFor="f-mensaje">Mensaje</label>
          <textarea
            id="f-mensaje"
            name="mensaje"
            rows={4}
            aria-invalid={Boolean(errors.mensaje)}
            aria-describedby={errors.mensaje ? 'e-mensaje' : undefined}
          />
          {errors.mensaje && (
            <p id="e-mensaje" className="field__error">
              {errors.mensaje}
            </p>
          )}
        </div>
        <button type="submit" className="btn btn--accent">
          Enviar por WhatsApp
        </button>
        {sentUrl && (
          <p className="form__status" role="status">
            Abrimos WhatsApp con tu consulta.{' '}
            <a href={sentUrl} target="_blank" rel="noopener noreferrer">
              Si no se abrió, tocá acá
            </a>
            .
          </p>
        )}
      </form>
    </section>
  );
}
