import { Router } from 'express';
import {
  createTodo,
  getTodos,
  getTodoById,
  updateTodo,
  deleteTodo,
  getTodoStats,
} from '../controllers/todoController';
import { authMiddleware } from '../middleware/auth';
import {
  createTodoSchema,
  updateTodoSchema,
  todoIdSchema,
  paginationSchema,
  validateData,
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All todo routes require authentication
router.use(authMiddleware);

/**
 * @route POST /todos
 * @description Create a new todo
 * @param {string} title - Todo title (required)
 * @param {string} description - Todo description (optional)
 * @param {string} priority - Priority level: low, medium, high (optional)
 * @param {string} dueDate - Due date in ISO format (optional)
 * @returns {Object} Created todo
 */
router.post(
  '/',
  asyncHandler(validateData(createTodoSchema)),
  createTodo,
);

/**
 * @route GET /todos
 * @description Get all todos for the authenticated user
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Items per page (default: 10, max: 100)
 * @query {string} status - Filter by status: pending, in_progress, completed
 * @returns {Object} Paginated todos
 */
router.get(
  '/',
  asyncHandler(validateData(paginationSchema)),
  getTodos,
);

/**
 * @route GET /todos/stats
 * @description Get todo statistics
 * @returns {Object} Count of todos by status
 */
router.get('/stats/overview', getTodoStats);

/**
 * @route GET /todos/:todoId
 * @description Get a single todo by ID
 * @param {string} todoId - Todo ID
 * @returns {Object} Todo data
 */
router.get(
  '/:todoId',
  asyncHandler(validateData(todoIdSchema)),
  getTodoById,
);

/**
 * @route PATCH /todos/:todoId
 * @description Update a todo
 * @param {string} todoId - Todo ID
 * @param {string} title - Todo title (optional)
 * @param {string} description - Todo description (optional)
 * @param {string} status - Todo status (optional)
 * @param {string} priority - Priority level (optional)
 * @param {string} dueDate - Due date (optional)
 * @returns {Object} Updated todo
 */
router.patch(
  '/:todoId',
  asyncHandler(validateData(todoIdSchema)),
  asyncHandler(validateData(updateTodoSchema)),
  updateTodo,
);

/**
 * @route DELETE /todos/:todoId
 * @description Delete a todo
 * @param {string} todoId - Todo ID
 * @returns {Object} Success message
 */
router.delete(
  '/:todoId',
  asyncHandler(validateData(todoIdSchema)),
  deleteTodo,
);

export default router;
