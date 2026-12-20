# Jellyfin Reworked — Project Specs

## Goal

A simple, clean web client for Jellyfin, with requests for new movies and series built in.

- Jellyfin server unchanged
- Seerr used as a headless request engine (the app never shows its UI)
- Jellyfin and Seerr stay publicly reachable for other clients (mobile/TV apps, Seerr UI); this app is one more web client
- Classic Jellyfin web UI kept for admin

## Scope

**In:** web only (responsive, PWA), Movies + Shows libraries, playback, library search, requests, library refresh for admins.

**Out:** native apps, music / live TV / other library types, admin dashboard, request approval UI, 4K / quality profile selection, notifications, i18n (English only), reimplementing Seerr's logic.

## Stack

SolidJS 2.0 · `@solidjs/vite-plugin` start mode (Vite) · `@solidjs/router` 2.x · Tailwind CSS · `@jellyfin/sdk` · `hls.js` · Docker Compose

- Target: Jellyfin 12.x (`@jellyfin/sdk` 1.x; 0.x is for 10.x servers)
- Start mode with `ssr: false`: client-rendered app + server for `"use server"` functions
- Data loading: Solid 2.0 built-in async; TanStack Query v6 only if caching needs grow

## Architecture

```
                    Caddy (app domain, path routing)
Browser ──────────►   /            → app        (Solid start mode)
                      /jellyfin/*  → jellyfin   (prefix stripped; API, images, streams)
                                         │
              ┌──── Docker network ──────┴──────────────────┐
              │  app ──► seerr:5055      (server-side only) │
              │  app ──► jellyfin:8096   (token validation) │
              │  seerr ──► jellyfin, radarr, sonarr         │
              └─────────────────────────────────────────────┘

Other clients (mobile/TV apps, Seerr UI) keep their own public proxy rules.
```

- The browser calls Jellyfin directly, through the proxy and on the same origin. Streams never go through the Node server.
- The app only reaches Seerr through `"use server"` functions; the browser never calls Seerr directly, even though Seerr is public for other clients.
- **Security:** each Seerr server function validates the caller's Jellyfin token (`GET /Users/Me`, internal URL) and uses the user ID from that response, never one from the client. Then it calls Seerr with the API key + `X-Api-User` for the linked Seerr user. The API key stays server-side.
- **Seerr users:** if the Jellyfin user has no linked Seerr user, the server function imports them (`POST /api/v1/user/import-from-jellyfin`) on first use.
- **Approvals:** none in the app. Seerr's default permissions include Auto-Approve, so imported users inherit it.
- **Matching:** Jellyfin and Seerr items are matched on the TMDB ID (`ProviderIds.Tmdb` ↔ `tmdbId`).

## Code structure

```
src/
  domain/      app types (zod schemas), provider-agnostic
  services/    one folder per provider (jellyfin/, seerr/): SDK/HTTP, zod mapping to domain, errors → ServiceError
  lib/         app layer shared across features: session, router queries, composed queries, hooks
  utils/       generic helpers with no app knowledge (formatting, shuffle, notices…), no domain/services/lib imports
  components/  UI, depends on domain + lib + utils only; helpers used by a single feature live in its folder
    ui/        generic building blocks (buttons, carousel, modal, tabs…), no domain/lib imports
  routes/      pages
```

- Only `services/` imports provider SDKs/HTTP clients; each provider exposes its public API from `index.ts` (`import * as jellyfin from '…/services/jellyfin'`)
- Provider responses are parsed with zod schemas that transform into domain types; components never see provider shapes

## Configuration

```
VITE_JELLYFIN_PUBLIC_URL=/jellyfin            # build time
JELLYFIN_INTERNAL_URL=http://host.docker.internal:8096
SEERR_INTERNAL_URL=http://seerr:5055
SEERR_API_KEY=
```

## Deployment

The app joins the existing NAS compose stack (Synology), next to Jellyfin, Seerr and the *arr services.

- `jellyfin-reworked`: built from this repo (`build:` on the NAS, or `docker buildx --platform linux/amd64`), on `servarrnetwork` with a static IP
- `jellyfin-reworked-proxy`: Caddy, published on `8098`. `/jellyfin/*` → Jellyfin with the prefix stripped (`handle_path`), everything else → `app:3000`
- Jellyfin runs with `network_mode: host`, so the app and Caddy reach it through `host.docker.internal:8096` (`extra_hosts: host-gateway`; fall back to the NAS LAN IP if the firewall blocks it)
- Seerr is reached by container name on `servarrnetwork`
- Jellyfin Base URL stays empty; existing clients are unaffected
- Synology reverse proxy rules (hostname-based, WebSocket headers): Jellyfin and Seerr (kept for other clients), plus the app domain → `8098`

**Local dev:** `docker-compose.dev.yml` runs Jellyfin + Seerr on `localhost:8096` / `5055`; the app runs on the host (`pnpm dev`), and Vite proxies `/jellyfin` to Jellyfin.

