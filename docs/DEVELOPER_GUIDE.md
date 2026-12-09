# Hybrid CMS Developer Guide

## Ownership and data flow

This is the upstream Hybrid CMS guide. For the Pondrich section list, local port and asset handover, see the [project README](../README.md).

`src/cms/engine` contains the Payload Global factory, access rules, media storage configuration, and reusable field builders. `src/editor` contains rendering controls and accepts a site renderer and typed actions. `src/site` contains the site schema, actual design, and how each visible control maps to a property. A client deployment runs one site with one active versioned Global. Create a separate deployment for each client.

Payload stores the published Global and version history. Public reads request the published version and reject unpublished Globals. Draft reads and every visual mutation check the Payload session. Site writes use Payload validation, document locking, and an optimistic revision check. If an administrator gets a stale-version message, reload the latest version before reapplying edits.

The registry accepts named text, textarea, email, number, checkbox, select, single Media uploads, named groups, and arrays. Nested groups and arrays may contain registered fields. It walks those definitions to normalize visual writes and find media referenced by a visible, published section. A Media record is immutable through the dashboard. Replace an image by choosing an existing file there or by uploading a new file. A discarded upload remains in the library.

## Register and render a custom section

Add a new registration to `src/site/schema.ts`. A registration becomes a dashboard tab. Passing colors as the fourth argument adds the standard visibility, background, and text fields.

```ts
const callout = registerComponent('callout', 'Callout', [
  plainText('heading', 65),
  plainText('buttonLabel', 32),
  linkField('buttonHref'),
  imageField('photo', false),
], { background: '#f1edf9', foreground: '#27213a' })

export const website = defineWebsite('website', 'Website content', [
  navigation, hero, details, callout,
])
```

Run `npm run generate` so `SiteContent` picks up the registered tab. Build your visual design in `src/site/components/Callout.tsx`. The callbacks below tell the editor how to assign a value to its in-memory draft.

```tsx
import { safeHref } from '@/cms/engine/values'
import { MediaImage } from '@/editor/MediaImage'
import type { Editing } from '@/editor/types'
import type { SiteContent } from '../content'

export function Callout({ content, editing }: {
  content: SiteContent
  editing?: Editing<SiteContent>
}) {
  const callout = content.callout
  if (!callout.visible && !editing) return null

  return <section className="relative p-8"
    style={{ background: callout.background, color: callout.foreground }}>
    {editing?.section({ label: 'Callout', select: (site) => site.callout })}
    <h2>{editing ? editing.text({
      label: 'Callout heading', value: callout.heading,
      change: (draft, value) => { draft.callout.heading = value },
    }) : callout.heading}</h2>

    {editing ? editing.image({
      label: 'Callout photo', value: callout.photo,
      change: (draft, value) => { draft.callout.photo = value },
    }) : <MediaImage image={callout.photo} />}

    {editing ? <div>
      {editing.text({
        label: 'Callout button label', value: callout.buttonLabel,
        change: (draft, value) => { draft.callout.buttonLabel = value },
      })}
      {editing.text({
        label: 'Callout button URL', value: callout.buttonHref, display: 'Edit destination',
        change: (draft, value) => { draft.callout.buttonHref = value },
      })}
    </div> : <a href={safeHref(callout.buttonHref)}>{callout.buttonLabel}</a>}
  </section>
}
```

Import `Callout` in `SitePage.tsx` and add `<Callout content={content} editing={editing} />` where it belongs. This one composition renders on both the public and editing routes. Put client interactivity such as sliders or mobile menus in their own React components. Keep server-only modules and data retrieval out of any site component rendered by `VisualSite.tsx`.

Add a dashboard value for every required field in the new tab and publish it. On an existing site, populate required new fields as part of an approved data migration or in a maintenance release before switching traffic to the new renderer. Use an optional field with a safe renderer fallback when new content will arrive later.

```sh
npm run db:migration -- add_callout
npm run db:migrate
npm run typecheck
npm run build
```

### Navigation, colors, and validation

A navigation link uses the same field pair as a button. Register `plainText('linkLabel', 35)` and `linkField('linkHref')` in a navigation tab. Render the label inside your anchor and pass the destination through `safeHref`. In visual editing mode, render label and destination separately, as shown for the campaign CTA in `Hero.tsx`. The helper permits a site-relative path, a page anchor, or an HTTPS URL.

A section’s settings button edits `visible`, `background`, and `foreground`. Keep the visibility rule in the shared renderer, so the public page and preview omit hidden sections. For an extra design property, register `colorField('accent', '#493b8f')`, bind it with `editing.text` or your own client-side color control, and use that value only where the design requires it. Payload accepts six-digit hex colors and rejects free-form style markup.

