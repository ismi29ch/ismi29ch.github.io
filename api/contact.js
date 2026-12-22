// Contact form endpoint. Runs as a Vercel function; the static site on GitHub Pages posts to it.
// Env: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM (a sender on a domain verified in Resend), CONTACT_ORIGINS (optional).
// ponytail: honeypot and time check only. Add a Vercel firewall rate limit if spam gets through.
const FIELDS = { name: 80, email: 200, topic: 60, message: 5000 };
const allowed = () => (process.env.CONTACT_ORIGINS ?? 'https://ismi29ch.github.io').split(',').map((o) => o.trim());

function reply(status, body, origin) {
  const headers = { vary: 'Origin', 'cache-control': 'no-store' };
  if (allowed().includes(origin)) Object.assign(headers, { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' });
  return body ? Response.json(body, { status, headers }) : new Response(null, { status, headers });
}

export const OPTIONS = (req) => reply(204, null, req.headers.get('origin'));

export async function POST(req) {
  const origin = req.headers.get('origin');
  const say = (status, body) => reply(status, body, origin);
  if (!allowed().includes(origin)) return say(403, { error: 'This form only works from the portfolio site.' });

  let raw;
  try {
    const text = await req.text();
    if (text.length > 20000) return say(413, { error: 'That message is too long.' });
    raw = JSON.parse(text);
  } catch { return say(400, { error: 'The message could not be read.' }); }
  if (!raw || typeof raw !== 'object') return say(400, { error: 'The message could not be read.' });

  // Bots fill the hidden field or submit instantly. Pretend it worked, so they learn nothing.
  if (raw.website || !(Number(raw.took) > 2500)) return say(200, { ok: true });

  const v = {}, errors = {};
  for (const [key, max] of Object.entries(FIELDS)) {
    v[key] = typeof raw[key] === 'string' ? raw[key].trim() : '';
    if (key !== 'message') v[key] = v[key].replace(/[\r\n\t]+/g, ' ');
    if (v[key].length > max) errors[key] = `Keep this under ${max} characters.`;
  }
  if (!v.name) errors.name = 'Add your name.';
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(v.email)) errors.email = 'Check the email address.';
  if (v.message.length < 10) errors.message = 'Write a little more, so I can help.';
  if (Object.keys(errors).length) return say(422, { errors });

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error('Contact form is missing RESEND_API_KEY, CONTACT_TO or CONTACT_FROM');
    return say(503, { error: 'The form is not connected yet.' });
  }

  // The same letter sent twice (double click, retry) reaches the inbox once.
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(v)));
  const key = Buffer.from(hash).toString('hex');
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': `contact/${key}` },
      body: JSON.stringify({
        from: CONTACT_FROM, to: [CONTACT_TO], reply_to: v.email,
        subject: `${v.topic || 'Hello'}: ${v.name}`,
        text: `${v.message}\n\n${v.name}\n${v.email}\n\nSent from the contact form on your portfolio. Reply to answer them directly.`,
      }),
    });
    if (res.ok) return say(200, { ok: true });
    console.error('Resend refused the email', res.status, (await res.text()).slice(0, 300));
  } catch (e) { console.error('Resend could not be reached', e.name); }
  return say(502, { error: 'The letter did not go out.' });
}
