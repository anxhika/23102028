/**
 * Logging Middleware Package
 * Main export file
 */

export { LoggerService } from './LoggerService';
export { createLoggingMiddleware, createErrorLoggingMiddleware } from './expressMiddleware';
export { LogLevel, LogEntry, LoggerConfig } from './logger.types';

/**
 * Usage Example:
 * 
 * import { LoggerService, createLoggingMiddleware } from './backend';
 * import express from 'express';
 * 
 * const app = express();
 * 
 * // Initialize logger
 * const logger = new LoggerService({
 *   serverUrl: 'http://localhost:3000/api'  // Your Test Server endpoint
 * });
 * 
 * // Use middleware
 * app.use(createLoggingMiddleware(logger));
 * 
 * // In your route handlers:
 * await logger.info('user-route', 'auth', 'User logged in successfully', { userId: 123 });
 * await logger.error('user-route', 'auth', 'Login failed', { reason: 'Invalid credentials' });
 */
