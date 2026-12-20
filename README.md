# BlogSphere

A full-stack blogging platform built with **React**, **Node.js**, **Express**, and **MongoDB**, featuring a rich-text editor, **Google Gemini AI** blog generation, **Google OAuth 2.0**, **Cloudinary** media & PDF attachment handling, and an interactive author dashboard.

---

## Key Features

### 1. Authentication & Privacy
- **Email/Password Auth:** Secure signup and login using `bcryptjs` password hashing and `jsonwebtoken` (JWT).
- **Google OAuth 2.0:** One-click "Continue with Google" powered by `passport-google-oauth20`.
- **HttpOnly Cookie Sessions:** JWTs are stored in `httpOnly` cookies (`secure: true` and `sameSite: 'none'` in production for cross-origin Vercel ↔ Render deployments).
- **Profile & Password Management:** Update display name/avatar and set or change account passwords (including setting a password for Google-created accounts).
- **Privacy & Draft Protection:** Public blog and comment endpoints expose only public author fields (`name`, `avatar`)—never user emails—and draft blogs are accessible only to their author.

### 2. Rich Blog Authoring & AI Assistant
- **Tiptap Rich-Text Editor:** Format headings, alignment, lists, and styled content (`@tiptap/react`), rendered safely on the reader side with `DOMPurify`.
- **AI Content Generation:** Authenticated authors can generate a structured ~250-word HTML blog draft from a topic and category using Google Gemini (`@google/genai`) with automatic fallback across configured models.
- **Draft & Publish Workflow:** Save posts as `draft` to edit privately later or publish directly as `published`.

### 3. Media & PDF Attachments (Cloudinary)
- **Validated Uploads via Multer:**
  - Cover image (`coverImage`, max 1 file, up to **5 MB**, JPG/JPEG/PNG/WEBP/GIF)
  - Gallery images (`images`, up to 5 files, **5 MB** each)
  - PDF attachments (`attachments`, up to 5 files, **10 MB** each)
- **Safe Storage & Cleanup:** Files are uploaded to Cloudinary; if a database save fails, newly uploaded assets are rolled back automatically, and deleting or updating a blog cleans up replaced/removed Cloudinary files.
- **Inline View & Download:** Dedicated streaming endpoint (`/api/blogs/:id/attachments/:index`) serves PDFs inline or as downloads using signed Cloudinary URLs.

### 4. Discovery, Engagement & Author Dashboard
- **Explore & Search:** Filter published blogs by category, search by title/summary/category, and sort by latest or most popular (`views`).
- **Reader Interactions:** Like/unlike posts, save/bookmark posts, post comments, and share articles.
- **Author Dashboard:** View aggregated stats (total blogs, published count, draft count, total likes, total comments), manage your blogs (edit/delete), and review received comments, liked posts, and saved posts.

---

## How It Works

### Architecture Overview
```text
React + Vite (Vercel)  ──(Axios + HttpOnly Cookies)──▶  Express API (Render)
                                                            ├── MongoDB Atlas (Users, Blogs, Comments)
                                                            ├── Cloudinary (Images & PDF Attachments)
                                                            ├── Google OAuth 2.0 (Passport)
                                                            └── Google Gemini AI (@google/genai)
```

1. **Authentication Flow:**
   - On email/password login or Google OAuth callback (`/api/auth/google/callback`), the backend signs a 7-day JWT and sets it as an `httpOnly` cookie named `token`.
   - The frontend Axios client (`frontend/src/api/axios.js`) sends `withCredentials: true` on every request, so the browser automatically attaches the session cookie to protected endpoints (`protect` middleware).
2. **Blog Publishing & Media Lifecycle:**
   - Creating or updating a blog sends `multipart/form-data` from `AddBlog.jsx` to `POST /api/blogs` or `PUT /api/blogs/:id`.
   - `uploadBlogFiles` (Multer) validates file types and sizes in memory, `uploadIncomingBlogFiles` uploads media to Cloudinary, and Mongoose stores the post metadata and public IDs in MongoDB.
