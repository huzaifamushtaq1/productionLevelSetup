import { Response } from 'express';
import { Todo, TodoStatus, ITodo } from '../models/Todo';
import { AuthRequest } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import { logger } from '../config/logger';
import {
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendDeleted,
} from '../utils/response';
import {
  NotFoundError,
  UnauthorizedError,
} from '../types/errors';
import {
  SUCCESS_MESSAGES,
} from '../utils/constants';
import {
  getPaginationParams,
} from '../utils/helpers';

interface CreateTodoBody {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

interface UpdateTodoBody {
  title?: string;
  description?: string;
  status?: TodoStatus;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

/**
 * Create a new todo
 */
export const createTodo = asyncHandler(
  async (req: AuthRequest<CreateTodoBody>, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { title, description, priority = 'medium', dueDate } = req.body;

    const todo = new Todo({
      userId: req.user.userId,
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
    });

    await todo.save();
    logger.info(`Todo created: ${todo._id} by user: ${req.user.userId}`);

    sendCreated<ITodo>(res, SUCCESS_MESSAGES.TODO_CREATED, todo);
  },
);

/**
 * Get all todos for authenticated user
 */
export const getTodos = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as TodoStatus | undefined;

    const { skip } = getPaginationParams(page, limit);

    // Build filter
    const filter: any = { userId: req.user.userId };
    if (status && Object.values(TodoStatus).includes(status)) {
      filter.status = status;
    }

    // Get total count and paginated results
    const [todos, total] = await Promise.all([
      Todo.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .exec(),
      Todo.countDocuments(filter),
    ]);

    sendPaginated<ITodo>(
      res,
      SUCCESS_MESSAGES.TODOS_FETCHED,
      todos,
      {
        total,
        page,
        limit,
      },
    );
  },
);

/**
 * Get single todo by ID
 */
export const getTodoById = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { todoId } = req.params;
    const todo = await Todo.findOne({
      _id: todoId,
      userId: req.user.userId,
    });

    if (!todo) {
      throw new NotFoundError('Todo');
    }

    sendSuccess<ITodo>(res, SUCCESS_MESSAGES.TODO_FETCHED, todo);
  },
);

/**
 * Update a todo
 */
export const updateTodo = asyncHandler(
  async (req: AuthRequest<UpdateTodoBody>, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { todoId } = req.params;
    const { title, description, status, priority, dueDate } = req.body;

    const todo = await Todo.findOne({
      _id: todoId,
      userId: req.user.userId,
    });

    if (!todo) {
      throw new NotFoundError('Todo');
    }

    // Update fields
    if (title) todo.title = title;
    if (description !== undefined) todo.description = description;
    if (status) todo.status = status;
    if (priority) todo.priority = priority;
    if (dueDate) todo.dueDate = new Date(dueDate);

    await todo.save();
    logger.info(`Todo updated: ${todoId}`);

    sendSuccess<ITodo>(res, SUCCESS_MESSAGES.TODO_UPDATED, todo);
  },
);

/**
 * Delete a todo
 */
export const deleteTodo = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { todoId } = req.params;
    const todo = await Todo.findOne({
      _id: todoId,
      userId: req.user.userId,
    });

    if (!todo) {
      throw new NotFoundError('Todo');
    }

    await Todo.deleteOne({ _id: todoId });
    logger.info(`Todo deleted: ${todoId}`);

    sendDeleted(res, SUCCESS_MESSAGES.TODO_DELETED);
  },
);

/**
 * Get todo statistics
 */
export const getTodoStats = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const [total, pending, inProgress, completed] = await Promise.all([
      Todo.countDocuments({ userId: req.user.userId }),
      Todo.countDocuments({
        userId: req.user.userId,
        status: TodoStatus.PENDING,
      }),
      Todo.countDocuments({
        userId: req.user.userId,
        status: TodoStatus.IN_PROGRESS,
      }),
      Todo.countDocuments({
        userId: req.user.userId,
        status: TodoStatus.COMPLETED,
      }),
    ]);

    sendSuccess(res, SUCCESS_MESSAGES.STATS_FETCHED, {
      total,
      pending,
      inProgress,
      completed,
    });
  },
);
