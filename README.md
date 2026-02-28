# Todo API Backend

A production-level Todo API backend built with Node.js, Express, TypeScript, MongoDB, and Docker. Includes JWT authentication, comprehensive error handling, request validation, and logging.

## Features

- ✅ **TypeScript** - Type-safe code
- ✅ **Express.js** - Web framework
- ✅ **MongoDB** - NoSQL database
- ✅ **Mongoose** - MongoDB ODM
- ✅ **JWT Authentication** - Secure authentication
- ✅ **Bcrypt** - Password hashing
- ✅ **Docker & Docker Compose** - Container support
- ✅ **Input Validation** - Express-validator
- ✅ **Error Handling** - Centralized error management
- ✅ **Logging** - Winston logger
- ✅ **CORS** - Cross-origin resource sharing
- ✅ **Security** - Helmet.js, input sanitization
- ✅ **Health Checks** - Server and database monitoring
- ✅ **Pagination** - Todo list pagination
- ✅ **Stats & Analytics** - Todo statistics

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.2
- **Framework**: Express.js 4.18
- **Database**: MongoDB 7.0
- **ODM**: Mongoose 7.5
- **Validation**: Zod 3.22
- **Authentication**: JWT + Bcrypt
- **Logging**: Winston 3.11
- **Container**: Docker & Docker Compose

## Project Structure

```
todo-backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── config.ts     # App configuration
│   │   ├── database.ts   # MongoDB connection
│   │   └── logger.ts     # Winston logger setup
│   ├── controllers/      # Business logic
│   │   ├── authController.ts
│   │   └── todoController.ts
│   ├── middleware/       # Express middleware
│   │   ├── auth.ts       # JWT authentication
│   │   ├── errorHandler.ts # Error handling
│   │   └── validation.ts # Input validation
│   ├── models/          # Mongoose models
│   │   ├── User.ts
│   │   └── Todo.ts
│   ├── routes/          # API routes
│   │   ├── auth.ts
│   │   └── todos.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   ├── index.ts         # Express app setup
│   └── server.ts        # Server startup
├── docker-compose.yml   # Docker services
├── Dockerfile          # Docker build
├── .env.example        # Environment template
├── .env               # Environment variables
├── tsconfig.json      # TypeScript config
├── package.json       # Dependencies
└── README.md         # This file
```

## Prerequisites

- **Local Development**: Node.js 18+, npm/yarn, MongoDB 6+
- **Docker**: Docker Desktop installed and running

## Installation & Setup

### Option 1: Local Development (without Docker)

1. **Clone the repository**

   ```bash
   cd todo-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Setup environment variables**

   ```bash
   cp .env.example .env
   # Edit .env and update values if needed
   ```

4. **Start MongoDB**
   - Install MongoDB locally or use MongoDB Atlas
   - Update MONGODB_URI in `.env` accordingly

5. **Run in development mode**

   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

### Option 2: Docker Setup (Recommended for Production)

1. **Build and start services**

   ```bash
   docker-compose up -d
   ```

   This will:
   - Build the Node.js API image
   - Start MongoDB container
   - Start the API server
   - Create necessary volumes and networks

2. **Check service status**

   ```bash
   docker-compose ps
   docker logs todo_api
   ```

3. **Stop services**

   ```bash
   docker-compose down
   ```

4. **View logs**
   ```bash
   docker-compose logs -f todo-api
   docker-compose logs -f mongo
   ```

## Environment Variables

Create a `.env` file with:

```env
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://todouser:todopass@mongo:27017/todo_db?authSource=admin
MONGODB_USER=todouser
MONGODB_PASSWORD=todopass

# JWT
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRY=7d

# Bcrypt
BCRYPT_ROUNDS=10

# Logging
LOG_LEVEL=debug
```

**⚠️ Important**: Change `JWT_SECRET` in production to a strong random string.

## API Endpoints

### Base URL

```
http://localhost:5000/api
```

### Authentication

#### Register

```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "John Doe"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "65a1234567890abcdef12345",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

#### Login

```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

#### Get Current User

```bash
GET /auth/me
Authorization: Bearer {token}
```

### Todos

All todo endpoints require JWT authentication via `Authorization: Bearer {token}` header.

#### Create Todo

```bash
POST /todos
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high",
  "dueDate": "2024-03-10T10:00:00Z"
}
```

#### Get All Todos

```bash
GET /todos?page=1&limit=10&status=pending
Authorization: Bearer {token}

Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 10, max: 100)
- status: Filter by status (pending, in_progress, completed)
```

#### Get Single Todo

```bash
GET /todos/:todoId
Authorization: Bearer {token}
```

#### Update Todo

```bash
PATCH /todos/:todoId
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Updated title",
  "status": "in_progress",
  "priority": "medium"
}
```

#### Delete Todo

```bash
DELETE /todos/:todoId
Authorization: Bearer {token}
```

#### Get Todo Statistics

```bash
GET /todos/stats/overview
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Stats fetched successfully",
  "data": {
    "total": 10,
    "pending": 5,
    "inProgress": 3,
    "completed": 2
  }
}
```

## Scripts

```bash
# Development
npm run dev          # Run with ts-node

