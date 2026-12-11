## GMF architecture

- Use thin public TanStack route modules with shared GMF editorial components and typed content; this keeps editions consistent without duplicating pages.
- Use a single India flagship homepage and typed shared editorial pages at short public URLs; redirect legacy India paths and omit Swiss event routes to avoid duplicate event surfaces.
- Store expressions of interest privately in Supabase, validate on client and server, and expose requests only through authenticated admin-role functions and RLS; interests never count as confirmed tickets or booth reservations.
- Keep edition dates and lifecycle calculations in the tested GMF content module; this prevents mismatched dates and post-event registration actions.
- Store media as local public asset pointers with provenance; this separates authentic imagery from pending or concept assets.
- Keep distinct principal-organizer and co-organizer tuples in the shared content model, with original logo pointers in a typed manifest consumed by the shared alliance wall; this keeps category order, event metadata and public displays consistent without altering artwork.
- Derive public alliance counts from the institution tuples and render logo areas without a link until an official destination is approved; this prevents stale totals and invented external destinations.

- Use public-domain Natural Earth geometry for the equirectangular collaboration map with geographic coordinate projection; this avoids misleading invented geography.
- Keep India venue media in one shared manifest and gallery, with CDN image sizes and user-controlled silent video; this prevents duplicated files and unintended autoplay across India pages.

- Keep unapproved programme and floor-plan views explicitly provisional: filter empty reviewed agendas and inspect typed inventory without pretending to reserve booths.

- Key private administrator query caches by verified user ID, and derive role grants only through verified identity on the server; account switches must never reuse another user’s private data.
- Site icons and the default share image (public/og-image.png) are generated from the official GMF India emblem; regenerate all sizes together if the emblem changes.
- Header brand: official GMF India logo (local asset `src/assets/gmf-india-logo.asset.json`) with no background tile, with "2027" kept as text.
- Business Connect tables (bc_*) are service-role only; every read/write goes through server functions that verify sign-in plus admin-granted eligibility (bc_eligible), so no contact data or private meetings reach the browser directly.
- Business Connect matching, scheduling and sensitive-sector review rules live in the tested src/lib/business-connect.ts module.
- Participant Business Connect uses scoped bcx styles and dedicated editorial/application components, never administrative layout classes; this isolates the partnering experience without changing shared public pages or private server contracts.
- Registration and sponsorship use shared tested commercial rules, service-only private records, serialized inventory functions and database activation guards; publishing must never activate commercial services or expose pending participants.
- Render organizer logos through one InstitutionLogo component: principal marks use manifest presentation settings, while all co-organizer marks fit the same responsive image box with object-fit contain and aligned captions; this maintains consistent dimensions without distorting artwork or adding per-logo CSS overrides.
- Public availability counts are read server-side with the admin client inside publicInventory only; the inventory table is not readable by visitors directly.
- Exhibitor passes and VIP Lounge rules live in tested src/lib/exhibitor.ts and are enforced by database functions (gmf_assign_exhibitor_pass, gmf_designate_exhibitor_vip, gmf_admin_vip, gmf_verify_credential); VIP access comes only from an active gmf_vip_grants row, never from a registration category, so entrance checks stay server-side and audited.
- Homepage-only presentation lives in home-page.tsx with styles scoped under `.gx-home` / `gx-*` classes (including homepage alliance zone sizes); this keeps the redesign from changing shared components or other pages.
