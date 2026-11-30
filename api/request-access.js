// Vercel serverless function: receives the "Request a free trial" form,
// emails the details to the team and sends the requester a confirmation.
// Needs these environment variables in Vercel (Project > Settings > Environment Variables):
//   RESEND_API_KEY  - your Resend API key
//   CONTACT_EMAIL   - where requests go, e.g. hello@edencleanops.co.uk
//   FROM_EMAIL      - a sender on your verified Resend domain,
//                     e.g. "Eden Clean Ops <hello@mail.edencleanops.co.uk>"

import { teamEmail, confirmationEmail } from '../lib/emails.js';

const TEAM_SIZES = ['Just me', '2 to 5', '6 to 15', '16 or more'];

function clean(value, max) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
}

async function sendEmail(payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method not allowed');
  }

  const body = req.body || {};
  const fail = (code, detail) => {
    console.error(`[request-access] ${code}:`, detail);
    return res.redirect(303, `/request-access?error=${code}`);
  };

  // Honeypot: real people never fill this in. Pretend it worked.
  if (body.website) return res.redirect(303, '/thanks');

  const name = clean(body.name, 120);
  const business = clean(body.business, 160);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const team = clean(body.team, 40);
  const current = String(body.current ?? '').trim().slice(0, 2000);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const missing = [!name && 'name', !business && 'business', !emailOk && 'email', !TEAM_SIZES.includes(team) && 'team'].filter(Boolean);
  if (missing.length) return fail('details', { missing, contentType: req.headers['content-type'], bodyType: typeof req.body });

  const { RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL } = process.env;
  const unset = [!RESEND_API_KEY && 'RESEND_API_KEY', !CONTACT_EMAIL && 'CONTACT_EMAIL', !FROM_EMAIL && 'FROM_EMAIL'].filter(Boolean);
  if (unset.length) return fail('setup', { unset });

  const rows = [
    ['Name', name],
    ['Business', business],
    ['Email', email],
    ['Phone', phone || 'Not given'],
    ['Cleaners', team],
    ['Manages bookings with', current || 'Not given'],
  ];

  try {
    // 1. Tell the team. Replying goes straight to the requester.
    await sendEmail({ from: FROM_EMAIL, to: [CONTACT_EMAIL], reply_to: email, ...teamEmail({ rows, name, email, business }) });

    // 2. Confirm to the requester. Failure here shouldn't lose the request.
    try {
      await sendEmail({ from: FROM_EMAIL, to: [email], reply_to: CONTACT_EMAIL, ...confirmationEmail({ name, business }) });
    } catch (err) {
      console.error('[request-access] confirmation failed:', err.message);
    }

    return res.redirect(303, '/thanks');
  } catch (err) {
    return fail('send', err.message);
  }
}
