# 📚 Internal Knowledge Base Management System

A full-stack web application that enables contributors to submit knowledge articles and administrators to control publication through an approval workflow. Built with modern web technologies and enterprise-grade security.

---

## 🎯 Project Overview

The Internal Knowledge Base Management System is designed to streamline the creation, review, and publication of knowledge articles within an organization. Contributors can write and submit articles, while administrators have the authority to approve or reject submissions before they become publicly visible.

**Key Features:**
- ✅ Secure user authentication with JWT tokens
- ✅ Role-based access control (CONTRIBUTOR & ADMIN)
- ✅ Article creation and submission workflow
- ✅ Admin approval/rejection system
- ✅ Published articles viewing for approved content
- ✅ Real-time status tracking for article submissions
- ✅ Responsive and modern user interface
- ✅ Complete data persistence with MongoDB

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **Express.js** | Web application framework |
| **MongoDB** | NoSQL database for data persistence |
| **Mongoose** | ODM for MongoDB |
| **JWT (jsonwebtoken)** | Authentication and authorization |
| **bcryptjs** | Password hashing |
| **CORS** | Cross-origin resource sharing |
| **dotenv** | Environment variable management |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI library |
| **React Router DOM** | Client-side routing |
| **Axios** | HTTP client for API calls |
| **Vite** | Build tool and dev server |
| **CSS3** | Modern styling with design system |

---

## 👥 User Roles and Permissions

### CONTRIBUTOR
**Capabilities:**
- ✓ Register and login to the system
- ✓ Create knowledge articles with title and content
- ✓ View own articles and their approval status (PENDING, APPROVED, REJECTED)
- ✓ Access published articles from all contributors

**Restrictions:**
- ✗ Cannot approve or reject articles
- ✗ Cannot view pending articles from other contributors
- ✗ Cannot access admin dashboard

### ADMIN
**Capabilities:**
- ✓ Login to the system
- ✓ Review all submitted articles with PENDING status
- ✓ Approve articles for publication
- ✓ Reject articles that don't meet standards
- ✓ View published articles

**Restrictions:**
- ✗ Cannot create new articles (admin-only role)
- ✗ Cannot access contributor dashboard

---

## 🔌 API Endpoints

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "role": "CONTRIBUTOR" // or "ADMIN"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60d5ec49f1b2c72b8c8e4f1a",
      "email": "user@example.com",
      "role": "CONTRIBUTOR"
    }
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60d5ec49f1b2c72b8c8e4f1a",
      "email": "user@example.com",
      "role": "CONTRIBUTOR"
    }
  }
}
```

---

### Article Endpoints

#### Create Article (CONTRIBUTOR only)
```http
POST /api/articles
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Getting Started with Node.js",
  "content": "Node.js is a JavaScript runtime..."
}

