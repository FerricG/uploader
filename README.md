# Uploader Site

A specialized content management interface built to update media assets and structured metadata directly to a remote GitHub repository (`10Unknownboy/love-os-ogg` by default) in a single atomic commit.

## Key Features

* **Slot-Based Media Management:** Assign or bulk-select up to 7 images (`collage.jpg`, `memory1.jpg`–`memory6.jpg`) with live previews and up to 6 audio tracks (`song1.mp3`–`song6.mp3`).
* **Non-Destructive Metadata Updates:** Update song titles, artists, and statistic tiles. Blank fields automatically preserve existing values in `public/files/database/metadata.json`.
* **Atomic Repository Commits:** Uses the GitHub Git Data API to commit all updated files and `metadata.json` in a single atomic commit.
* **Production Hardening:** Validates `GITHUB_PAT`, enforces file type/size limits, supports optional `UPLOAD_SECRET` authentication, and maps GitHub API errors into clear diagnostics.

## Getting Started

### Prerequisites

* Node.js (v20+ recommended)
* A GitHub Personal Access Token (PAT):
  * **Classic PAT:** `repo` scope
  * **Fine-grained PAT:** `Contents: Read and write` permission on the target repository

### Installation

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `GITHUB_PAT` (and optionally `UPLOAD_SECRET`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`).

### Development

Because `/api/upload` is a Vercel Serverless Function, use the Vercel CLI to run both frontend and backend locally:

```bash
npm i -g vercel
vercel dev
```

### Build, Lint, Typecheck & Test

```bash
npm run lint
npm run build
npm test
```

## Troubleshooting `Bad credentials`

If you see `GitHub authentication failed (Bad credentials)`:

1. Verify `GITHUB_PAT` is set in `.env` (local) or **Vercel Project Settings -> Environment Variables** (production), and redeploy after changing Vercel env vars.
2. Ensure the token has not expired or been revoked, and has no extra spaces or surrounding quotes.
3. Confirm the token has `repo` (classic) or `Contents: Read and write` (fine-grained) access to `GITHUB_OWNER/GITHUB_REPO`.