# Production
npm run build        # Build TypeScript to JavaScript
npm start           # Start production server

# Code Quality
npm run lint        # Run ESLint
npm run format      # Format code with Prettier
```

## Error Handling

The API uses centralized error handling with standardized responses:

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (development only)"
}
```

### Common Error Status Codes

- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not Found
- `409` - Conflict (duplicate email)
- `500` - Internal Server Error

## Authentication

- Passwords are hashed using **bcrypt** with 10 salt rounds
- Authentication uses **JWT** tokens
- Tokens expire after **7 days** (configurable)
- Token must be sent in `Authorization: Bearer {token}` header

## Validation with Zod

This project uses **Zod** for TypeScript-first schema validation with compile-time type safety:

### Validation Schemas

All validation is defined using Zod schemas in `src/middleware/validation.ts`:

```typescript
// Example: Register validation
const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number'),
  name: z.string().min(2).max(100),
});
```

### Benefits

- **Type Safety**: Automatic type inference with `z.infer<typeof schema>`
- **Async Validation**: Supports async validators
- **Better Error Messages**: Detailed validation error feedback
- **Compile-time Checking**: TypeScript catches validation issues early
- **Schema Reusability**: Single schema definitions for validation and typing

## Database

### MongoDB Collections

**Users**

```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (hashed),
  name: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Todos**

```javascript
{
  _id: ObjectId,
  userId: ObjectId (indexed),
  title: String (max 200 chars),
  description: String (max 2000 chars),
  status: String (pending, in_progress, completed),
  priority: String (low, medium, high),
  dueDate: Date (optional, must be future date),
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes

- Users: `email` (unique), `_id`
- Todos: `userId`, `status`, compound `(userId, status)`

## Production Deployment

### Pre-deployment Checklist

- [ ] Update JWT_SECRET to a strong random string
- [ ] Set NODE_ENV=production
- [ ] Configure proper MongoDB credentials
- [ ] Set up SSL/TLS certificates
- [ ] Configure environment variables
- [ ] Enable CORS for your frontend domain
- [ ] Set up logging and monitoring
- [ ] Configure backup strategy for MongoDB

### Docker Production Build

```bash
# Build optimized image
docker build -t todo-api:latest .

# Run with production environment
docker run -d \
  --name todo-api \
  --env-file .env.production \
  -p 5000:5000 \
  todo-api:latest
```

### Health Checks

- **Server Health**: `GET /health`
- **API Info**: `GET /api`
- Both endpoints return `200 OK` when healthy

## Security Features

- **Helmet.js** - HTTP headers security
- **CORS** - Cross-origin protection
- **Zod Validation** - TypeScript-first input validation with compile-time type safety
- **Rate Limiting Ready** - Can be added easily
- **JWT Authentication** - Stateless authentication
- **Password Hashing** - Bcrypt with salt rounds
- **MongoDB Injection Prevention** - Via Mongoose validation
- **Non-root Docker User** - Principle of least privilege
- **Environment Secrets** - Sensitive data in .env

## Logging

Logs are written to:

- **Console** - All levels
- **logs/all.log** - All log levels
- **logs/error.log** - Error level only

Log levels: `error`, `warn`, `info`, `http`, `debug`

## Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify network connectivity between containers

### JWT Token Expired

```
{
  "success": false,
  "message": "Token expired",
  "error": "Please login again"
}
```

- Login again to get a new token
- Token expiry is configurable via JWT_EXPIRY

### Validation Errors

```
{
  "success": false,
  "message": "Validation error: [...]"
}
```

- Check request body format
- Ensure all required fields are present
- Verify email format and password requirements

## Performance Tips

- Use pagination for large todo lists
- Filter by status for faster queries
- MongoDB indexes on `userId` and `status` are pre-configured
- Connection pooling is enabled by default
- Response compression can be added with middleware

## Development Tools

### Test the API

```bash
# Using curl
curl -X GET http://localhost:5000/api

# Using Postman/Insomnia
Import the API endpoints documented above
```

### Monitor Logs

```bash
# Real-time logs
docker-compose logs -f todo-api

# JavaScript console in development
npm run dev
```

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or improvements, please create an issue or contact the development team.

---

**Happy coding! 🚀**
