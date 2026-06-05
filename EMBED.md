# Woodridge Assistant — embed on woodridge.co.za

## Production URL

**Chat app:** https://woodridge-chat.vercel.app

(API and widget both run on this domain — required for iframe embed.)

---

## Option A — Script embed (recommended)

Paste this **once**, just before `</body>` on every page that should show the chat (or in the site-wide footer template):

```html
<script src="https://woodridge-chat.vercel.app/woodridge-embed.js" async></script>
```

The script loads a compact iframe with the chat widget (bottom-right on desktop, full screen when opened on mobile). The iframe stays small while the chat is closed so it does not block the school site navigation or mega-menu dropdowns.

To place the launcher on the left instead:

```html
<script src="https://woodridge-chat.vercel.app/woodridge-embed.js" async data-position="left"></script>
```

---

## Option B — Manual iframe

If your CMS only allows an HTML block:

```html
<iframe
  id="woodridge-chat-embed"
  src="https://woodridge-chat.vercel.app/"
  title="Woodridge Assistant"
  style="position:fixed;bottom:0;right:0;width:80px;height:80px;border:none;z-index:99999;background:transparent;"
  loading="lazy"
></iframe>
```

Option A handles mobile layout and iframe resizing automatically; Option B is fine for quick tests but will not expand when the chat opens.

---

## Optional — privacy notice (recommended)

Near the footer or on your contact page:

> Conversations with the Woodridge College and Preparatory School assistant may be logged anonymously to help us improve our service. No personal details are required to use the chat.

---

## Pre-launch checklist (developer)

| Item | Status |
|------|--------|
| Vercel deploy from `main` branch | |
| `GEMINI_API_KEY` on Vercel (Production) | |
| `GOOGLE_SHEETS_SPREADSHEET_ID` + Google credentials (Production) | |
| Google Sheet shared with service account | |
| Test message → new row in Sheet | |
| Embed script added to woodridge.co.za | |
| Test chat on live school site (fees, admissions, Afrikaans) | |
| Remove or keep `ANALYTICS_TEST_SECRET` (optional debug only) | |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Chat blank on school site | Confirm script URL is `woodridge-chat.vercel.app` |
| "Cannot connect from this page" | Page must be on `woodridge.co.za` or use iframe (Option A/B) |
| Chat works on Vercel URL but not school site | Redeploy after adding `vercel.json` frame headers; clear cache |
| No rows in Google Sheet | Check Vercel env vars + redeploy |
| School menu dropdowns stop working | Redeploy latest embed script — old versions used a large invisible iframe that blocked clicks |

---

## Test without touching the school site

Open https://woodridge-chat.vercel.app directly — same widget as embed.
