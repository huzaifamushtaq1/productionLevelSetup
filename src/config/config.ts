import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/todo_db',
  jwtSecret: process.env.JWT_SECRET || 'your_secret_key',
  jwtExpiry: process.env.JWT_EXPIRY || '7d',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
};

export const isProduction = config.env === 'production';
export const isDevelopment = config.env === 'development';