## Features

### 1. Auth
Login, Quick Connect, logout, session persistence.

### 2. Home
Continue Watching, Next Up, Latest for each library, my recent requests.

### 3. Libraries
Movies and Shows. Poster grid, sort, infinite scroll.

### 4. Detail pages
Movie, series (seasons + episodes), person.

### 5. Player
**MVP**
- `PlaybackInfo` with a browser device profile → direct play, or HLS when transcoding
- Resume, playback reporting (start / progress / stop)
- Basic controls

**Next**
- Audio / subtitle tracks, quality
- **Skip intro / recap / credits:** Media Segments API (`/MediaSegments/{itemId}`). Segments come from the Intro Skipper plugin on the server.
- **Next episode:** countdown + autoplay when the `Outro` segment starts (fallback: last ~30 s); previous/next buttons in the controls
- Keyboard shortcuts

**Later (not a priority)**
- **ASS/SSA rendering with JASSUB:** for now the server burns ASS/SSA into the video (transcode). Mostly matters for anime, which isn't the main use.
- **Trickplay** (timeline thumbnails): needs trickplay generation enabled per library in Jellyfin, which is off on the current server.

### 6. Search and requests
One search for both (no separate Request page):

- **Search dropdown:** live results under the search bar as you type (debounced). Two groups: "In your library" (Jellyfin, top 5) first, then "Add to your library" (Seerr, top 6), which hides titles already in the library (Jellyfin wins). Requestable titles show a + badge. Keyboard navigation; on phones it opens as a full-screen sheet.
- **Search page:** "See all results" (or Enter) opens `/search` with the same two sections as full grids and infinite scroll.
- **Catalog detail pages:** the same `/movies/[id]`, `/shows/[id]` and `/people/[id]` routes as the library, with `?source=catalog` when the ID is a TMDB ID. Library people open their TMDB person page through `ProviderIds.Tmdb`.
- **Requests:**
  - States: Request · Processing · Partially available · Available (links to the library item) · Failed
  - Movie: one click. Series: season picker.
  - Uses Seerr's default Radarr/Sonarr server and profile (no picker)
  - Partially available series: "Request missing seasons" on the library detail page too
  - **Later (after Seerr):** "Known for" row on person pages. Jellyfin has no popularity data, so use the person's TMDB ID (`ProviderIds.Tmdb`) with Seerr's `/api/v1/person/{id}/combined_credits`, ranked by popularity / vote count. Titles not in the library get the Request action.

**Shared components:** library and requestable content share the same components (`PosterCard`, `PosterGrid`, `MediaRow`, `DetailHero`, `CastList`, `SeasonPicker`, `EpisodeList`). Only `PrimaryAction` differs: Play/Resume vs Request/state. Both sources are mapped to one `MediaItem` view model.

### 7. Admin
Shown only to admins (`Policy.IsAdministrator`), in the user menu:
- Refresh library (`POST /Library/Refresh`)
- Link to the classic Jellyfin dashboard

### 8. Polish
Mobile-first layout, BlurHash placeholders, empty/loading/error states.

- **BlurHash placeholders:** posters, backdrops, thumbs, episodes, people, search rows (`ImageFrame`). Seerr items have no blurhash and use the flat placeholder with a fade-in.
- **Mobile:** safe-area insets (`viewport-fit=cover`), coarse-pointer affordances for hover-only controls, menus as bottom sheets on phones.
- **Visible async state:** anything that can be slow or fail shows it. Shared pieces: notices (`utils/notices.ts`) for failures with no room for inline text (toggles, progress saving), `InlineError` / `SectionError` for local errors, `PagedGrid` for infinite scroll with a local "Couldn't load more · Retry". When Seerr is down, request sections show "Couldn't load requests" and request buttons are disabled.
- **Remaining:** loading skeletons for detail pages (currently blank while loading), empty states for an empty home or library.
- **Later (not a priority):** PWA (manifest, icons, service worker). The service worker must not handle `/jellyfin/*`, server functions, non-GET or Range requests.

## Milestones

| # | Milestone | Difficulty |
|---|---|---|
| 0 | Setup + Docker Compose | Easy |
| 1 | Auth + layout | Easy |
| 2 | Home, libraries, detail pages | Easy |
| 3 | Player MVP | **Hard** |
| 4 | Seerr server functions + requests in search | Medium |
| 5 | Player extras (skip / next episode easy, tracks / quality medium; JASSUB and trickplay deferred) | Medium |
| 6 | Polish | Easy |

## Risks

- **Playback:** device profile, transcode edge cases, ASS/PGS subtitles (burned in by the server until JASSUB is added)
- **Solid 2.0 ecosystem:** recent major version; check third-party Solid libraries support 2.0 before adopting them
- **Seerr ↔ Jellyfin sync delay:** Jellyfin wins when the two disagree
- **Series requests:** partial availability, season selection

## UI principles

Simple, few screens, large artwork, one primary action per screen, dark by default.
