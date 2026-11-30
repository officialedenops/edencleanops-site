// Vercel serverless function: receives the "Request a free trial" form,
// emails the details to the team and sends the requester a confirmation.
// Needs these environment variables in Vercel (Project > Settings > Environment Variables):
//   RESEND_API_KEY  - your Resend API key
//   CONTACT_EMAIL   - where requests go, e.g. hello@edencleanops.co.uk
//   FROM_EMAIL      - a sender on your verified Resend domain,
//                     e.g. "Eden Clean Ops <hello@mail.edencleanops.co.uk>"

const TEAM_SIZES = ['Just me', '2 to 5', '6 to 15', '16 or more'];

function clean(value, max) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
    await sendEmail({
      from: FROM_EMAIL,
      to: [CONTACT_EMAIL],
      reply_to: email,
      subject: `Free trial request: ${business}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html:
        '<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">' +
        rows.map(([k, v]) => `<tr><td style="color:#5F615A">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`).join('') +
        '</table>',
    });

    // 2. Confirm to the requester. Failure here shouldn't lose the request.
    try {
      await sendEmail({
        from: FROM_EMAIL,
        to: [email],
        reply_to: CONTACT_EMAIL,
        subject: 'We got your Eden Clean Ops trial request',
        text:
          `Hi ${name},\n\nThanks for requesting a free trial of Eden Clean Ops for ${business}. ` +
          `We'll be in touch soon to set up your account.\n\n` +
          `Any questions in the meantime, just reply to this email.\n\nThe Eden Clean Ops team`,
        html:
          `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#0F1117;max-width:520px">` +
          `<p>Hi ${escapeHtml(name)},</p>` +
          `<p>Thanks for requesting a free trial of Eden Clean Ops for <strong>${escapeHtml(business)}</strong>. We'll be in touch soon to set up your account.</p>` +
          `<p>Any questions in the meantime, just reply to this email.</p>` +
          `<p style="color:#28412F"><strong>The Eden Clean Ops team</strong></p></div>`,
      });
    } catch (err) {
      console.error('Confirmation email failed', err);
    }

    return res.redirect(303, '/thanks');
  } catch (err) {
    return fail('send', err.message);
  }
}
