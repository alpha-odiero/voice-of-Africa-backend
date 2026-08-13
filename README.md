# 🌍 Voices of Africa — Backend API

The backend API for **Voices of Africa**, a digital storytelling platform designed to give writers and readers a space to share, discover, and engage with stories from across Africa.

The API handles authentication, users, writers, stories, comments, notifications, administration, media uploads, and other platform functionality.

---

## 🚀 Features

* 🔐 User registration and authentication
* 🔑 JWT access and refresh tokens
* 👤 User profile management
* ✍️ Writer access and story creation
* 📝 Create, edit, publish, and delete stories
* 💾 MySQL relational database
* 🖼️ Story cover image uploads
* 💬 Story comments
* ❤️ Story likes and engagement
* 👥 Follow writers and authors
* 🔔 User notifications
* 🔍 Story search and filtering
* 📊 Admin dashboard and analytics
* ⭐ Featured authors
* 📧 Email notifications
* 🛡️ Role-based access control
* 🚦 Rate limiting
* 🪖 Security headers with Helmet
* 🌐 CORS protection
* 📚 Swagger API documentation
* 🏥 API health check
* ❌ Centralized error handling

---

# 🏗️ Tech Stack

| Technology          | Purpose                 |
| ------------------- | ----------------------- |
| Node.js             | JavaScript runtime      |
| Express.js          | Backend framework       |
| MySQL               | Relational database     |
| Prisma / Sequelize  | ORM for database access |
| JWT                 | Authentication          |
| bcrypt              | Password hashing        |
| Cloudinary          | Image storage           |
| Swagger             | API documentation       |
| Resend / Nodemailer | Email delivery          |
| Helmet              | Security headers        |
| CORS                | Cross-origin protection |
| Express Rate Limit  | API rate limiting       |
| dotenv              | Environment variables   |

> **Note:** Keep only the ORM you actually use. If your project uses Prisma, remove Sequelize. If it uses Sequelize, remove Prisma.

---

# 📁 Project Structure

```text
backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── database.js
│   │   ├── cloudinary.js
│   │   └── env.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── story.controller.js
│   │   ├── comment.controller.js
│   │   ├── notification.controller.js
│   │   └── admin.controller.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── error.middleware.js
│   │   ├── upload.middleware.js
│   │   └── rateLimit.middleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Story.js
│   │   ├── Comment.js
│   │   ├── Notification.js
│   │   └── Follow.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── story.routes.js
│   │   ├── comment.routes.js
│   │   ├── notification.routes.js
│   │   └── admin.routes.js
│   │
│   ├── services/
│   │   ├── email.service.js
│   │   ├── notification.service.js
│   │   └── story.service.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   │
│   ├── app.js
│   └── server.js
│
├── prisma/                 # If using Prisma
│   └── schema.prisma
│
├── migrations/             # If using Sequelize migrations
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

# ⚙️ Installation

## 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/voices-of-africa-backend.git
```

Navigate into the project:

```bash
cd voices-of-africa-backend
```

## 2. Install dependencies

```bash
npm install
```

---

# 🗄️ MySQL Database Setup

Create a MySQL database.

```sql
CREATE DATABASE voices_of_africa;
```

You can create the database using:

* MySQL Workbench
* phpMyAdmin
* XAMPP
* Laragon
* MySQL Command Line

The database structure should then be created using your ORM migrations.

---

# 🔧 Environment Variables

Create a `.env` file in the root of the backend project.

```env
# ==========================================
# APPLICATION
# ==========================================

NODE_ENV=development
PORT=4000
API_VERSION=v1


# ==========================================
# DATABASE - MYSQL
# ==========================================

DATABASE_URL="mysql://USERNAME:PASSWORD@localhost:3306/voices_of_africa"


# ==========================================
# JWT AUTHENTICATION
# ==========================================

ACCESS_TOKEN_SECRET=replace_with_a_secure_random_secret_at_least_32_characters
REFRESH_TOKEN_SECRET=replace_with_a_secure_random_secret_at_least_32_characters

ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d


# ==========================================
# FRONTEND
# ==========================================

CLIENT_URL=http://localhost:3000


# ==========================================
# CLOUDINARY
# ==========================================

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret


# ==========================================
# EMAIL
# ==========================================

EMAIL_HOST=your_email_host
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASSWORD=your_email_password
EMAIL_FROM="Voices of Africa"


# ==========================================
# OPTIONAL SERVICES
# ==========================================

REDIS_URL=

SENTRY_DSN=
```

