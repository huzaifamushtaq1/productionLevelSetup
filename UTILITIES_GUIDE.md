# Reusable Code & Utilities Guide

This document covers all the reusable patterns, utilities, and error handling in the Todo API backend.

## 📋 Overview

The codebase follows enterprise-level patterns for maximum reusability and maintainability:

1. **Error Handling** - Standardized custom error classes
2. **Response Formatting** - Unified API response utilities
3. **Constants & Configuration** - Centralized constants for messages and rules
4. **Helper Functions** - Common utility functions
5. **Async Handler** - Error-safe async wrapper middleware
6. **JWT Utilities** - Token management utilities
7. **Validation** - Zod-based schema validation

---

## 🚨 Error Handling

### Custom Error Classes

All errors extend `ApiError` for consistent handling:

```typescript
import {
  ApiError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ConflictError,
  BadRequestError,
  ForbiddenError,
} from '../types/errors';

// Some examples of usage
throw new NotFoundError('User'); // "User not found"
throw new ConflictError('Email already exists');
throw new UnauthorizedError('Invalid credentials');
throw new ValidationError('Invalid input data');
```

**File**: `src/types/errors.ts`

### Global Error Handler

Middleware automatically catches all errors and sends appropriate responses:

```typescript
// Middleware automatically handles:
// - ApiError instances (custom errors)
// - Mongoose validation errors
// - Mongoose duplicate key errors
// - JWT token errors
// - Generic Node errors

// All errors log appropriately and send standardized responses
```

**File**: `src/middleware/errorHandler.ts`

---

## 📤 Response Formatting

### Standardized Response Utilities

```typescript
import {
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendDeleted,
  sendError,
} from '../utils/response';

// Success response (200 OK)
sendSuccess(res, 'Data retrieved', data);

// Created response (201 Created)
sendCreated(res, 'Todo created', todoData);

// Paginated response
sendPaginated(res, 'Todos fetched', todos, {
  total: 100,
  page: 1,
  limit: 10,
});

// Deleted response
sendDeleted(res, 'Todo deleted');

// Error response
sendError(res, 'Something went wrong', 500, 'Error details');
```

**File**: `src/utils/response.ts`

All responses include:

- `success` boolean
- `message` string
- `data` (optional)
- `timestamp` ISO string
- `pagination` (if paginated)

---

## ⚙️ Constants & Configuration

### Centralized Constants

```typescript
import {
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION_RULES,
  PriorityLevel,
  TodoStatus,
  PAGINATION,
} from '../utils/constants';

// HTTP Status codes
HTTP_STATUS.OK; // 200
HTTP_STATUS.CREATED; // 201
HTTP_STATUS.BAD_REQUEST; // 400
HTTP_STATUS.UNAUTHORIZED; // 401
HTTP_STATUS.FORBIDDEN; // 403
HTTP_STATUS.NOT_FOUND; // 404
HTTP_STATUS.CONFLICT; // 409
HTTP_STATUS.INTERNAL_SERVER_ERROR; // 500

// Error messages (standardized)
ERROR_MESSAGES.INVALID_CREDENTIALS;
ERROR_MESSAGES.USER_NOT_FOUND;

// Success messages (standardized)
SUCCESS_MESSAGES.USER_REGISTERED;
SUCCESS_MESSAGES.TODO_CREATED;
SUCCESS_MESSAGES.TODOS_FETCHED;

// Validation rules
VALIDATION_RULES.PASSWORD_MIN_LENGTH; // 8
VALIDATION_RULES.TITLE_MAX_LENGTH; // 200

// Enums
PriorityLevel.LOW;
PriorityLevel.MEDIUM;
PriorityLevel.HIGH;
TodoStatus.PENDING;
TodoStatus.IN_PROGRESS;
TodoStatus.COMPLETED;
```

**File**: `src/utils/constants.ts`

---

## 🔧 Helper Functions

### Common Utilities

```typescript
import {
  isEmpty,
  isValidMongoId,
  isValidEmail,
  safeJsonParse,
  getPaginationParams,
  calculateTotalPages,
  sleep,
  retryWithBackoff,
  formatDate,
  isFutureDate,
  getSecondsDifference,
  deepClone,
  omit,
  pick,
  waitFor,
} from '../utils/helpers';

// Validation
isEmpty(value); // Check if empty
isValidMongoId('507f1f77bcf86cd799439011'); // Validate MongoDB ID
isValidEmail('user@example.com'); // Validate email

// JSON handling
safeJsonParse(jsonString, fallback); // Safe JSON parse

// Pagination
const { page, limit, skip } = getPaginationParams(1, 10);
const totalPages = calculateTotalPages(100, 10);

// Async utilities
await sleep(1000); // Wait 1 second
await retryWithBackoff(fn, 3, 1000); // Retry with exponential backoff
await waitFor(() => condition, 5000); // Wait for condition

// Date utilities
formatDate(new Date()); // Convert to ISO string
isFutureDate('2025-12-31'); // Check if future date
getSecondsDifference(date1, date2); // Get seconds between dates

// Object utilities
deepClone(obj); // Deep clone object
omit(obj, ['field1', 'field2']); // Remove properties
pick(obj, ['field1', 'field2']); // Keep only properties
```

**File**: `src/utils/helpers.ts`

---

## ⏱️ Async Handler (Wrapper)

### Error-Safe Async Middleware

Automatically catches errors from async functions and passes to error handler:

```typescript
import { asyncHandler } from '../middleware/errorHandler';

// In routes
router.post('/register', asyncHandler(validateData(registerSchema)), register);

// In controllers
export const register = asyncHandler(
  async (req: AuthRequest<RegisterRequestBody>, res: Response) => {
    // Any error thrown here is automatically caught
    const user = new User(req.body);
    await user.save();

    sendCreated(res, 'User registered', user);
  },
);
```

