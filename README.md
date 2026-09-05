# Uploader Site

A specialized content management interface built to update media assets and structured metadata directly to a remote GitHub repository.

This application provides a streamlined dashboard for uploading images, audio files, and customized text inputs. Rather than relying on a traditional database, the backend uses the GitHub API to securely commit these updates directly into the codebase of a companion project (`10Unknownboy/love-os-ogg`).

## Key Features

*   **Media Management:** Upload multiple image and audio files simultaneously. The system automatically structures and names the files to align with the destination repository's expectations.
*   **Structured Metadata:** Update granular details including song titles, artists, and dynamic statistic tiles directly from the interface.
*   **Direct Repository Commits:** Bypasses conventional storage by utilizing the GitHub REST API to securely commit files directly to the `main` branch.
*   **Serverless Infrastructure:** Built on Vercel Serverless Functions, ensuring reliable and scalable API execution without the need to maintain an active backend server.

## Technology Stack

*   **Frontend Library:** React 19
*   **Build Tool:** Vite
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS
*   **Backend Environment:** Vercel Serverless Functions (Node.js)
*   **Multipart Parsing:** Multer
*   **GitHub Integration:** Octokit

## Directory Structure

```text
uploader/
├── api/
│   └── upload.ts       # Serverless function handling uploads and GitHub commits
├── src/
│   ├── App.tsx         # Main application interface and state management
│   ├── index.css       # Tailwind CSS imports and global styles
│   └── main.tsx        # React entry point
├── package.json        # Project metadata and dependencies
└── vite.config.ts      # Vite configuration
```

## Getting Started

### Prerequisites

*   Node.js (LTS version recommended)
*   A GitHub Personal Access Token (PAT) with `repo` permissions to allow file commits.

### Installation

1.  Clone the project repository to your local machine.
2.  Navigate to the project directory and install the required dependencies:

```bash
npm install
```

3.  Configure your environment variables. Create a `.env` file in the root of the project and add your GitHub token:

```env
GITHUB_PAT=your_personal_access_token
```

### Development

To run the frontend development server:

```bash
npm run dev
```

*Important Note: Because the API relies on Vercel Serverless Functions (located in the `api/` directory), using standard `npm run dev` will only start the Vite frontend. To test the upload functionality locally, it is highly recommended to use the Vercel CLI.*

```bash
npm i -g vercel
vercel dev
```

### Production Build

To compile the application for production deployment:

```bash
npm run build
```

## Deployment

The architecture is strictly designed for Vercel. Deploying via the Vercel dashboard or CLI will automatically configure the frontend build and initialize the serverless endpoints within the `api` directory. Ensure your `GITHUB_PAT` is added to the Vercel Environment Variables configuration prior to deployment.
