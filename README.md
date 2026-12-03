# Glaze & Gloss by Pooja

Private home nail studio website for **Puja Gyaba Lama** in **Mellieħa, Malta**.

## Pages
- `index.html`: Editorial landing page (hero, lookbook + lightbox, 5 campaign films/reels, interactive Launch/Regular Mellieħa price list & live estimator, studio standards + Puja portrait, WhatsApp/DM booking).
- `care.html`: Aftercare, appointment preparation, hygiene & contraindications, and studio booking policies.

## Switching WhatsApp Number for Go-Live
Update `35677106777` in:
- `app.js` (`STUDIO_WHATSAPP_NUMBER`)
- `index.html` (footer WhatsApp link and booking fallback links)
- `care.html` (WhatsApp CTA and footer link)

## Moving to Vercel Later
This repository is ready for zero-config static deployment on Vercel:
1. Open your Vercel dashboard and click **Add New → Project**.
2. Import this GitHub repository (`glaze-and-gloss-by-pooja`).
3. Leave Framework Preset as **Other** (no build command needed, root directory `.`) and click **Deploy**.
4. Connect your custom domain under **Settings → Domains**.
