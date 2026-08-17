# Retro Car Racing - Full Stack Game

A complete production-level 2D automobile racing game built using HTML5 Canvas for the game engine, and a Node.js/Express/MongoDB backend for authentication and global high scores.

## Project Structure
- `client/` ── Contains the frontend HTML, CSS, JavaScript, and Assets.
- `server/` ── Contains the Node server, Express API routes, middlewares, models, and controllers.

## Features

- **🎮 Smooth Gameplay:** High-performance Canvas rendering (60 FPS) with dynamic obstacle generation and progressive difficulty scaling.
- **🚗 Premium Aesthetic:** Retrowave/synthwave 80s neon designs featuring dynamically generated pixel-art glowing cars and a seamless scrolling perspective highway.
- **🔊 Retro Sound Effects:** In-engine synthetically generated Web Audio engine hums, crash hits, and score pings. 
- **🔐 User Authentication:** Full JWT-based login and registration system, encrypted passwords via bcrypt.
- **🏆 Global Leaderboard:** Persistent database-driven score tracking for the top 10 best globally.
- **📱 Responsive UI:** Adapts to the browser viewport and incorporates neat glassmorphism pop-ups.

## Tech Stack

**Frontend:** HTML5, CSS3, Vanilla JS Canvas API, Web Audio API
**Backend:** Node.js, Express.js
**Database:** MongoDB, Mongoose
**Authentication:** JSON Web Tokens (JWT), bcryptjs

## Prerequisites

- Node.js installed (v16+)
- MongoDB running locally at `mongodb://localhost:27017` (OR you can replace the `MONGO_URI` in `server/.env` with an instance from MongoDB Atlas).

## Installation & Local Execution

### 1. Launch Backend Server

Ensure you are inside the server directory:
```bash
cd server
npm install
node server.js
```
The Express APIs will automatically launch on `http://localhost:5000` and attempt to dial the database. A "MongoDB Connected" log will appear upon successful connection.

### 2. Launch Client Interface

Open the frontend simply by dragging `client/index.html` into Google Chrome, Edge, Safari, or Firefox. 
*(Optional/Recommended: Run it via a local development web server, such as Live Server in VS Code).*

## How to Play

1. From the Start Menu, choose to **Login** or **Register** to log in your session and enable score saving. You can also view the **Leaderboard**.
2. Click **START GAME**.
3. Use the **Left/Right Arrow Keys** or **A / D** keys to steer your vehicle across lanes.
4. Avoid incoming enemy traffic!
5. As your score progresses, your car continuously accelerates, tightening your reaction times.
6. Check the Game Over screen to see your placement and try again to crack the Top Ranks!

## Deployment Guide

### Frontend Deployment (Netlify)
1. Deploy the `client/` folder directly to Netlify or Vercel via dragging and dropping the folder into Netlify Drop.
2. Note: Before deploying to production, point the `API_URL` variable inside `client/js/api.js` to your hosted Render backend (e.g. `https://my-racing-api.onrender.com/api`).

### Backend Deployment (Render / Heroku)
1. Push the repository to GitHub.
2. On Render.com, create a New Web Service linked to the root's `server/` module.
3. Configure the start command as `node server.js`.
4. Add the appropriate Environmental secret mapping for:
   - `MONGO_URI` (from MongoDB Atlas instances)
   - `JWT_SECRET` (A hashed string of your choosing)
   - `PORT` (Usually automatic)
