// Branded HTML emails for the website. Built with tables and inline styles
// so they look right in Gmail, Outlook and Apple Mail.

const C = {
  green: '#28412F',
  cream: '#F7F6F2',
  ink: '#0F1117',
  muted: '#5F615A',
  line: '#E3E2DB',
  gold: '#F2B544',
  soft: '#E4ECE6',
};
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Where the logo is loaded from. Uses the live site's address on Vercel.
export function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'https://www.edencleanops.co.uk';
}

function layout({ preheader, eyebrow, title, body, site }) {
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.cream};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.cream};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td style="background:${C.green};border-radius:20px 20px 0 0;padding:32px 36px 36px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="vertical-align:middle;"><img src="${site}/assets/eden-logo.png" width="96" alt="EDEN" style="display:block;width:96px;height:auto;border:0;"></td>
          <td style="vertical-align:middle;padding:0 0 0 12px;"><div style="width:1px;height:16px;background:#6E8273;"></div></td>
          <td style="vertical-align:middle;padding:0 0 0 12px;font-family:${SANS};font-size:11px;letter-spacing:3px;font-weight:bold;color:${C.cream};">CLEAN&nbsp;OPS</td>
        </tr></table>
        <div style="font-family:${SANS};font-size:12px;letter-spacing:2px;font-weight:bold;color:${C.gold};margin:32px 0 10px;">${escapeHtml(eyebrow)}</div>
        <div style="font-family:${SERIF};font-size:30px;line-height:1.2;color:${C.cream};">${escapeHtml(title)}</div>
      </td></tr>
      <tr><td style="background:#FFFFFF;border:1px solid ${C.line};border-top:0;border-radius:0 0 20px 20px;padding:32px 36px;font-family:${SANS};font-size:16px;line-height:1.6;color:${C.ink};">
        ${body}
      </td></tr>
      <tr><td style="padding:24px 12px;text-align:center;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">
        Eden Clean Ops, the first product from Eden Ops.<br>
        <a href="${site}" style="color:${C.green};">edencleanops.co.uk</a> &middot; <a href="mailto:hello@edencleanops.co.uk" style="color:${C.green};">hello@edencleanops.co.uk</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function button(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px;"><tr>
  <td style="background:${C.green};border-radius:12px;"><a href="${href}" style="display:inline-block;padding:14px 26px;font-family:${SANS};font-size:15px;font-weight:bold;color:${C.cream};text-decoration:none;">${label}</a></td>
</tr></table>`;
}

// Email to the team with the request details.
export function teamEmail({ rows, name, email, business }) {
  const site = siteUrl();
  const table = rows
    .map(
      ([k, v], i) => `<tr>
    <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ''}font-size:14px;color:${C.muted};width:42%;vertical-align:top;">${escapeHtml(k)}</td>
    <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ''}font-size:15px;font-weight:bold;color:${C.ink};vertical-align:top;">${escapeHtml(v)}</td>
  </tr>`
    )
    .join('');
  const subject = `Free trial request: ${business}`;
  const reply = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Your Eden Clean Ops free trial')}`;
  const html = layout({
    site,
    preheader: `${name} from ${business} would like a free trial.`,
    eyebrow: 'NEW FREE TRIAL REQUEST',
    title: business,
    body: `<p style="margin:0 0 20px;">${escapeHtml(name)} has asked for a free trial from the website.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">${table}</table>
${button(reply, `Reply to ${escapeHtml(name.split(' ')[0])}`)}
<p style="margin:16px 0 0;font-size:13px;color:${C.muted};">You can also just reply to this email. It goes straight to ${escapeHtml(email)}.</p>`,
  });
  const text = `New free trial request\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nReply to this email to answer ${name}.`;
  return { subject, html, text };
}

// Confirmation to the person who asked.
export function confirmationEmail({ name, business }) {
  const site = siteUrl();
  const first = name.split(' ')[0];
  const steps = [
    'We get in touch to say hello and answer any questions.',
    'We set up your account and help you bring your customers and cleans across.',
    'You use everything free for 14 days.',
  ]
    .map(
      (s, i) => `<tr>
    <td style="width:40px;vertical-align:top;padding:0 0 14px;"><div style="width:28px;height:28px;line-height:28px;border-radius:14px;background:${C.soft};color:${C.green};text-align:center;font-size:13px;font-weight:bold;">${i + 1}</div></td>
    <td style="vertical-align:top;padding:3px 0 14px;font-size:15px;line-height:1.5;color:#3A3C36;">${s}</td>
  </tr>`
    )
    .join('');
  const subject = 'We got your Eden Clean Ops trial request';
  const html = layout({
    site,
    preheader: `Thanks for your interest. We'll be in touch soon to set up ${business}.`,
    eyebrow: 'REQUEST RECEIVED',
    title: `Thanks, ${first}. We'll be in touch soon.`,
    body: `<p style="margin:0 0 16px;">Hi ${escapeHtml(first)},</p>
<p style="margin:0 0 24px;">Thanks for requesting a free trial of Eden Clean Ops for <strong>${escapeHtml(business)}</strong>. Here's what happens next:</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;">${steps}</table>
<p style="margin:0 0 24px;">Then it's from &pound;25 a month, with everything included.</p>
${button(site, 'See what’s inside')}
<p style="margin:24px 0 0;">Any questions in the meantime, just reply to this email.</p>
<p style="margin:16px 0 0;font-family:${SERIF};font-size:17px;color:${C.green};">The Eden Clean Ops team</p>`,
  });
  const text = `Hi ${first},\n\nThanks for requesting a free trial of Eden Clean Ops for ${business}.\n\nWhat happens next:\n1. We get in touch to say hello and answer any questions.\n2. We set up your account and help you bring your customers and cleans across.\n3. You use everything free for 14 days.\n\nThen it's from £25 a month, with everything included.\n\nAny questions, just reply to this email.\n\nThe Eden Clean Ops team\n${site}`;
  return { subject, html, text };
}