**Benefits**:

- No try-catch blocks needed
- Errors automatically passed to error handler
- Logging handled automatically
- Type-safe

**File**: `src/middleware/errorHandler.ts` (also in `src/utils/asyncHandler.ts`)

---

## 🔐 JWT Utilities

### Token Management

```typescript
import {
  generateToken,
  verifyToken,
  extractTokenFromHeader,
  decodeToken,
  isTokenExpired,
  getTokenRemainingTime,
  refreshToken,
} from '../utils/jwt';

// Generate token
const token = generateToken(userId, email);

// Verify token
const payload = verifyToken(token); // Throws if invalid

// Extract from header
const token = extractTokenFromHeader('Bearer token123');

// Check token status
const isExpired = isTokenExpired(token);
const remainingSeconds = getTokenRemainingTime(token);

// Refresh token
const newToken = refreshToken(token);

// Decode without verification (for debugging)
const payload = decodeToken(token);
```

**File**: `src/utils/jwt.ts`

---

## ✅ Validation with Zod

### Schema-Based Validation

```typescript
import {
  registerSchema,
  loginSchema,
  createTodoSchema,
  updateTodoSchema,
  paginationSchema,
  todoIdSchema,
  validateData,
  // Type exports
  RegisterInput,
  LoginInput,
  CreateTodoInput,
} from '../middleware/validation';

// In routes
router.post('/register', asyncHandler(validateData(registerSchema)), register);

// Schemas are reusable and testable
const validData = registerSchema.parse({
  email: 'user@example.com',
  password: 'SecurePass123',
  name: 'John',
});

// Get TypeScript types from schemas
type RegisterInput = z.infer<typeof registerSchema>;
```

**Benefits**:

- Runtime validation
- TypeScript type inference
- Detailed error messages
- Schema reusability
- Single source of truth

**File**: `src/middleware/validation.ts`

---

## 🏗️ Project Structure

```
src/
├── utils/
│   ├── constants.ts          # 📋 HTTP status, messages, rules
│   ├── response.ts           # 📤 Response formatting
│   ├── helpers.ts            # 🔧 Common utilities
│   ├── jwt.ts                # 🔐 Token management
│   └── asyncHandler.ts       # ⏱️  Async wrapping
├── types/
│   ├── index.ts              # 📌 Main types
│   └── errors.ts             # 🚨 Error classes
├── middleware/
│   ├── errorHandler.ts       # 🛡️  Global error handling
│   ├── auth.ts               # 🔓 Authentication
│   └── validation.ts         # ✅ Input validation
├── controllers/
│   ├── authController.ts     # 👤 Auth logic
│   └── todoController.ts     # ✓ Todo logic
├── routes/
│   ├── auth.ts               # /api/auth
│   └── todos.ts              # /api/todos
├── models/
│   ├── User.ts               # 👤 User schema
│   └── Todo.ts               # ✓ Todo schema
├── config/
│   ├── config.ts             # ⚙️  Configuration
│   ├── logger.ts             # 📝 Winston logger
│   └── database.ts           # 🗄️  MongoDB connection
└── index.ts & server.ts      # App entry points
```

---

## 💡 Usage Examples

### Creating a New Endpoint

```typescript
// 1. Define validation schema
export const newResourceSchema = z.object({
  name: z.string().min(1),
  value: z.number().positive(),
});

// 2. Create controller with asyncHandler
export const createResource = asyncHandler(async (req, res) => {
  // Throw custom errors - automatically handled
  if (exists) throw new ConflictError('Resource already exists');

  const resource = new Resource(req.body);
  await resource.save();

  // Use response utilities
  sendCreated(res, 'Resource created', resource);
});

// 3. Use in routes
router.post(
  '/resources',
  asyncHandler(validateData(newResourceSchema)),
  createResource,
);
```

### Pagination Pattern

```typescript
const { page, limit, skip } = getPaginationParams(
  req.query.page,
  req.query.limit,
);

const [items, total] = await Promise.all([
  Model.find().skip(skip).limit(limit),
  Model.countDocuments(),
]);

sendPaginated(res, 'Items fetched', items, {
  total,
  page,
  limit,
});
```

### Error Handling

```typescript
// Throws automatically caught
if (!user) {
  throw new NotFoundError('User');
}

if (user.email === otherEmail) {
  throw new ConflictError('Email already in use');
}

if (!isAuthorized) {
  throw new ForbiddenError('Insufficient permissions');
}

sendSuccess(res, 'Operation successful', data);
```

---

## 🚀 Best Practices

1. **Always use asyncHandler** for async route handlers
2. **Use custom error classes** instead of throwing strings
3. **Leverage response utilities** for consistent formatting
4. **Import constants** instead of hardcoding values
5. **Use helper functions** for common operations
6. **Validate with Zod schemas** at route level
7. **Log important operations** using logger
8. **Use TypeScript** for type safety

---

## 📊 Benefits of This Architecture

| Aspect                   | Benefit                                      |
| ------------------------ | -------------------------------------------- |
| **Error Handling**       | Centralized, consistent, automatic logging   |
| **Response Format**      | Standardized across all endpoints            |
| **Code Reuse**           | Utilities shared across controllers          |
| **Maintainability**      | Changes in one place affect all              |
| **Type Safety**          | Full TypeScript support                      |
| **Testing**              | Utilities easily testable in isolation       |
| **Scalability**          | Easy to add new endpoints following patterns |
| **Developer Experience** | No boilerplate, clear error messages         |

---

This architecture makes the codebase:

- ✅ Production-ready
- ✅ Maintainable
- ✅ Scalable
- ✅ Type-safe
- ✅ Developer-friendly
