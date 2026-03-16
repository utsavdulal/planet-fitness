# Planet Fitness - Full Stack MERN Application

A complete gym management and membership platform built with React, Node.js, Express, and MongoDB.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + HTTP-only Cookies
- **HTTP Client**: Axios

## Project Structure

```
planet-fitness/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   └── assets/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                 # Node.js backend
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│   ├── routes/v1/
│   ├── utils/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## Local Setup

### Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file with your variables
cp .env.development .env

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## Environment Variables

### Server (.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/planet-fitness
JWT_SECRET=your_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Client (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

## Features

- **User Authentication**: Register, Login, Logout with JWT
- **Membership Plans**: Browse and manage fitness plans
- **Member Management**: Admin dashboard for member management
- **Reviews & Ratings**: Members can review the gym
- **Contact Form**: Customer inquiries
- **Admin Panel**: Full admin controls
- **Protected Routes**: Role-based access control

## Development Phases

1. **Phase 1**: Project scaffolding and setup
2. **Phase 2**: Backend foundation (DB, config, utilities)
3. **Phase 3**: Authentication system (backend)
4. **Phase 4**: Frontend foundation (setup and infrastructure)
5. **Phase 5**: Frontend authentication (UI and integration)
6. **Phase 6**: Core features (Plans, Members, Reviews, Contacts)
7. **Phase 7**: Testing suite
8. **Phase 8**: Deployment

## API Documentation

### Base URL
`http://localhost:5000/api/v1`

### Auth Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user
- `GET /auth/me` - Get current user

## Deployment

For complete deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

### Quick Deployment Steps

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Deploy Backend (Render)**
   - Create account at [Render](https://render.com)
   - Connect GitHub repository
   - Deploy with environment variables configured

3. **Deploy Frontend (Vercel)**
   - Create account at [Vercel](https://vercel.app)
   - Import GitHub repository
   - Set `VITE_API_BASE_URL` to your Render backend URL

4. **Setup Database (MongoDB Atlas)**
   - Create cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Get connection string
   - Set `MONGODB_URI` in backend environment variables

### Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] MongoDB Atlas cluster created
- [ ] Backend deployed to Render/Railway
- [ ] Frontend deployed to Vercel
- [ ] Environment variables configured
- [ ] Health checks passing
- [ ] End-to-end testing completed

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup guide with troubleshooting.

## Testing

Run tests on backend:

```bash
cd server
npm test
```

Tests include:
- ✅ **60 test cases** across 4 test suites
- ✅ Authentication (register, login, refresh, logout)
- ✅ Protected routes and authorization
- ✅ Core features (Plans, Reviews, Contacts)
- ✅ Input validation
- ✅ Error handling

### Test Suites

- **auth.test.js**: 17 tests for authentication
- **plans.test.js**: 15 tests for membership plans
- **reviews.test.js**: 15 tests for gym reviews
- **contacts.test.js**: 13 tests for contact form

### Docker Support

Run entire stack with Docker:

```bash
docker-compose up
```

This starts:
- MongoDB on port 27017
- Backend on port 5000
- Frontend on port 5173

## License

MIT
This creates all tables and seeds:
- 3 membership plans (Basic, Pro, Elite)
- Admin account
- Sample reviews

### 4. Start Server
```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

Server runs at: **http://localhost:3000**

---

## 🔐 Default Admin Login

| Field    | Value                              |
|----------|------------------------------------|
| URL      | http://localhost:3000/admin.html   |
| Email    | admin@planetfitnessitahari.com     |
| Password | Admin@PFI2024                      |

> ⚠️ **Change these in your `.env` file before deploying!**

---

## 🌐 Pages & Features

### Public Website (`/`)
- **Hero** — Animated hero with particle effects & floating badges
- **Announcement Bar** — Dismissible info bar (editable from admin)
- **About** — Gym info, location highlights, feature cards
- **Programs** — 6 fitness programs (Strength, Boxing, Yoga, HIIT, Cycling, Functional)
- **Reviews** — Real Google reviews + dynamic form to submit new ones
- **Pricing** — 3 membership tiers (Basic Rs2,500 / Pro Rs4,500 / Elite Rs7,500)
- **Contact** — Message form → saved to database
- **Footer** — Links, social media (Facebook, Instagram)

### Admin Dashboard (`/admin.html`)
- **Login** — JWT-secured admin login
- **Dashboard** — Stats (members, messages, reviews), plan breakdown chart, recent messages
- **Members** — Full member list with search, edit plan/status/expiry
- **Messages** — All contact form submissions with status tracking (unread/read/replied)
- **Reviews** — Approve/reject member reviews before they go live
- **Subscriptions** — Add membership subscriptions for members
- **Announcements** — Post banners shown on the public site

### API Endpoints

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| POST   | /api/auth/register          | Create member account        |
| POST   | /api/auth/login             | Login → JWT token            |
| GET    | /api/auth/me                | Get current user             |
| GET    | /api/reviews                | Get approved reviews         |
| POST   | /api/reviews                | Submit review (auth required)|
| POST   | /api/contact                | Submit contact form          |
| GET    | /api/plans                  | Get membership plans         |
| GET    | /api/admin/stats            | Dashboard stats (admin)      |
| GET    | /api/admin/members          | All members (admin)          |
| PUT    | /api/admin/members/:id      | Update member (admin)        |
| GET    | /api/admin/contacts         | All messages (admin)         |
| PUT    | /api/admin/contacts/:id     | Update contact status (admin)|
| GET    | /api/admin/reviews          | All reviews (admin)          |
| PUT    | /api/admin/reviews/:id      | Approve/reject review (admin)|
| POST   | /api/admin/subscriptions    | Add subscription (admin)     |
| GET    | /api/admin/announcements    | Get announcements            |
| POST   | /api/admin/announcements    | Create announcement (admin)  |

---

## 🔧 Tech Stack

| Layer    | Technology          |
|----------|---------------------|
| Backend  | Node.js + Express   |
| Database | SQLite (better-sqlite3) |
| Auth     | JWT (jsonwebtoken)  |
| Security | Helmet, CORS, Rate Limiting |
| Frontend | Vanilla HTML/CSS/JS |
| Fonts    | Barlow Condensed + Barlow (Google Fonts) |

---

## 🌍 Deploying to Production

### Railway / Render / Heroku
1. Push code to GitHub
2. Connect to Railway/Render
3. Set environment variables from `.env.example`
4. Deploy — the server starts automatically with `npm start`

### VPS (Ubuntu)
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone/upload project
cd /var/www/planet-fitness
npm install
cp .env.example .env && nano .env

# Initialize DB
node database/init.js

# Use PM2 for process management
npm install -g pm2
pm2 start backend/server.js --name planet-fitness
pm2 save && pm2 startup
```

### Nginx Reverse Proxy (optional)
```nginx
server {
    listen 80;
    server_name yourdomainname.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 📞 Gym Contact Details

| Field       | Value                                          |
|-------------|------------------------------------------------|
| Name        | Planet Fitness Itahari                         |
| Address     | West Line RCT Market, 3rd Floor, Cloth House   |
| City        | Itahari 56705                                  |
| Phone       | 980-4388210                                    |
| Facebook    | facebook.com/planetfitnessitahari              |
| Instagram   | @planet_fitness_itahari                        |
| Google Maps | M77F+2P Itahari                                |
| Rating      | 4.3 ⭐ (43 reviews)                            |
| Hours       | Mon–Sat: Opens 5 AM · Sunday: Closed           |
