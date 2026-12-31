# VIBN Admin

A responsive VibN Manila public landing page and event-management dashboard built with React and Vite. The landing page is the default experience; the dashboard remains available at `/?admin#events`.

## Tech stack

- React 19
- Vite 7
- Supabase JavaScript client
- CSS

## Getting started

### Requirements

- Node.js and npm

### Install dependencies

```sh
npm install
```

### Configure environment

Copy `.env.example` to `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

Then set the Supabase project URL and public anon key:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Never put a Supabase `service_role` key in frontend code or a `VITE_` variable. The local `.env.local` file is ignored by Git.

### Run the development server

```sh
npm run dev
```

Vite prints the local URL in the terminal.

## Deploy to GitHub Pages

1. In the repository settings, open **Pages** and set the source to **GitHub Actions**.
2. Push to `main` or run the **Deploy to GitHub Pages** workflow manually from the Actions tab.

The workflow builds the app with the `/vibn-web/` asset base and publishes `dist/`. The public landing page is served at the site root, and the dashboard is available at `/?admin#events` (or `/admin` when using a server with history fallback). Dashboard page navigation remains hash-based, so it works on GitHub Pages without server-side route configuration. Local builds continue to use the root base path.

The catalogue and event form are an interactive preview: catalogue records are in memory, and form submissions are not persisted. No Supabase credentials are required for the Pages preview.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Current status

- The Events catalogue uses in-memory preview data in `src/services/eventCatalogue.js`.
- The Supabase client is configured in `src/lib/supabaseClient.js`; the preview catalogue is not yet connected to a database.
- Other dashboard sections currently show placeholder pages.
- No automated test or lint scripts are configured yet.

## Project structure

```text
src/
  landing/      Public landing page, visuals, fonts, and styles
  components/   Reusable UI components
  hooks/        React hooks for routes and catalogue state
  layouts/      Dashboard layout
  lib/          Supabase client
  pages/        Dashboard pages
  services/     Data access and preview data
  styles/       Global styles
  AdminApp.jsx  Dashboard application
```