For repeatable items, use a Payload array of named fields and render the rows in your component. Use `minRows` and `maxRows` when a design needs fixed bounds. For numeric values, supply a Payload number validator and bind the value with `editing.number`. The optional `format` callback formats the value in the page while the editor accepts a raw number. Text helpers enforce required and maximum length, and the Global validates drafts as well as publications.

## Connect a different coded site

1. Keep the Global slug `website` and replace the registrations in `src/site/schema.ts`. Use one stable tab key per component.
2. Replace the sample page composition and CSS with your design. Render every bound section from `SiteContent` and pass the optional `editing` prop through where needed.
3. Update the optional seed and page title. Seed on an empty installation, or set the initial values in the dashboard.
4. Run `npm run generate` for the types and Payload import map. Generate and review a migration for every schema change. Never point a client installation at the restaurant demo database.
5. Test the public page and each editor in separate guest and authenticated sessions. For more routes, reuse the relevant portions of the same content Global or design an additional versioned resource with explicit access rules.

## Deploy a client

Provision a dedicated PostgreSQL database and restricted database role. Supply a unique Payload secret and set `APP_URL` to the canonical HTTPS origin. Give the app a persistent, writable, absolute `MEDIA_DIR` outside any web-server document root. Serve media through Payload so that its access rules still apply. The default local-disk setup is suited to a single app instance. If you add replicas, give them a shared storage backend that preserves the media read policy.

```sh
npm ci
npm run db:migrate
npm run seed   # Optional on a new installation
npm run build
npm start -- --hostname 127.0.0.1
```

Run migrations once per release and take a backup first. Configure the HTTPS proxy to preserve the host and permit request bodies of at least 6 MB. Restrict initial access to the operator, create the first administrator, then open the site to visitors. Provision a Payload email adapter before offering email password recovery on a production deployment. The default Payload development email adapter logs emails, so restrict access to application logs.

Use an independent Compose project name and Postgres port for each client you run locally. On a shared PostgreSQL service, give each client a separate database and least-privilege role. Store client credentials in the hosting platform’s secret manager. Never package a local `.env`, database dump, or client upload in source control.

## Backup and restoration

Back up the database, uploaded media, and the source release together. Keep a separate protected copy of the runtime configuration in a secrets manager or encrypted backup. Keep backups outside the checkout. Pick a retention and recovery policy with the client. Quiesce CMS writes while taking the database and media snapshots so they describe the same content.

Configure PostgreSQL service entries named `client_cms` and `client_cms_restore` in the operator’s private `~/.pg_service.conf`. Use a protected PostgreSQL password file or your host’s database authentication. The restore service must point to an empty database under a separate name. Set the paths below to your client’s persistent media parent and off-repo backup destination.

```sh
umask 077
BACKUP_DIR=/secure/backups/client-cms-YYYY-MM-DD
MEDIA_DIR=/srv/client-cms/uploads
mkdir -p "$BACKUP_DIR"
PGSERVICE=client_cms pg_dump --format=custom --file="$BACKUP_DIR/postgres.dump"
tar -czf "$BACKUP_DIR/media.tar.gz" -C "$(dirname "$MEDIA_DIR")" "$(basename "$MEDIA_DIR")"
git rev-parse HEAD > "$BACKUP_DIR/source-commit.txt"
(cd "$BACKUP_DIR" && shasum -a 256 postgres.dump media.tar.gz > SHA256SUMS)
```

Restore into isolated destinations first. Restore the source release recorded in `source-commit.txt` and use its migrations for later upgrades. Keep a copy of the old deployment until the restored site passes checks.

```sh
(cd "$BACKUP_DIR" && shasum -a 256 -c SHA256SUMS)
PGSERVICE=client_cms_restore pg_restore --exit-on-error --no-owner --no-acl "$BACKUP_DIR/postgres.dump"
RESTORE_ROOT=/srv/client-cms-restore
mkdir -p "$RESTORE_ROOT"
tar -xzf "$BACKUP_DIR/media.tar.gz" -C "$RESTORE_ROOT"
```

Set the restored app’s `DATABASE_URL` and `MEDIA_DIR` to those isolated destinations and its `APP_URL` to the test origin. Check the public text and images, log in, open a draft, and confirm version history. Cut over only after verifying the restored app. Treat database backups as sensitive because they include user records, password hashes, and draft content.

## Client handover

- Give the client the production URL, dashboard URL, and visual editor URL. Have them create a named account or provide a password setup link through the configured recovery flow.
- Demonstrate a draft, guest visibility, publishing, image replacement, and recovering a prior version. Explain the difference between discarding browser changes and resetting a saved draft.
- Provide repository and hosting access through individual accounts. Transfer domain and service ownership as agreed, and revoke any temporary access.
- Record who owns hosting, email recovery, updates, backups, and restoration. Leave the launch commit, migration state, and date of the latest verified restore.
