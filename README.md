# Jellyfin Reworked

A web client for [Jellyfin](https://jellyfin.org) with [Seerr](https://github.com/seerr-team/seerr) requests built in: one app to find, request and watch movies and shows.

I built it for my friends and me, on my own server.

## Why

- **A nicer place to watch our movies.** Better UI/UX than the default web client, with few screens and large artwork.
- **One app instead of two.** One search covers both the library and what can be requested.
- **Learn Solid 2.0** on a real project.
- **Learn streaming.** I had never worked on a video service, so this is where I apply my software engineering knowledge to one.

## Not a community project

This is a personal project, and it only covers my use case. It is a separate client, not a fork of Jellyfin, and I don't plan to promote it to the Jellyfin community. For something supported, use the [official clients](https://jellyfin.org/downloads/).

## Architecture

```
Browser ──► Caddy ──► /            app (static client + server functions) ──► Seerr
                  └─► /jellyfin/*  Jellyfin (API, images, video)
```

**Keep Jellyfin and Seerr, replace only the UI.** Jellyfin handles the library, users and transcoding; Seerr handles requests and talks to Radarr/Sonarr. Both run unmodified, so other clients keep working and there is no database to maintain here. Replacing more of the stack may be a next step, not a goal today.

**Video never goes through the app server.** The browser calls Jellyfin directly, on the same origin through the proxy. The app sends a device profile, and Jellyfin answers with direct play or a transcoded stream (HLS, played with `hls.js` where needed).

**Seerr stays behind the server.** Its API key must not reach the browser, so every Seerr call is a server function. It checks the caller's Jellyfin token, takes the user ID from Jellyfin's response rather than from the client, then acts as the matching Seerr user. Users missing from Seerr are imported on first use.

**Client-rendered, no SSR.** Everything is behind a login, so SSR would add complexity for little gain. The Node server only serves the app and its server functions.

**Providers are isolated.** Only `services/` knows the Jellyfin and Seerr APIs. Responses are parsed with Zod into shared domain types, so library and requestable titles use the same components.

```
src/
  domain/      app types, provider-agnostic
  services/    jellyfin/ and seerr/: API calls, mapping to domain types
  lib/         session, queries, shared app logic
  components/  UI
  routes/      pages
  utils/       generic helpers
```

**Stack:** Solid 2.0, Solid Router, Vite, Tailwind CSS, Zod, `@jellyfin/sdk`, `hls.js`.

Full scope, deployment notes and roadmap are in [SPECS.md](SPECS.md).

## Run it locally

Requires Node 24, pnpm and Docker.

```sh
cp .env.example .env
docker compose -f docker-compose.dev.yml up -d
pnpm install
```

1. Set up Jellyfin at `localhost:8096`. Media goes in `dev/media`.
2. Set up Seerr at `localhost:5055`, then copy its API key into `SEERR_API_KEY` in `.env`.
3. Run `pnpm dev` and open `localhost:3000`.

In production, the `Dockerfile` builds the app. It needs a reverse proxy that sends `/jellyfin/*` to Jellyfin with the prefix stripped, and everything else to port 3000.
