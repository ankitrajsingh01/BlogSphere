# BlogSphere

BlogSphere is a full-stack blogging platform built with **React**, **Node.js**, **Express**, and **MongoDB**, featuring a rich-text editor, **Google Gemini AI** blog generation, **Google OAuth 2.0**, **Cloudinary** media and PDF attachment uploads, and an interactive author dashboard.

## Contents

- [Live demo](#live-demo)
- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Installation and setup](#installation-and-setup)
- [Project structure](#project-structure)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Live demo

- **Frontend (Vercel):** Replace with your live Vercel URL (e.g. `https://your-blogsphere-app.vercel.app/`)
- **Backend API Health Check (Render):** https://blogsphere-backend-0izu.onrender.com/api/health

## Features

- Create an account with email/password or sign in with **Google OAuth 2.0** (`passport-google-oauth20`) using secure `httpOnly` JWT cookie sessions.
- Write and format articles with a **Tiptap** rich-text editor and render sanitized HTML safely using **DOMPurify**.
- Generate structured blog drafts (~250 words) from a topic and category using **Google Gemini AI** (`@google/genai`).
- Upload a cover image (up to 5 MB), up to 5 gallery images (5 MB each), and up to 5 PDF attachments (10 MB each) via **Multer** and **Cloudinary**, with automatic rollback and cleanup on updates or deletions.
- View PDF attachments inline in the browser or download them via signed Cloudinary streaming URLs.
- Save blogs as **Draft** (private to the author) or publish them as **Published** to the public feed.
- Explore published blogs with category filters, keyword search (title, summary, category), and sorting by latest or popularity (`views`).
- Engage with posts through likes, comments, saved/bookmarked posts, and share links.
- Track writing statistics in the personal **Dashboard** (total blogs, published count, drafts, total likes, total comments, liked/saved posts, and received comments).
- Update your profile details (name and avatar) and set or change your account password.
- Protect user privacy on public endpoints by excluding author and commenter emails from public blog responses.

## How it works

1. **Authentication & Sessions:**
   - When a user signs up, logs in, or completes Google OAuth (`/api/auth/google/callback`), the Express backend signs a 7-day JWT and sets it in an `httpOnly` cookie named `token` (`secure: true` and `sameSite: 'none'` in production).
   - The React frontend uses a shared Axios instance (`frontend/src/api/axios.js`) with `withCredentials: true`, so the browser automatically sends the session cookie to protected routes.

2. **Blog Creation, Media & AI:**
   - `AddBlog.jsx` lets authenticated users draft content manually in Tiptap or call `POST /api/ai/generate` to generate an HTML draft from Gemini AI.
   - Submitting a post sends `multipart/form-data` to `POST /api/blogs` or `PUT /api/blogs/:id`. `uploadBlogFiles` (Multer) validates file formats and sizes in memory, `uploadIncomingBlogFiles` uploads assets to Cloudinary, and Mongoose saves the blog and media references in MongoDB.

3. **Public Feed & Private Access:**
   - `GET /api/blogs` returns only `published` blogs and populates only public author fields (`name` and `avatar`).
   - `GET /api/blogs/:id` increments `views` for published posts; if a post is a `draft`, `optionalProtect` verifies that the requester is the author before returning it.
   - `GET /api/blogs/dashboard/me` aggregates the logged-in user's own blogs, likes, saved posts, and received comments.

## Tech stack

### Frontend
- **React 19** & **Vite**
- **Tailwind CSS v4**
- **React Router v7**
- **Axios**
- **Tiptap** (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`)
- **DOMPurify**
- **Lenis**, **React Toastify**, **React Icons**

### Backend
- **Node.js** & **Express 4**
- **MongoDB** & **Mongoose**
- **JWT (`jsonwebtoken`)** & **bcryptjs**
- **Passport.js** (`passport-google-oauth20`)
- **Multer** & **Cloudinary**
- **Google GenAI SDK (`@google/genai`)**

## Installation and setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas (or local MongoDB instance)
- Cloudinary account
- Google Cloud OAuth 2.0 credentials
- Google Gemini API key

### 1. Clone the repository
```bash
git clone https://github.com/ankitrajsingh01/BlogSphere.git
cd BlogSphere
```

### 2. Setup and run the backend
```bash
cd backend
npm install
npm run dev
```

### 3. Setup and run the frontend
```bash
cd frontend
npm install
npm run dev
```

## Project structure

```text
BlogSphere/
├── backend/
│   ├── config/          # MongoDB, Passport Google OAuth, Multer, Gemini, Cloudinary
│   ├── controllers/     # authController, blogController, blogInteractionController, aiController
│   ├── middleware/      # protect and optionalProtect JWT middleware
│   ├── models/          # User, Blog, Comment schemas
│   ├── routes/          # authRoutes, blogRoutes, aiRoutes
│   ├── utils/           # blogHelpers, blogMedia, cloudinaryUpload
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/         # Axios configuration (VITE_API_URL + withCredentials)
│   │   ├── components/  # Navbar, Header, BlogCard, BlogList, RichTextEditor, etc.
│   │   ├── pages/       # Home, Blog, AddBlog, Dashboard, Profile, Login, Signup
│   │   ├── utils/       # API wrappers and avatar helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vercel.json      # SPA rewrites for React Router on Vercel
│   └── vite.config.js
└── README.md
```

## Environment variables

Create a `.env` file in `backend/`:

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

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:5000
```

## Deployment

- **Backend (Render):**
  - **Root Directory:** `backend`
  - **Build Command:** `npm install`
  - **Start Command:** `npm start`
  - **Health Check Path:** `/api/health`
  - Set `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL without a trailing slash), `GOOGLE_CALLBACK_URL` (`https://<your-render-url>/api/auth/google/callback`), and all secret keys in Render **Environment**.
- **Frontend (Vercel):**
  - **Root Directory:** `frontend`
  - **Framework Preset:** `Vite`
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
  - Set `VITE_API_URL` to your Render backend URL (without a trailing slash). `frontend/vercel.json` handles client-side route refreshes.
- **Google Cloud Console:**
  - Add your Vercel URL under **Authorized JavaScript origins** and `https://<your-render-url>/api/auth/google/callback` under **Authorized redirect URIs**.

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes (`git commit -m "Add your feature"`).
4. Push to the branch (`git push origin feature/your-feature`).
5. Open a Pull Request.

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
