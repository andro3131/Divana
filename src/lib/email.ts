import { eventKind, KIND_LABELS, countLabelSl, TZ } from './eventKind';

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)).replace(/\n/g, '<br/>');
}

interface ConfirmationEmailData {
  email: string;
  name: string;
  event: { id: string; titleSl: string; date: Date; location: string; price: number | null; onlinePrice?: number | null };
  numberOfPairs: number;
  message?: string | null;
  reservationId: string;
  isPaid?: boolean;
  receiptUrl?: string;
}

export async function sendConfirmationEmail(data: ConfirmationEmailData) {
  const apiKey = import.meta.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('RESEND_API_KEY not set, skipping email');
    return;
  }

  const { Resend } = await import('resend');
  const resend = new Resend(apiKey);

  const { email, name, event, numberOfPairs, reservationId, isPaid } = data;
  const kind = eventKind(event.id);
  const L = KIND_LABELS[kind].sl;
  const formattedDate = new Intl.DateTimeFormat('sl-SI', { timeZone: TZ,
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(event.date));

  await resend.emails.send({
    from: 'Divana <info@divana.si>',
    replyTo: 'carobnizvok@gmail.com',
    to: email,
    subject: `Potrditev rezervacije - ${event.titleSl}`,
    html: `
      <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a1720; color: #e8eef2; padding: 40px; border-radius: 12px;">
        <h1 style="color: #c9a84c; font-size: 24px; margin-bottom: 24px;">Potrditev rezervacije</h1>
        <p style="margin-bottom: 16px;">Pozdravljeni, ${name}!</p>
        <p style="margin-bottom: 24px;">Vaša rezervacija je potrjena:</p>
        <div style="background: #122736; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Dogodek:</strong> ${event.titleSl}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Datum:</strong> ${formattedDate}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Lokacija:</strong> ${event.location}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">${L.count}:</strong> ${numberOfPairs}</p>
          ${kind === 'workshop' && data.message
            ? `<p style="margin: 4px 0;"><strong style="color: #c9a84c;">Otrok/otroci:</strong> ${escapeHtml(data.message)}</p>`
            : ''}
          ${isPaid && event.onlinePrice
            ? `<p style="margin: 4px 0;"><strong style="color: #c9a84c;">Cena:</strong> ${(event.onlinePrice / 100).toFixed(0)}&euro; ${L.per}</p>`
            : event.price
              ? `<p style="margin: 4px 0;"><strong style="color: #c9a84c;">Cena:</strong> ${(event.price / 100).toFixed(0)}&euro; ${L.per}</p>`
              : ''}
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Plačilo:</strong> ${isPaid ? 'Plačano online ✓' : 'Plačilo na kraju'}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">ID rezervacije:</strong> ${reservationId}</p>
        </div>
        ${data.receiptUrl ? `
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${data.receiptUrl}" target="_blank" style="display: inline-block; background: #c9a84c; color: #0a1720; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">Potrdilo plačila (PDF)</a>
        </div>
        ` : ''}
        <p>${kind === 'workshop' ? 'Veselimo se srečanja z vašim malčkom!' : 'Veselimo se vašega obiska!'}</p>
        <p style="margin-top: 24px; color: #7a9cb2;">Lep pozdrav,<br/>Divana - Maja Marinčič</p>
      </div>
    `,
  });
}

export async function sendReservationNotification(data: ConfirmationEmailData) {
  const apiKey = import.meta.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('RESEND_API_KEY not set, skipping notification email');
    return;
  }

  const { Resend } = await import('resend');
  const resend = new Resend(apiKey);

  const { name, email, event, numberOfPairs, reservationId, isPaid } = data;
  const kind = eventKind(event.id);
  const L = KIND_LABELS[kind].sl;
  const formattedDate = new Intl.DateTimeFormat('sl-SI', { timeZone: TZ,
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(event.date));

  const paymentLabel = isPaid ? 'Plačano online' : 'Plačilo na kraju';
  const pricePerPair = isPaid && event.onlinePrice
    ? `${(event.onlinePrice / 100).toFixed(0)}€`
    : event.price
      ? `${(event.price / 100).toFixed(0)}€`
      : '-';

  await resend.emails.send({
    from: 'Divana <info@divana.si>',
    replyTo: 'carobnizvok@gmail.com',
    to: 'divana.essence@gmail.com',
    subject: `${kind === 'workshop' ? 'Nova prijava' : 'Nova rezervacija'}: ${name} (${numberOfPairs} ${countLabelSl(kind, numberOfPairs)}) - ${event.titleSl}`,
    html: `
      <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a1720; color: #e8eef2; padding: 40px; border-radius: 12px;">
        <h1 style="color: #c9a84c; font-size: 24px; margin-bottom: 24px;">Nova rezervacija!</h1>
        <div style="background: #122736; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Ime:</strong> ${name}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Email:</strong> ${email}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Dogodek:</strong> ${event.titleSl}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Datum:</strong> ${formattedDate}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Lokacija:</strong> ${event.location}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">${L.count}:</strong> ${numberOfPairs}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Cena:</strong> ${pricePerPair} ${L.per}</p>
          ${data.message ? `<p style="margin: 4px 0;"><strong style="color: #c9a84c;">${kind === 'workshop' ? 'Otrok/otroci' : 'Sporočilo'}:</strong> ${escapeHtml(data.message)}</p>` : ''}
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">Plačilo:</strong> ${paymentLabel}</p>
          <p style="margin: 4px 0;"><strong style="color: #c9a84c;">ID:</strong> ${reservationId}</p>
        </div>
      </div>
    `,
  });
}

export async function sendContactNotification(data: { name: string; email: string; message: string }) {
  const apiKey = import.meta.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('RESEND_API_KEY not set, skipping email');
    return;
  }

  const { Resend } = await import('resend');
  const resend = new Resend(apiKey);

  await resend.emails.send({
    from: 'Divana <info@divana.si>',
    replyTo: 'carobnizvok@gmail.com',
    to: 'divana.essence@gmail.com',
    subject: `Novo sporočilo od ${data.name} (${data.email})`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <p><strong>Od:</strong> ${data.name} (${data.email})</p>
        <p><strong>Sporočilo:</strong></p>
        <p>${data.message.replace(/\n/g, '<br/>')}</p>
      </div>
    `,
  });
}
