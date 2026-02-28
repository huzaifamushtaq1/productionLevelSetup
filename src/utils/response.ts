import { Response } from 'express';
import { HTTP_STATUS } from './constants';

/**
 * Standardized API response format
 */
interface SuccessResponse<T = any> {
  success: true;
  message: string;
  data?: T;
  timestamp: string;
}

interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  timestamp: string;
}

interface PaginatedData<T> {
  success: true;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  timestamp: string;
}

export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse | PaginatedData<T>;

/**
 * Send success response
 */
export const sendSuccess = <T = any>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = HTTP_STATUS.OK,
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
    timestamp: new Date().toISOString(),
  } as SuccessResponse<T>);
};

/**
 * Send paginated response
 */
export const sendPaginated = <T = any>(
  res: Response,
  message: string,
  data: T[],
  pagination: {
    total: number;
    page: number;
    limit: number;
  },
  statusCode: number = HTTP_STATUS.OK,
): Response => {
  const pages = Math.ceil(pagination.total / pagination.limit);
  
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      ...pagination,
      pages,
    },
    timestamp: new Date().toISOString(),
  } as PaginatedData<T>);
};

/**
 * Send error response
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  error?: string,
): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(error && process.env.NODE_ENV === 'development' && { error }),
    timestamp: new Date().toISOString(),
  } as ErrorResponse);
};

/**
 * Send created response
 */
export const sendCreated = <T = any>(
  res: Response,
  message: string,
  data: T,
): Response => {
  return sendSuccess(res, message, data, HTTP_STATUS.CREATED);
};

/**
 * Send deleted response
 */
export const sendDeleted = (
  res: Response,
  message: string = 'Resource deleted successfully',
): Response => {
  return sendSuccess(res, message, null, HTTP_STATUS.OK);
};
