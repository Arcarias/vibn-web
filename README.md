# VIBN Admin

A responsive event-management dashboard built with React and Vite. The current app provides an Events catalogue preview, status filters, and placeholder sections for other admin areas.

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
  components/   Reusable UI components
  hooks/        React hooks for routes and catalogue state
  layouts/      Dashboard layout
  lib/          Supabase client
  pages/        Dashboard pages
  services/     Data access and preview data
  styles/       Global styles
```