Response: 201 Created
{
  "success": true,
  "message": "Article created successfully. Waiting for admin approval.",
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "title": "Getting Started with Node.js",
    "content": "Node.js is a JavaScript runtime...",
    "author": {...},
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Get My Articles (CONTRIBUTOR only)
```http
GET /api/articles/my-articles
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "title": "Getting Started with Node.js",
      "content": "...",
      "status": "PENDING",
      "author": {...},
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Get Pending Articles (ADMIN only)
```http
GET /api/articles/pending
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "title": "Getting Started with Node.js",
      "content": "...",
      "status": "PENDING",
      "author": {
        "email": "contributor@example.com"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Get Published Articles (All authenticated users)
```http
GET /api/articles/published
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "title": "Getting Started with Node.js",
      "content": "...",
      "status": "APPROVED",
      "author": {...},
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Approve Article (ADMIN only)
```http
PUT /api/articles/:id/approve
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Article approved and published.",
  "data": {...}
}
```

#### Reject Article (ADMIN only)
```http
PUT /api/articles/:id/reject
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Article rejected.",
  "data": {...}
}
```

---

## 🗄️ Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  email: String (required, unique, lowercase),
  password: String (required, hashed with bcrypt),
  role: String (enum: ['CONTRIBUTOR', 'ADMIN'], default: 'CONTRIBUTOR'),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

**Indexes:**
- `email`: unique index for fast lookups and authentication

**Security:**
- Passwords are hashed using bcryptjs with salt rounds = 10
- Password field is excluded from JSON responses

---

### Articles Collection

```javascript
{
  _id: ObjectId,
  title: String (required, max 200 characters),
  content: String (required),
  author: ObjectId (ref: 'User', required),
  status: String (enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING'),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

**Indexes:**
- `{ status: 1, createdAt: -1 }`: Composite index for efficient queries on published/pending articles
- `{ author: 1, createdAt: -1 }`: Composite index for contributor's own articles

**Business Rules:**
- Articles are created with `PENDING` status by default
- Only `APPROVED` articles are visible in the published view
- `REJECTED` and `PENDING` articles are not publicly visible

---

## 📡 Live Deployment Links

> **Note:** This project is designed for local development and testing.

### Local Development URLs

**Backend API:**
- Base URL: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`
- API Documentation: Available via endpoint examples above

**Frontend Application:**
- Development Server: `http://localhost:3000`
- Login: `http://localhost:3000/login`
- Register: `http://localhost:3000/register`

### Deployment Options

To deploy this application to production, consider these platforms:

**Backend Options:**
- [Render](https://render.com/) - Free tier with MongoDB Atlas
- [Railway](https://railway.app/) - Auto-deploy from Git
- [Heroku](https://www.heroku.com/) - Classic PaaS platform
- [DigitalOcean App Platform](https://www.digitalocean.com/products/app-platform)

**Frontend Options:**
- [Vercel](https://vercel.com/) - Optimized for React/Vite
- [Netlify](https://www.netlify.com/) - Static site hosting
- [Cloudflare Pages](https://pages.cloudflare.com/)

**Database:**
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Free tier available

---

## 🚀 Installation and Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd FSDproject
```

### Step 2: Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your settings:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (your secret key)
# - PORT (default: 5000)

# Seed the admin account
npm run seed

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

**Default Admin Credentials:**
- Email: `athena.caleb17@gmail.com`
- Password: `athena`

### Step 3: Frontend Setup
```bash
# Open a new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000` and automatically open in your browser.

### Step 4: Verify Installation
1. Open `http://localhost:3000` in your browser
2. Register a new CONTRIBUTOR account
3. Login with the admin credentials to test approval workflow
4. Create an article as CONTRIBUTOR
5. Approve it as ADMIN
6. View it in Published Articles

---

## 📖 Usage Guide

### For Contributors

1. **Register an Account**
   - Navigate to the registration page
   - Choose "Contributor" as account type
   - Submit the form

2. **Create Articles**
   - Login to your contributor dashboard
   - Fill in the article creation form
   - Submit and wait for admin approval

3. **Track Your Articles**
   - View all your articles with status badges
   - PENDING: Waiting for review
   - APPROVED: Published and visible
   - REJECTED: Not approved for publication

4. **View Published Content**
   - Click "View Published" to see all approved articles

### For Administrators

1. **Login**
   - Use admin credentials
   - Access the admin dashboard

2. **Review Articles**
   - See all pending submissions
   - Read full article content
   - View author information

3. **Approve or Reject**
   - Click ✓ Approve to publish
   - Click ✗ Reject to decline

4. **Monitor Content**
   - View published articles
   - Track approval history

---

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication with 7-day expiration
- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **Role-Based Access Control**: Middleware enforces permissions at API level
- **Protected Routes**: Frontend routes require authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Configuration**: Controlled cross-origin access
- **Environment Variables**: Sensitive data stored securely

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration (both CONTRIBUTOR and ADMIN)
- [ ] User login with valid credentials
- [ ] Login rejection with invalid credentials
- [ ] Article creation as CONTRIBUTOR
- [ ] View own articles with correct status
- [ ] Approve article as ADMIN
- [ ] Reject article as ADMIN
- [ ] Verify approved articles appear in published view
- [ ] Verify rejected articles do NOT appear in published view
- [ ] Test role-based access (CONTRIBUTOR cannot access admin routes)
- [ ] Test JWT authentication on all protected endpoints

---

## 🎨 UI/UX Features

- **Modern Design System**: Consistent color palette and spacing
- **Dark Theme**: Eye-friendly interface with gradient backgrounds
- **Glassmorphism Effects**: Contemporary backdrop blur aesthetics
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Status Badges**: Visual indicators for article states
- **Loading States**: Spinners for async operations
- **Error Handling**: Clear error messages for users
- **Smooth Animations**: Hover effects and transitions

---

## 📁 Project Structure

```
FSDproject/
├── backend/
│   ├── models/
│   │   ├── User.js              # User schema with roles
│   │   └── Article.js           # Article schema with status
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── roleCheck.js         # Role-based authorization
│   ├── routes/
│   │   ├── auth.js              # Authentication endpoints
│   │   └── articles.js          # Article management endpoints
│   ├── scripts/
│   │   └── seedAdmin.js         # Database seeding script
│   ├── .env                     # Environment variables
│   ├── server.js                # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ContributorDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── PublishedArticles.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is created for educational purposes as part of a Full Stack Development assignment.

---

## 👨‍💻 Author

**Assignment ID:** FSD-21  
**Title:** Internal Knowledge Base Management System  
**Duration:** 3 Hours

---

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or start MongoDB service
- Check MONGODB_URI in `.env` file
- Verify network connectivity if using MongoDB Atlas

### JWT Authentication Fails
- Check if JWT_SECRET is set in `.env`
- Clear browser localStorage and login again
- Verify token expiration (7 days default)

### CORS Errors
- Ensure backend is running on port 5000
- Check frontend API base URL in `src/services/api.js`
- Verify CORS is enabled in backend

### Port Already in Use
- Backend: Change PORT in `.env`
- Frontend: Change port in `vite.config.js`

---

## 📞 Support

For issues, questions, or suggestions:
- Open an issue in the repository
- Contact: athena.caleb17@gmail.com

---

**Happy Coding! 🚀**
