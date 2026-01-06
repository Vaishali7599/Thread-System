# Thread System (Posts & Nested Comments)

A simple discussion thread system (Reddit/GitHub/Medium-style) with:
- Posts (title, content, created timestamp)
- Comments with unlimited nesting (replies to comments)
- API returns nested comment tree (frontend renders indented)

## Tech stack
- **Backend:** NestJS (Express), MongoDB (Mongoose), TypeScript
- **Frontend:** React (Vite), TypeScript, plain CSS
- **Git-friendly:** sensible structure + .gitignore

---

## Folder structure
- `backend/` — NestJS API
- `frontend/` — React app

---

## Prerequisites
- Node.js 18+ (recommended)
- MongoDB running locally **or** a MongoDB Atlas URI

---

## Backend setup

```bash
cd backend
npm install
```

Create `.env` in `backend/`:

```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/thread_system
CORS_ORIGIN=http://localhost:5173
```

Run:

```bash
npm run start:dev
```

Backend will be on: `http://localhost:3001`

---

## Frontend setup

```bash
cd frontend
npm install
```

Create `.env` in `frontend/`:

```env
VITE_API_URL=http://localhost:3001/api
```

Run:

```bash
npm run dev
```

Frontend will be on: `http://localhost:5173`

---

## API

### Create a post
`POST /api/posts`

Body:
```json
{ "title": "Hello", "content": "First post" }
```

### Get a post
`GET /api/posts/:id`

### Create a comment (top-level or reply)
`POST /api/posts/:postId/comments`

Body (reply is optional):
```json
{ "text": "Nice post!", "parentCommentId": null }
```

### Get comments as a nested tree (default)
`GET /api/posts/:postId/comments`

Response:
```json
[
  {
    "_id": "...",
    "postId": "...",
    "text": "Top level comment",
    "createdAt": "...",
    "parentCommentId": null,
    "replies": [
      { "_id": "...", "text": "Nested reply", "replies": [] }
    ]
  }
]
```

---

## Notes
- This is intentionally minimal (no auth) so you can plug in your own user system later.
- Comments are sorted by `createdAt` ascending to read naturally.