> ⚠️ Never commit your `.env` file to GitHub.

---

# 🧱 Database Schema

The platform uses a relational database structure.

A simplified relationship diagram:

```text
┌──────────────┐
│    USERS     │
├──────────────┤
│ id           │
│ name         │
│ email        │
│ password     │
│ role         │
│ avatar       │
└──────┬───────┘
       │
       │ 1
       │
       │ N
┌──────▼───────┐
│   STORIES    │
├──────────────┤
│ id           │
│ title        │
│ content      │
│ category     │
│ status       │
│ author_id FK │
└──────┬───────┘
       │
       │ 1
       │
       │ N
┌──────▼───────┐
│   COMMENTS   │
├──────────────┤
│ id           │
│ content      │
│ user_id FK   │
│ story_id FK  │
└──────────────┘
```

Other important tables may include:

```text
users
stories
comments
likes
follows
notifications
categories
refresh_tokens
```

---

# 🗃️ Database Migration

## If using Prisma

Generate the Prisma client:

```bash
npx prisma generate
```

Run migrations:

```bash
npx prisma migrate dev
```

For production:

```bash
npx prisma migrate deploy
```

Open the database GUI:

```bash
npx prisma studio
```

---

# ▶️ Running the Application

## Development Mode

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:4000
```

## Production Mode

```bash
npm start
```

---

# ❤️ Health Check

Use the health endpoint to confirm that the API is running correctly.

```http
GET /api/v1/health
```

Example response:

```json
{
  "status": "ok",
  "message": "API is running successfully"
}
```

---

# 📚 API Documentation

Swagger API documentation is available at:

```text
http://localhost:4000/api/v1/docs
```

Swagger allows developers to:

* View available endpoints
* Test API requests
* Inspect request bodies
* Inspect response formats
* Authenticate protected endpoints

---

# 🔐 Authentication

The API uses **JWT authentication**.

Authentication flow:

```text
┌──────────┐
│   User   │
└────┬─────┘
     │
     ▼
 Register / Login
     │
     ▼
┌────────────────┐
│ Password Check │
└───────┬────────┘
        │
        ▼
┌─────────────────────┐
│ Generate JWT Tokens │
└───────┬─────────────┘
        │
        ├── Access Token
        │
        └── Refresh Token
                │
                ▼
         Protected Routes
```

Protected requests should include:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

# 👥 User Roles

The platform supports role-based access control.

## Reader

Readers can:

* Create an account
* Read stories
* Search stories
* Follow writers
* Comment on stories
* Receive notifications
* Manage their profile

---

## Writer

Writers can:

* Create stories
* Edit their own stories
* Publish stories
* Upload story cover images
* Manage their author profile
* Interact with readers

Writers can start writing and publishing without waiting for manual admin approval.

---

## Admin

Administrators can:

* Manage users
* Manage writers
* Manage stories
* Delete inappropriate content
* Feature authors
* View platform statistics
* Send notifications
* Manage platform content
* Update their profile

---

# 📝 Story Endpoints

```http
GET    /api/v1/stories
GET    /api/v1/stories/:id
POST   /api/v1/stories
PATCH  /api/v1/stories/:id
DELETE /api/v1/stories/:id
```

Depending on your implementation, publishing may be handled during story creation or through:

```http
POST /api/v1/stories/:id/publish
```

Example request:

```json
{
  "title": "Between Two Worlds",
  "content": "Your story content goes here...",
  "category": "Lifestyle",
  "status": "published"
}
```

---

# 💬 Comment Endpoints

```http
GET    /api/v1/stories/:id/comments

POST   /api/v1/stories/:id/comments

PATCH  /api/v1/comments/:id

DELETE /api/v1/comments/:id
```

---

# 🔔 Notification Endpoints

```http
GET    /api/v1/notifications

PATCH  /api/v1/notifications/:id/read

PATCH  /api/v1/notifications/read-all
```

Notifications can be triggered when:

* Someone comments on a story
* Someone follows a writer
* An admin creates an announcement
* Important account activity occurs

---

# 🛡️ Security

The backend follows important API security practices.

```text
Client Request
       │
       ▼
┌───────────────┐
│ Rate Limiting │
└───────┬───────┘
        ▼
