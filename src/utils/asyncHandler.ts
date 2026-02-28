import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { isOperationalError } from '../types/errors';

/**
 * Async handler wrapper that catches errors and passes them to error handler
 * Usage: router.post('/endpoint', asyncHandler(controllerFunction))
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch((error: Error) => {
      // Log non-operational errors
      if (!isOperationalError(error)) {
        logger.error('Unexpected error:', {
          message: error.message,
          stack: error.stack,
          url: req.originalUrl,
          method: req.method,
        });
      }

      // Pass error to error handling middleware
      next(error);
    });
  };
};

/**
 * Higher-order function to wrap async controller methods
 * Provides better error handling for class-based controllers
 */
export const wrapAsync = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
): T => {
  return (async (...args: any[]) => {
    try {
      return await fn(...args);
    } catch (error) {
      throw error;
    }
  }) as T;
};

/**
 * Create a safe async function that returns result or error
 */
export const createAsyncFunction = <TArgs, TResult>(
  fn: (args: TArgs) => Promise<TResult>,
) => {
  return async (
    args: TArgs,
  ): Promise<{ success: true; data: TResult } | { success: false; error: Error }> => {
    try {
      const data = await fn(args);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  };
};
