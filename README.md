# Pondrich Clothing

Pondrich is a mobile-first showroom site for the Samana menswear brand. It uses the [Hybrid CMS Starter](https://github.com/sahilbhardwaj037037-sys/hybrid-cms-starter) at commit `598a8dd` as its foundation, with a separate PostgreSQL database, media directory and Pondrich schema migration.

## Run locally

Use Node.js 24.22.3 or a compatible version from `package.json`, npm and PostgreSQL. The bundled Docker Compose service provides PostgreSQL on local port 55432. An existing PostgreSQL server also works with a new, empty Pondrich database and its own role.

```sh
npm ci
cp .env.example .env
chmod 600 .env
openssl rand -hex 32
openssl rand -hex 32
```

Set the first generated value as `PAYLOAD_SECRET`. For Compose, set the second as `POSTGRES_PASSWORD` and put the same database password in `DATABASE_URL`. If you use your own PostgreSQL server, set its connection URL and skip the Compose command. Keep `APP_URL` equal to the browser origin without a trailing slash.

```sh
docker compose up -d db
npm run db:migrate
npm run seed
npm run dev -- --port 3002
```

- [Public presentation](http://localhost:3002/)
- [Payload dashboard](http://localhost:3002/admin)
- [Visual editor](http://localhost:3002/edit)

The seed publishes the presentation once on an empty installation. Running it again preserves existing website content. Open the dashboard to create the first administrator on a fresh database.

## Edit the website

Open **Website content** in Payload. Each tab controls a section of the landing page. Use the dashboard to add, remove and reorder slides, announcements, products, gallery photographs and films within their lists. Keep between three and four slides and four and six feature products. The fixed section sequence follows the approved layout.

| Dashboard tab | What to edit |
| --- | --- |
| Brand and navigation | Name, tagline, logo, Instagram, verified WhatsApp number, channel visibility, message templates, navigation labels, brand colors, heading font and social preview metadata |
| Campaign slideshow | Slide photographs, headings, button labels and URLs, and horizontal and vertical focal points from 0 to 100 |
| Announcement strip | Scrolling messages |
| Featured collection | Products, primary cover images, mixed image and video galleries, optional product IDs and URLs, per-product ordering visibility, and the styling-concept notice |
| Showroom and map | Showroom photo and copy, address, verified Google Maps directions URL, and optional Google Maps embed URL |
| Pondrich in Motion | Film order, titles, device uploads, Instagram or direct video URLs, optional posters and WebVTT captions |
| Footer | Complete landscape artwork, copy and contact text |

For direct edits, open **Visual editor** from the dashboard or visit `/edit` after signing in. Click the text or photo to edit it, or open a section's settings to adjust its visibility and colors. Replace a photograph by uploading it with alternative text. The dashboard also lets you select an existing upload. Use the dashboard for list structure, brand settings and fields without an inline control.

**Preview** applies your current edits and visibility settings. **Save draft** stores changes without publishing them. **Publish** makes them public. **Reset draft** copies the live version into the saved draft. The dashboard stores version history. Uploads and versions persist through application restarts when PostgreSQL and the upload directory persist.

Enter only a verified international business number using digits and the country code. Enter a verified directions link and, when available, the `src` URL from Google Maps **Share → Embed a map**. When replacing temporary media with approved content, clear its illustration flag. Ordering enquiries for concept products ask whether Pondrich carries something similar.

### Social ordering

Under **Brand and navigation**, enter the official Instagram profile and the verified WhatsApp number, then set the channel switches and message templates. Put `{productName}` in each template. Optional `{productId}` and `{productUrl}` tokens can go on separate lines. Those lines disappear when a product has no corresponding value. Use **Featured collection** to configure these values or hide either action for a particular product.

WhatsApp opens a [click-to-chat link](https://faq.whatsapp.com/5913398998672934) with the message filled in. Instagram copies the message for pasting and opens [Meta’s ig.me link](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links) on supported mobile browsers. Other browsers open the profile. The same profile remains available as a fallback. If clipboard access is denied, the enquiry text is available to copy manually.

### Product media galleries

Open **Website content → Featured collection** and expand a product. Set **Primary cover image** for the card thumbnail. Add rows under **Product media gallery**, then select **Image** or **Video** for each row. Use Upload new or select a library file, then preview the image or play the selected video in the form before saving the product. Video posters are optional. Use the dashboard row controls to reorder and remove entries or choose a replacement file.

Previously saved image rows and primary covers carry over automatically. Removing a row removes it from the collection. The original file remains in the library for older publication versions. Quick view opens at the cover when it is part of the gallery and loads each additional item only when selected.

### Film sources

Under **Pondrich in Motion**, open a film row and choose **Upload video** for a device file or **Instagram video URL** for a public, embeddable Reel or video post. Existing **Direct video URL** entries keep working. For device uploads choose MP4 (H.264 recommended) or WebM up to 50 MB. A 9:16 frame and MP4 fast start help mobile playback. Posters are optional for every source. To remove one, clear the poster relation from its row in the dashboard. For spoken content in uploaded or direct films, add a WebVTT captions URL.

A custom poster fills the portrait card. When a poster is absent, Pondrich attempts the [official Instagram visual embed](https://developers.facebook.com/documentation/instagram-platform/oembed) as the card becomes visible. Visitors can also tap **Load preview**. Only one live preview is mounted. **Watch on Instagram** stays available, including for previews that fail or time out. Meta no longer provides standalone oEmbed thumbnails and controls which public posts can be embedded and whether they can play in the embed. Native films keep the storefront’s muted autoplay and offscreen pause.

Upload JPEG, PNG, WebP and AVIF images up to 5 MB to Media. Uploaded Motion and product videos use the same persistent media volume in its `films/` subdirectory. PostgreSQL stores the references, CMS settings and versions. Bundled demonstration films remain in `public/editorial/`.

## Prepare a deployment

For the hosted setup, use the [Netlify Free and Supabase Free deployment guide](docs/NETLIFY_SUPABASE.md). It covers environment variables, backup, restoration, private storage and production verification. The live URL and admin URL can be recorded here after the first verified release.

Use a Node.js host or container with PostgreSQL and a persistent, writable volume for `MEDIA_DIR`. The website, both editing interfaces and the media permission checks run in the same Next.js application. Set the production HTTPS origin as `APP_URL` and store the database credentials and Payload secret in the host's secret manager.

```sh
npm ci
npm run db:migrate
npm run seed
npm run build
npm start -- --hostname 0.0.0.0 --port 3002
```

Run migrations once per release. Create the first administrator before opening a fresh deployment to visitors. Allow multipart request bodies of at least 55 MB at the reverse proxy for film uploads. Hosts with smaller body limits need a compatible upload backend or can use direct film URLs. Back up the database and uploads together. The inherited setup uses local media storage for a single app instance. Multiple instances need shared storage that preserves the media access rules. Configure an email adapter if production administrators need password recovery. See the [developer guide](docs/DEVELOPER_GUIDE.md) for operational details.

## Project structure

- `src/site/components/` contains the public and visual-editor section components.
- `src/site/schema.ts` registers fields and settings through the starter's registry.
- `src/cms/` contains the inherited authentication, draft and publication workflow, Pondrich migrations, and presentation seed.
- `src/editor/` contains the inherited inline editing interface.
- `assets/` preserves the supplied originals. `public/brand/` contains optimized brand artwork. `public/editorial/` contains the presentation media used by the seed.
- `public/fonts/` contains Cormorant Garamond and DM Sans with their SIL Open Font License notices.

## Temporary content and missing launch assets

| Item | Presentation state |
| --- | --- |
| Brand artwork | Header and favicon use the supplied silver-to-taupe logo reference. The footer shows the complete supplied landscape emblem. |
| Campaign and featured products | AI-generated concept photography. Replace the three campaign images and four sample products with approved brand photography and real collection details. |
| Showroom photograph | AI-generated interior concept. Replace it with an actual Pondrich showroom photograph. |
| Address and Google Maps | Samana, Punjab is shown from the brief. The street address, map pin and directions URL still need verification. |
| WhatsApp and contact | The business number and any additional contact information still need verification. |
| Motion | The three temporary silent portrait clips animate generated stills. Replace them and their posters with authorized Pondrich films. |
| Instagram | Links to the official profile supplied in the brief. |

The concept photography and motion studies were produced for this project. Product price, stock, shipping and transaction features are outside the presentation's scope.
