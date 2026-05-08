import { Request, Response, NextFunction } from 'express';
import { LoggerService } from './LoggerService';
import { LogLevel } from './logger.types';

declare global {
  namespace Express {
    interface Request {
      logger?: LoggerService;
      requestId?: string;
    }
  }
}

/**
 * Express middleware for automatic request/response logging
 */
export function createLoggingMiddleware(logger: LoggerService) {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    const requestId = req.headers['x-request-id'] as string || generateRequestId();

    // Attach logger and request ID to request object
    req.logger = logger;
    req.requestId = requestId;

    // Log incoming request
    logger.log(
      `${req.method} ${req.path}`,
      LogLevel.DEBUG,
      'express-middleware',
      `Incoming ${req.method} request`,
      {
        requestId,
        method: req.method,
        path: req.path,
        ip: req.ip,
        userAgent: req.get('user-agent')
      }
    ).catch(err => console.error('Failed to log incoming request:', err));

    // Capture original response methods
    const originalSend = res.send;
    let responseBody = '';

    res.send = function(data) {
      responseBody = typeof data === 'string' ? data : JSON.stringify(data);
      return originalSend.call(this, data);
    };

    // Log response after it's sent
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const level = res.statusCode >= 400 ? LogLevel.WARNING : LogLevel.DEBUG;

      logger.log(
        `${req.method} ${req.path}`,
        level,
        'express-middleware',
        `Request completed`,
        {
          requestId,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          duration: `${duration}ms`,
          contentLength: res.get('content-length')
        }
      ).catch(err => console.error('Failed to log response:', err));
    });

    next();
  };
}

/**
 * Error handling middleware
 */
export function createErrorLoggingMiddleware(logger: LoggerService) {
  return (err: Error, req: Request, res: Response, next: NextFunction) => {
    const requestId = req.requestId || generateRequestId();

    logger.error(
      `${req.method} ${req.path}`,
      'error-middleware',
      `Unhandled error occurred`,
      {
        requestId,
        error: err.message,
        stack: err.stack,
        method: req.method,
        path: req.path
      }
    ).catch(logErr => console.error('Failed to log error:', logErr));

    // Send error response
    res.status(500).json({
      error: 'Internal Server Error',
      requestId
    });
  };
}

/**
 * Generate a unique request ID
 */
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
