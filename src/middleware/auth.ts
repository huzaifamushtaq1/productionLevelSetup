import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { logger } from '../config/logger';
import {
  extractTokenFromHeader,
  verifyToken,
} from '../utils/jwt';
import { UnauthorizedError } from '../types/errors';
import { asyncHandler } from './errorHandler';

/**
 * JWT Authentication middleware
 * Verifies token and attaches user to request
 */
export const authMiddleware = asyncHandler(async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const token = extractTokenFromHeader(req.headers.authorization);

    // Verify token
    const decoded = verifyToken(token);
    (req as any).user = decoded;

    logger.debug(`User authenticated: ${decoded.userId}`);
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Authentication failed');
  }
});

/**
 * Optional authentication middleware
 * Does not fail if token is missing, but verifies if present
 */
export const optionalAuthMiddleware = asyncHandler(async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = extractTokenFromHeader(authHeader);
      const decoded = verifyToken(token);
      (req as any).user = decoded;
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
});

/**
 * Role-based access control middleware factory
 */
export const requireRole = (_allowedRoles: string[]) => {
  return asyncHandler(async (
    req: AuthRequest,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    // This can be extended when roles are added to User model
    next();
  });
};
