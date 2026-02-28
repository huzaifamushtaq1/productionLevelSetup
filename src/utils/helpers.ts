/**
 * General utility helper functions
 */

import { logger } from '../config/logger';

/**
 * Check if a value is empty
 */
export const isEmpty = (value: any): boolean => {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  );
};

/**
 * Check if a value is a valid MongoDB ObjectId
 */
export const isValidMongoId = (id: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * Check if a value is a valid email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Safely parse JSON
 */
export const safeJsonParse = <T = any>(jsonString: string, fallback: T): T => {
  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    logger.warn('JSON parse error:', error);
    return fallback;
  }
};

/**
 * Get pagination params
 */
export const getPaginationParams = (
  page?: number | string,
  limit?: number | string,
): { page: number; limit: number; skip: number } => {
  const pageNum = Math.max(1, parseInt(String(page || 1), 10) || 1);
  const limitNum = Math.min(
    100,
    Math.max(1, parseInt(String(limit || 10), 10) || 10),
  );
  const skip = (pageNum - 1) * limitNum;

  return { page: pageNum, limit: limitNum, skip };
};

/**
 * Calculate total pages
 */
export const calculateTotalPages = (total: number, limit: number): number => {
  return Math.ceil(total / limit);
};

/**
 * Sleep for specified milliseconds
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Retry function with exponential backoff
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000,
): Promise<T> => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      const delay = delayMs * Math.pow(2, attempt - 1);
      logger.warn(`Retry attempt ${attempt}/${maxRetries}, waiting ${delay}ms`);
      await sleep(delay);
    }
  }
  throw new Error('Retry exhausted');
};

/**
 * Format date to ISO string
 */
export const formatDate = (date: Date | string): string => {
  return new Date(date).toISOString();
};

/**
 * Check if date is in future
 */
export const isFutureDate = (date: Date | string): boolean => {
  return new Date(date) > new Date();
};

/**
 * Get time difference in seconds
 */
export const getSecondsDifference = (date1: Date, date2: Date): number => {
  return Math.floor((date1.getTime() - date2.getTime()) / 1000);
};

/**
 * Deep clone an object
 */
export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as any;
  if (obj instanceof Array) return obj.map((item) => deepClone(item)) as any;
  if (obj instanceof Object) {
    const clonedObj = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  return obj;
};

/**
 * Omit properties from an object
 */
export const omit = <T extends Record<string, any>>(
  obj: T,
  keys: string[],
): Partial<T> => {
  const result = { ...obj };
  keys.forEach((key) => {
    delete result[key];
  });
  return result;
};

/**
 * Pick properties from an object
 */
export const pick = <T extends Record<string, any>>(
  obj: T,
  keys: string[],
): Partial<T> => {
  const result = {} as Partial<T>;
  keys.forEach((key) => {
    if (key in obj) {
      result[key as keyof T] = obj[key];
    }
  });
  return result;
};

/**
 * Wait for condition to be true
 */
export const waitFor = async (
  condition: () => boolean,
  timeout: number = 5000,
  checkInterval: number = 100,
): Promise<void> => {
  const startTime = Date.now();
  while (!condition()) {
    if (Date.now() - startTime > timeout) {
      throw new Error('Timeout waiting for condition');
    }
    await sleep(checkInterval);
  }
};