┌───────────────┐
│ Helmet        │
│ Security      │
│ Headers       │
└───────┬───────┘
        ▼
┌───────────────┐
│ CORS Check    │
└───────┬───────┘
        ▼
┌───────────────┐
│ Authentication│
└───────┬───────┘
        ▼
┌───────────────┐
│ Authorization │
└───────┬───────┘
        ▼
┌───────────────┐
│ Validation    │
└───────┬───────┘
        ▼
┌───────────────┐
│ Controller    │
└───────┬───────┘
        ▼
      MySQL
```

Security measures include:

* Password hashing with bcrypt
* JWT authentication
* Access and refresh tokens
* Role-based authorization
* Rate limiting
* Helmet security headers
* CORS restrictions
* Input validation
* SQL injection protection through ORM/parameterized queries
* Secure environment variables
* Centralized error handling

---

# 🧪 Testing

Run tests with:

```bash
npm test
```

You can test the API using:

* Swagger
* Postman
* Insomnia

---

# 🚀 Deployment

The backend can be deployed to platforms such as Render, Railway, AWS, or a VPS.

Before deployment:

1. Push the backend to GitHub.
2. Create a production MySQL database.
3. Configure environment variables.
4. Run database migrations.
5. Deploy the application.
6. Update the frontend API URL.

Example production configuration:

```env
NODE_ENV=production
PORT=4000

DATABASE_URL="mysql://USERNAME:PASSWORD@HOST:3306/DATABASE_NAME"

ACCESS_TOKEN_SECRET=your_secure_production_secret
REFRESH_TOKEN_SECRET=your_secure_production_secret

CLIENT_URL=https://your-frontend-domain.com
```

After deployment, update the frontend:

```env
NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api/v1
```

---

# 🔄 Recommended Deployment Architecture

```text
                    ┌──────────────────┐
                    │    Frontend      │
                    │     Next.js      │
                    └────────┬─────────┘
                             │
                             │ HTTPS API
                             ▼
                    ┌──────────────────┐
                    │     Backend      │
                    │ Node.js/Express  │
                    └───────┬──────────┘
                            │
             ┌──────────────┼──────────────┐
             ▼              ▼              ▼
      ┌────────────┐ ┌────────────┐ ┌────────────┐
      │   MySQL    │ │ Cloudinary │ │   Email    │
      │  Database  │ │   Storage  │ │  Service   │
      └────────────┘ └────────────┘ └────────────┘
```

---

# 🔄 CI/CD Workflow

A recommended production workflow:

```text
Developer
    │
    ▼
GitHub Repository
    │
    ▼
Install Dependencies
    │
    ▼
Run Tests
    │
    ▼
Run Database Migrations
    │
    ▼
Deploy Backend
    │
    ▼
Health Check
    │
    ▼
Production
```

Example commands:

```bash
npm install
npm run lint
npm test
npm run build
```

If using Prisma:

```bash
npx prisma generate
npx prisma migrate deploy
```

---

# 🐛 Error Handling

The API uses centralized error handling.

Example error response:

```json
{
  "success": false,
  "message": "Story not found"
}
```

Example validation response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

---

# 📈 Future Improvements

* [ ] Advanced story recommendations
* [ ] Full-text search
* [ ] Redis caching
* [ ] Real-time notifications
* [ ] Scheduled publishing
* [ ] Reading history
* [ ] Bookmarks
* [ ] Story analytics
* [ ] Content moderation tools
* [ ] Automated database backups
* [ ] Background job processing
* [ ] Performance monitoring
* [ ] CI/CD with GitHub Actions

---

# 🤝 Contributing

1. Fork the repository.

2. Create a feature branch:

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.

4. Commit your changes:

```bash
git commit -m "feat: add your feature"
```

5. Push your branch:

```bash
git push origin feature/your-feature-name
```

6. Create a Pull Request.

---

# 📄 License

This project is licensed under the **MIT License**.

---

# 👨‍💻 Author

**Alpha Odiero**

Full-Stack Developer | Creative Designer | Software Engineer

---

# 🌍 About Voices of Africa

**Voices of Africa** is a storytelling platform built to give people the freedom to share their experiences, ideas, perspectives, and stories with a wider audience.

> **Every voice matters. Every story deserves to be heard.**

⭐ If you like this project, consider giving the repository a star!
