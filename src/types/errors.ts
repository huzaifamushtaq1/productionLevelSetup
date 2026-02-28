import { HTTP_STATUS } from '../utils/constants';

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational: boolean = true,
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error
 */
export class ValidationError extends ApiError {
  constructor(message: string = 'Validation error') {
    super(HTTP_STATUS.BAD_REQUEST, message);
  }
}

/**
 * Not Found Error
 */
export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource') {
    super(HTTP_STATUS.NOT_FOUND, `${resource} not found`);
  }
}

/**
 * Unauthorized Error
 */
export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Unauthorized access') {
    super(HTTP_STATUS.UNAUTHORIZED, message);
  }
}

/**
 * Forbidden Error
 */
export class ForbiddenError extends ApiError {
  constructor(message: string = 'Forbidden') {
    super(HTTP_STATUS.FORBIDDEN, message);
  }
}

/**
 * Conflict Error (duplicate, already exists, etc.)
 */
export class ConflictError extends ApiError {
  constructor(message: string = 'Conflict') {
    super(HTTP_STATUS.CONFLICT, message);
  }
}

/**
 * Bad Request Error
 */
export class BadRequestError extends ApiError {
  constructor(message: string = 'Bad request') {
    super(HTTP_STATUS.BAD_REQUEST, message);
  }
}

/**
 * Internal Server Error
 */
export class InternalServerError extends ApiError {
  constructor(message: string = 'Internal server error') {
    super(HTTP_STATUS.INTERNAL_SERVER_ERROR, message);
  }
}

/**
 * Type guard for ApiError
 */
export const isApiError = (error: any): error is ApiError => {
  return error instanceof ApiError;
};

/**
 * Type guard for operational errors
 */
export const isOperationalError = (error: any): boolean => {
  if (isApiError(error)) {
    return error.isOperational;
  }
  return false;
};
