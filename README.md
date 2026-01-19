# SEO Analyzer

A comprehensive web application that analyzes URLs for SEO performance, generating technical, on-page, and performance reports with actionable recommendations.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, TailwindCSS
- **Backend:** FastAPI, Python 3.10+
- **Database:** MySQL 8.0
- **Caching/Queue:** Redis

## Prerequisites

- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop)
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.10 or higher)

## Getting Started

### 1. infrastructure Setup

Start the database and redis services using Docker Compose:

```bash
docker-compose up -d
```

This will start MySQL on port 3306 and Redis on port 6379.

### 2. Backend Setup

Navigate to the backend directory and set up the Python environment:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run database migrations (if applicable):

```bash
alembic upgrade head
```

Start the API server:

```bash
uvicorn app.main:app --reload
```

The API will be available at [http://localhost:8000](http://localhost:8000).
Interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Frontend Setup

Open a new terminal, navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be available at [http://localhost:5173](http://localhost:5173).

## Project Structure

- `backend/`: FastAPI application code
- `frontend/`: React application code
- `docker-compose.yml`: Infrastructure configuration
