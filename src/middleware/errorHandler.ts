import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { isProduction } from '../config/config';
import { sendError } from '../utils/response';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants';
import {
  ApiError,
  isApiError,
  isOperationalError,
} from '../types/errors';

/**
 * Global error handling middleware
 * Should be the last middleware in the application
 */
export const errorHandler = (
  error: Error | ApiError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message: string = ERROR_MESSAGES.INTERNAL_ERROR;
  let errorDetails: string | undefined;

  // Handle API errors
  if (isApiError(error)) {
    statusCode = error.statusCode;
    message = error.message;
  }
  // Handle Mongoose validation error
  else if (error.name === 'ValidationError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = ERROR_MESSAGES.VALIDATION_ERROR;
    errorDetails = error.message;
  }
  // Handle Mongoose duplicate key error
  else if ((error as any).code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    message = 'Duplicate field value entered';
    errorDetails = error.message;
  }
  // Handle Mongoose cast error
  else if (error.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = 'Invalid ID format';
    errorDetails = error.message;
  }
  // Handle JWT errors
  else if (error.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Invalid token';
    errorDetails = error.message;
  } else if (error.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Token expired';
    errorDetails = error.message;
  }
  // Generic error
  else {
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
    message = ERROR_MESSAGES.INTERNAL_ERROR;
    errorDetails = error.message;
  }

  // Log error
  const logMessage = `[${req.method}] ${req.path} - ${statusCode} - ${message}`;
  if (statusCode >= 500) {
    logger.error(logMessage, {
      error: errorDetails,
      stack: error.stack,
      isOperational: isApiError(error) ? error.isOperational : false,
    });
  } else {
    logger.warn(logMessage);
  }

  // Send error response
  sendError(
    res,
    message,
    statusCode,
    isProduction ? undefined : errorDetails,
  );
};

/**
 * Async handler wrapper
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch((error: Error) => {
      // Log unexpected errors
      if (isApiError(error) && !isOperationalError(error)) {
        logger.error('Unexpected error:', {
          message: error.message,
          stack: error.stack,
          url: req.originalUrl,
          method: req.method,
        });
      }

      // Pass to error handler
      next(error);
    });
  };
};

/**
 * Export ApiError for use in other modules
 */
export { ApiError };
