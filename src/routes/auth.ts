import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
} from '../controllers/authController';
import {
  registerSchema,
  loginSchema,
  validateData,
} from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

/**
 * @route POST /auth/register
 * @description Register a new user
 * @param {string} email - User email
 * @param {string} password - User password (min 8 chars, uppercase, lowercase, number)
 * @param {string} name - User name
 * @returns {Object} JWT token and user data
 */
router.post(
  '/register',
  asyncHandler(validateData(registerSchema)),
  register,
);

/**
 * @route POST /auth/login
 * @description Login a user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Object} JWT token and user data
 */
router.post(
  '/login',
  asyncHandler(validateData(loginSchema)),
  login,
);

/**
 * @route GET /auth/me
 * @description Get current user (requires authentication)
 * @returns {Object} Current user data
 */
router.get('/me', authMiddleware, getCurrentUser);

export default router;
