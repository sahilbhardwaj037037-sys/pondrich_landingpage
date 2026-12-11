# Deploy Pondrich on Netlify and Supabase

Production runs at [Pondrich Clothing](https://pond-rich-clothing.netlify.app), with the [Payload dashboard](https://pond-rich-clothing.netlify.app/admin) and [visual editor](https://pond-rich-clothing.netlify.app/edit).

The application keeps Next.js, Payload authentication, the existing dashboard and visual editor, and all website versions. Netlify runs the OpenNext deployment. Supabase provides PostgreSQL and a private S3-compatible media bucket. There is no separate backend or browser-facing database key.

## Prepare the Free projects

1. Create or select a **Free** Supabase project and a **Free** Netlify team. Keep billing and auto-recharge off. Use the free Netlify subdomain.
2. In Supabase, disable **Data API** and public Auth signups. The app uses direct PostgreSQL connections and Payload users. Its migrations enable row-level security on the CMS tables without anonymous/browser policies and revoke grants from `anon` and `authenticated`. The schema owner is the app's server-side database connection.
3. In Supabase Storage, create a **private** bucket such as `pondrich-media`, set the project upload limit to 50 MB, enable S3 access, and create an S3 key for this dedicated project. Keep the bucket private and leave browser-role storage write policies unset. The app issues short-lived upload requests only to Payload administrators. Test a browser PUT from the exact Netlify origin before launch.
4. Copy the Supabase **Transaction pooler** connection string from Connect for Netlify functions. It works from IPv4 environments and reuses database connections across serverless instances. Use the **Session pooler** connection string for `pg_dump` and `pg_restore`. Download the public root certificate under **Database Settings → SSL configuration** for verified TLS.
5. Use the existing `pond-rich-clothing` Netlify Free project. Its production release workflow runs from GitHub Actions on `main`. Keep production credentials out of branch deploys and deploy previews.

## Private environment

The build and server need these variables in the Production context. On Netlify Free, a CLI deploy can read build settings from a private local environment and use deploy-level secrets for the deployed functions. Set sensitive values using the CLI's masked `--secret-env` option for each deploy. Keep them out of terminal history and build logs. Project-level scope selection is available on paid plans.

| Variable | Value |
| --- | --- |
| `APP_URL` | Exact HTTPS Netlify origin without a trailing slash |
| `DATABASE_URL` | Supabase transaction pooler PostgreSQL connection string on port 6543 with the encoded password and no SSL query parameters |
| `DATABASE_CA_BASE64` | Base64-encoded contents of the Supabase root certificate. Run `openssl base64 -A -in prod-ca-2021.crt`. Payload uses it to verify the pooler's certificate and hostname. |
| `PAYLOAD_SECRET` | An independent random secret of at least 32 characters |
| `S3_ENDPOINT` | Supabase project S3 endpoint ending in `/storage/v1/s3` |
| `S3_REGION` | Region shown under Supabase S3 connection details |
| `S3_BUCKET` | Private bucket name |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Server-only S3 keys |

No variable in this table needs `NEXT_PUBLIC_`. Keep private values out of Git, chat, and screenshots. In the Netlify UI, set `AWS_LAMBDA_JS_RUNTIME` to `nodejs24.x` for a supported function runtime. The bundled `netlify.toml` uses Node 24.22.3 for builds and the production build runs migrations before Next builds. OpenNext owns the SSR routes, including `/admin`, `/edit`, and `/api`. Confirm the function runtime uses a Payload-supported Node release in the first build logs.

For a manual deploy built outside Linux, install the Linux x64 glibc Sharp and libvips optional packages matching the lockfile alongside the local Sharp installation. Next.js traces both Linux packages into the Netlify function. Verify that the function ZIP contains the `.node` and `.so` binaries before publishing.

## Automatic production releases

The **Deploy Pondrich to Netlify** GitHub Actions workflow runs on pushes to `main` and supports re-running a production release from the Actions tab. The `pondrich-production` GitHub environment permits only the `main` branch. It supplies encrypted `NETLIFY_AUTH_TOKEN`, `DATABASE_URL`, `PAYLOAD_SECRET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY`, plus the certificate and non-secret storage settings as environment variables. Use a dedicated Netlify token and replace the GitHub environment secret when it expires. The workflow builds with the existing production migration command, deploys to the existing Netlify project, and checks the homepage and CMS login page.

## Preserve and restore content before going live

Export the source database with `pg_dump --format=custom --schema=public --no-owner --no-acl`. Archive the complete upload directory, including image size variants and the `films/` subdirectory. Record recovery checksums for the database dump and archive. Keep both in private persistent storage and restrict file permissions.

Run `npm run db:media -- /path/to/extracted/uploads` first. It reports source bytes and rejects oversized files. Compare it with the **current** destination Storage quota and usage. Then run the same command with `--apply` using the production S3 variables in a private shell. The command preserves existing objects and verifies the uploaded content against the originals. It uses the same keys that the application resolves for old CMS records.

Restore the dump to the new project's empty Payload tables **before triggering Netlify's first build**. Keep the destination's existing `public` schema and platform tables. Generate the archive's TOC with `pg_restore --list`, omit any entry that creates the `public` schema itself, and restore with that list via `pg_restore --use-list --no-owner --no-acl --single-transaction --exit-on-error` and the target connection. Do not use `--clean` on a hosted database. Then run `npm run db:migrate`. Verify the restored published record, drafts, products, and all expected image and video keys before connecting production traffic.

For the approved reconstruction, set `PONDRICH_BOOTSTRAP_PRESENTATION=true` in the Netlify Production build environment. The build seeds an empty CMS with the bundled designs, the previously published WhatsApp and Maps details, and the three saved Instagram Reel links. The showroom uses the bundled concept photo and retains its concept label. The seed skips populated databases. Remove the flag after the first successful initialization.

Only use `npm run seed` for an explicitly approved new presentation dataset. The source-controlled seed recreates the bundled demo, while an exported database and upload archive preserve later edits. If the recovered database has no administrator, enter `CMS_ADMIN_EMAIL` and `CMS_ADMIN_PASSWORD` in a private process environment and run `npm run admin:create` once. Use a password of at least 16 characters. Remove the temporary variables afterward. Production first-user registration is blocked over HTTP.

## Verify and maintain

- Open the assigned subdomain and `/admin` in a fresh browser, then check `/edit` and guest write denials.
- Save an unpublished text edit, replace an image, upload a small product film, and verify guests cannot access the drafts or their media. Publish a reversible change, then check it from a separate session and after a Netlify redeploy. Restore the original content after testing.
- Test range responses for uploaded videos and the Instagram watch fallback. Verify canonical HTTPS, navigation, Maps, and ordering links without sending an enquiry.
- Upload files directly from the Payload dashboard. Direct storage uploads avoid Netlify's binary function limit. Use compressed WebP or AVIF for photos and short, fast-start H.264 MP4 or WebM clips for video. Use Instagram links when appropriate. Payload downloads use a private access check before redirecting to a signed object URL. Already issued URLs can be used until their 15-minute expiry.
- Netlify Free has 300 credits per month with a hard cap. Supabase Free includes 500 MB of database space, 1 GB of storage, 5 GB of uncached and 5 GB of cached egress, and a 50 MB maximum file size. Check provider dashboards after import and before growing the media library. Free Supabase projects may pause after inactivity. Use **Restore project** in its dashboard, wait for the database and storage to be available, and redeploy from Netlify only if the application needs a new build.

[Netlify Free credit limits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Supabase pricing](https://supabase.com/pricing) · [Supabase S3 compatibility](https://supabase.com/docs/guides/storage/s3/compatibility)
