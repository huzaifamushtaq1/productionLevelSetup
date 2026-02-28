import jwt from 'jsonwebtoken';
import { config } from '../config/config';
import { logger } from '../config/logger';
import { UnauthorizedError } from '../types/errors';

export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * Generate JWT token
 */
export const generateToken = (
  userId: string,
  email: string,
): string => {
  try {
    const token = jwt.sign(
      { userId, email },
      config.jwtSecret,
      { expiresIn: config.jwtExpiry } as any,
    );
    return token;
  } catch (error) {
    logger.error('Error generating JWT token:', error);
    throw new UnauthorizedError('Failed to generate token');
  }
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Token expired. Please login again');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedError('Invalid token');
    }
    throw new UnauthorizedError('Token verification failed');
  }
};

/**
 * Extract token from Authorization header
 */
export const extractTokenFromHeader = (authHeader?: string): string => {
  if (!authHeader) {
    throw new UnauthorizedError('No authorization header provided');
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    throw new UnauthorizedError('Invalid authorization header format');
  }

  return parts[1];
};

/**
 * Decode token without verification (for debugging)
 */
export const decodeToken = (token: string): JwtPayload | null => {
  try {
    const decoded = jwt.decode(token) as JwtPayload;
    return decoded;
  } catch (error) {
    logger.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) return true;

    const expirationTime = decoded.exp * 1000; // Convert to milliseconds
    return Date.now() >= expirationTime;
  } catch (error) {
    return true;
  }
};

/**
 * Get remaining token validity in seconds
 */
export const getTokenRemainingTime = (token: string): number | null => {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) return null;

    const remainingSeconds = decoded.exp - Math.floor(Date.now() / 1000);
    return Math.max(0, remainingSeconds);
  } catch (error) {
    return null;
  }
};

/**
 * Refresh token (create new one)
 */
export const refreshToken = (token: string): string => {
  try {
    const decoded = verifyToken(token);
    return generateToken(decoded.userId, decoded.email);
  } catch (error) {
    throw new UnauthorizedError('Unable to refresh token');
  }
};