3. **Public Feed vs. Private Dashboard:**
   - Public endpoints (`GET /api/blogs`) return only `published` posts and populate only `name` and `avatar` for authors and commenters.
   - `GET /api/blogs/:id` increments `views` for published posts; if a post is a `draft`, `optionalProtect` verifies that the requester is the post's author before returning it for editing.
   - `GET /api/blogs/dashboard/me` aggregates the logged-in user's published/draft posts, likes, saved posts, and received comments.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Tiptap, DOMPurify, Lenis, React Toastify, React Icons
- **Backend:** Node.js (ESM), Express 4, MongoDB & Mongoose, Passport (`passport-google-oauth20`), JWT, bcryptjs, Multer, Cloudinary SDK, Google GenAI SDK (`@google/genai`)
- **Hosting:** Vercel (Frontend) + Render (Backend) + MongoDB Atlas (Database)

---

## Project Structure

```text
BlogSphere/
├── backend/
│   ├── config/          # DB connection, Passport Google strategy, Multer, Gemini, Cloudinary
│   ├── controllers/     # Auth, Blog CRUD, Interactions, AI generation
│   ├── middleware/      # JWT protect & optionalProtect middleware
│   ├── models/          # Mongoose schemas (User, Blog, Comment)
│   ├── routes/          # /api/auth, /api/blogs, /api/ai
│   ├── utils/           # Blog helpers, media lifecycle & Cloudinary upload helpers
│   └── server.js        # Express app entry point & CORS/health setup
└── frontend/
    ├── src/
    │   ├── api/         # Axios instance (VITE_API_URL + withCredentials)
    │   ├── components/  # Navbar, Header, BlogCard, BlogList, RichTextEditor, etc.
    │   ├── pages/       # Home, Blog, AddBlog, Dashboard, Profile, Login, Signup
    │   └── utils/       # API helper functions & avatar helpers
    └── vercel.json      # SPA rewrite rules for React Router on Vercel
```

---

## API Endpoints

| Prefix | Method & Route | Auth | Description |
| --- | --- | --- | --- |
| Health | `GET /api/health` | Public | Service health check |
| Auth | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout` | Public | Account registration, login, and cookie logout |
| Auth | `GET /api/auth/google`, `GET /api/auth/google/callback` | Public | Google OAuth 2.0 flow |
| Auth | `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password` | Protected | Current user session, profile update, password update |
| Blogs | `GET /api/blogs` | Public | List published blogs (supports `category`, `q`, `sort=popular`) |
| Blogs | `GET /api/blogs/:id` | Public / Optional | Get single published blog (or own draft), increments views |
| Blogs | `GET /api/blogs/:id/attachments/:index` | Public | Stream or download (`?download=1`) PDF attachment |
| Blogs | `POST /api/blogs`, `PUT /api/blogs/:id`, `DELETE /api/blogs/:id` | Protected | Create, update (owner), or delete (owner) a blog |
| Interactions | `GET /api/blogs/dashboard/me` | Protected | Author stats, own posts, liked/saved posts, received comments |
| Interactions | `POST /api/blogs/:id/like`, `POST /api/blogs/:id/save`, `POST /api/blogs/:id/comments` | Protected | Toggle like, toggle bookmark, or add a comment |
| AI | `POST /api/ai/generate` | Protected | Generate HTML blog content from `topic` and `category` |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas (or local MongoDB)
- Cloudinary account
- Google Cloud OAuth 2.0 credentials
- Google Gemini API key

### 1. Backend Setup
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
GEMINI_API_KEY=your_gemini_api_key
```
Run the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```
Run the frontend:
```bash
npm run dev
```

---

## Deployment

- **Backend (Render):**
  - Root Directory: `backend` | Build: `npm install` | Start: `npm start` | Health Check: `/api/health`
  - Set `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL without trailing `/`), and `GOOGLE_CALLBACK_URL` (`https://<render-url>/api/auth/google/callback`).
- **Frontend (Vercel):**
  - Root Directory: `frontend` | Framework: `Vite` | Build: `npm run build` | Output: `dist`
  - Set `VITE_API_URL` to your Render backend URL (without trailing `/`).
  - `frontend/vercel.json` handles SPA route rewrites to `/index.html`.
- **Google Cloud Console:**
  - Add your Vercel URL to **Authorized JavaScript origins** and `https://<render-url>/api/auth/google/callback` to **Authorized redirect URIs**.
