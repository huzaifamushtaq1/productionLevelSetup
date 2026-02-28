import { Response } from 'express';
import { User } from '../models/User';
import { AuthRequest } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import { generateToken } from '../utils/jwt';
import { logger } from '../config/logger';
import {
  sendSuccess,
  sendCreated,
} from '../utils/response';
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../types/errors';
import {
  SUCCESS_MESSAGES,
} from '../utils/constants';

interface RegisterRequestBody {
  email: string;
  password: string;
  name: string;
}

interface LoginRequestBody {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

/**
 * Register a new user
 */
export const register = asyncHandler(
  async (req: AuthRequest<RegisterRequestBody>, res: Response) => {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Create new user
    const user = new User({ email, password, name });
    await user.save();

    logger.info(`New user registered: ${email}`);

    // Generate token
    const token = generateToken(user._id.toString(), user.email);

    sendCreated<AuthResponse>(res, SUCCESS_MESSAGES.USER_REGISTERED, {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });
  },
);

/**
 * Login user
 */
export const login = asyncHandler(
  async (req: AuthRequest<LoginRequestBody>, res: Response) => {
    const { email, password } = req.body;

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    logger.info(`User logged in: ${email}`);

    // Generate token
    const token = generateToken(user._id.toString(), user.email);

    sendSuccess<AuthResponse>(res, SUCCESS_MESSAGES.USER_LOGGED_IN, {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });
  },
);

/**
 * Get current authenticated user
 */
export const getCurrentUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('User not authenticated');
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    sendSuccess(res, SUCCESS_MESSAGES.USER_FETCHED, {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });
  },
);
