# ARAI Digital Flipbook Library

A digital publication library with a React flipbook reader and a Spring Boot API. Administrators can upload PDFs, add optional cover images, and publish or unpublish books. Visitors can browse and read published books or open a PDF locally in their browser.

## Project structure

- `frontend/` — React 18 application built with Vite.
- `backend/` — Spring Boot 3 API using Java 17, Spring Data JPA, Spring Security, JWT, and MySQL.
- `backend/uploads/` — Runtime storage for uploaded PDFs and thumbnails. This directory is intentionally excluded from Git.

## Requirements

- Java 17 or newer
- Maven 3.9 or newer
- Node.js 20 or newer and npm
- MySQL 8 or newer

## Configure the backend

Create a MySQL database and user, then set these environment variables before starting the API:

| Variable | Purpose |
| --- | --- |
| `DB_URL` | JDBC URL for the MySQL database |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Random secret of at least 32 bytes for signing tokens |
| `ADMIN_USERNAME` | Username created for the initial administrator |
| `ADMIN_PASSWORD` | Password created for the initial administrator |
| `APP_UPLOAD_DIR` | Directory for uploaded PDFs and thumbnails (defaults to `./uploads`) |
| `SERVER_PORT` | API port (defaults to `8081`) |
| `FRONTEND_ORIGIN` | Exact frontend origin allowed by CORS (defaults to `http://localhost:5173`) |

`backend/.env.example` documents the variable names. Spring Boot does not load that file automatically; export the variables in your shell or provide them through your deployment's environment configuration. Do not commit real `.env` files or secrets.

Start the API from `backend/`:

```sh
mvn spring-boot:run
```

The API is available at `http://localhost:8081` by default. The initial administrator is created once on startup if the configured username does not already exist.

## Run the frontend

Set `VITE_API_URL` when the API is not at `http://localhost:8081`. For local development, the default works without extra configuration.

From `frontend/`:

```sh
npm ci
npm run dev
```

Vite serves the frontend at `http://localhost:5173` by default.

Create a production frontend bundle with:

```sh
npm run build
```

## API overview

- `POST /api/auth/login` — administrator login; returns a JWT.
- `GET /api/books` — list published books.
- `GET /api/books/{id}` — get a published book.
- `GET /api/books/{id}/pdf` — stream a published PDF, including byte-range requests.
- `GET /api/books/{id}/thumbnail` — retrieve a published book thumbnail.
- `/api/admin/books` — authenticated administration for listing, uploading, editing, publishing, and deleting books.

PDF uploads are limited to 100 MB; optional JPEG, PNG, or WebP thumbnails are limited to 5 MB.

## Deployment notes

For an internet-facing deployment, terminate HTTPS at a reverse proxy such as Nginx or Caddy and proxy requests to the frontend and API. Set `FRONTEND_ORIGIN` to the public HTTPS origin and set the frontend's `VITE_API_URL` to the HTTPS API address (or configure the proxy and frontend to use a same-origin API path). Supply strong unique database, administrator, and JWT credentials through the server environment. Keep MySQL and the application upload directory inaccessible to the public web server.

The current frontend API default points to `http://localhost:8081`, suitable for local development only. Configure it explicitly for production builds.
