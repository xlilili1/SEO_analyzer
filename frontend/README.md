# SEO Analyzer - Frontend

This is the frontend application for the SEO Analyzer, built with React, TypeScript, and Vite.

## Setup

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Run Development Server**

   ```bash
   npm run dev
   ```

   The app will run at `http://localhost:5173`.

   > Note: Ensure the backend server is running on port 8000 for API requests to work.

## Configuration

The application is configured to proxy API requests to `http://localhost:8000` via `vite.config.ts`.

## Project Structure

- `src/lib/`: Utility libraries (API client, etc.)
- `src/components/`: React components
- `src/App.tsx`: Main application component
