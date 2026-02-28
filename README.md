# TaskFlow

A real-time collaborative task management app built with the MERN stack and Socket.io. Drag and drop tasks across columns, collaborate with your team live, and track progress across multiple boards.

## Live Demo
🔗 [taskflow.vercel.app](https://taskflow.vercel.app)

## Features

- JWT-based user authentication
- Create and manage multiple boards
- Drag and drop tasks between columns in real time
- Task priorities, due dates, and tags
- Live collaboration via Socket.io — changes sync instantly across all connected users
- Clean responsive UI

## Tech Stack

**Frontend:** React, Redux Toolkit, Tailwind CSS, Socket.io-client, @hello-pangea/dnd  
**Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.io  
**Auth:** JWT + bcrypt  
**Deploy:** Vercel (frontend) + Render (backend) + MongoDB Atlas (database)

## Getting Started (Local)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in your `.env`:
```
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=any_random_secret_string
PORT=5000
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Fill in your `.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

```bash
npm run dev
```

App will be running at `http://localhost:5173`

---

## Deploy to Production (Free)

### Step 1 — MongoDB Atlas
1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas) → create free cluster
2. Create a database user and get your connection string
3. Whitelist `0.0.0.0/0` in Network Access

### Step 2 — Deploy Backend on Render
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service → connect your repo
3. Set Root Directory to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables:
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = any random secret
   - `CLIENT_URL` = your Vercel URL (add after Step 3)
   - `PORT` = 5000
7. Deploy — note your Render URL (e.g. `https://taskflow-api.onrender.com`)

### Step 3 — Deploy Frontend on Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → import your repo
2. Set Root Directory to `frontend`
3. Add environment variables:
   - `VITE_API_URL` = `https://your-render-url.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://your-render-url.onrender.com`
4. Deploy — note your Vercel URL
5. Go back to Render and update `CLIENT_URL` to your Vercel URL

Done! Your app is live. 🎉

---

## Project Structure

```
taskflow/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── pages/
        ├── socket/
        └── store/
```
