# Eden Clean Ops website

The marketing site for **edencleanops.co.uk**. It's plain HTML and CSS with no build step, plus one small Vercel function that handles the "Request a free trial" form.

The app itself lives in a separate repo and runs at `app.edencleanops.co.uk`.

## What's in here

| Path | What it is |
| --- | --- |
| `index.html` | Home page |
| `request-access.html` | Free trial request form (served at `/request-access`) |
| `thanks.html` | Shown after the form is sent (`/thanks`) |
| `screens/` | Static copies of the app screens shown inside the phone mockups |
| `assets/eden-logo.png` | EDEN logo (cream, for dark backgrounds) |
| `favicon.svg` | Browser tab icon |
| `api/request-access.js` | Emails each request to you and a confirmation to the requester, via Resend |
| `vercel.json` | Clean URLs and security headers (Vercel redirects edencleanops.co.uk → www) |

## Go live

1. **Create the repo.** On GitHub, create a new repo, for example `officialedenops/edencleanops-site`, and push these files to it.
2. **Import into Vercel.** In Vercel, choose Add New > Project and pick the repo. Leave the framework preset on **Other**, with no build command and no output directory.
3. **Add environment variables.** In Project > Settings > Environment Variables, add these, then redeploy:
   - `RESEND_API_KEY`: a Resend API key with sending access
   - `CONTACT_EMAIL`: where trial requests should go, for example `hello@edencleanops.co.uk`
   - `FROM_EMAIL`: a sender on your verified Resend domain, for example `Eden Clean Ops <hello@mail.edencleanops.co.uk>`
4. **Connect the domain.** In Project > Settings > Domains, add `edencleanops.co.uk` and `www.edencleanops.co.uk`. Add the DNS records Vercel shows you at your domain provider. Leave the existing `app` and `mail` records alone.
5. **Check the inbox.** Make sure `hello@edencleanops.co.uk` can actually receive email. Resend only sends, so set up forwarding or a mailbox for it.
6. **Test it.** Send yourself a request from `/request-access` and check both emails arrive.

## Before launch

- Fill in the footer placeholders in `index.html`: `[YEAR]`, `[COMPANY NAME]` and `[COMPANY NO.]`.
- Make sure `app.edencleanops.co.uk/privacy` and `/terms` exist, or point the footer links somewhere else.
- When self-serve sign-up and billing are ready in the app, change the `/request-access` links in `index.html` to the app's sign-up page.

## Editing

Edit the HTML files directly and push. Vercel redeploys on every push to the main branch.

To preview locally, run `python3 -m http.server 8000` in this folder and open http://localhost:8000. The form needs Vercel to work, so use `vercel dev` or a preview deployment to test it.
