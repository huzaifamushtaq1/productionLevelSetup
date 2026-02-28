import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { ValidationError } from '../types/errors';

// Zod validation schemas
export const registerSchema = z.object({
  email: z
    .string()
    .email('Valid email is required')
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .trim(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Valid email is required')
    .toLowerCase(),
  password: z
    .string()
    .min(1, 'Password is required'),
});

export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters')
    .trim(),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .trim()
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high'], {
      errorMap: () => ({ message: 'Priority must be low, medium, or high' }),
    })
    .default('medium')
    .optional(),
  dueDate: z
    .string()
    .datetime('Invalid date format')
    .optional(),
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title must not be empty')
    .max(200, 'Title must not exceed 200 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .trim()
    .optional(),
  status: z
    .enum(['pending', 'in_progress', 'completed'], {
      errorMap: () => ({ message: 'Invalid status' }),
    })
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high'], {
      errorMap: () => ({ message: 'Priority must be low, medium, or high' }),
    })
    .optional(),
  dueDate: z
    .string()
    .datetime('Invalid date format')
    .optional(),
});

export const paginationSchema = z.object({
  page: z
    .number()
    .int('Page must be an integer')
    .positive('Page must be a positive integer')
    .default(1)
    .optional(),
  limit: z
    .number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(10)
    .optional(),
  status: z
    .enum(['pending', 'in_progress', 'completed'])
    .optional(),
});

export const todoIdSchema = z.object({
  todoId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid todo ID format'),
});

/**
 * Validation middleware factory using Zod
 * Validates and transforms request data
 */
export const validateData = (schema: ZodSchema) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Merge body, query, and params for validation
      const dataToValidate = {
        ...req.body,
        ...req.query,
        ...req.params,
      };

      // Parse and validate
      const validatedData = schema.parse(dataToValidate);

      // Replace request data with validated and transformed data
      req.body = validatedData;
      req.query = validatedData as any;
      req.params = validatedData as any;

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        throw new ValidationError(
          `Validation Error: ${JSON.stringify(errorMessages)}`,
        );
      }
      throw error;
    }
  };
};

// Type exports for use in Request types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type TodoIdInput = z.infer<typeof todoIdSchema>;
