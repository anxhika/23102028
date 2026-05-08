/**
 * Example Express Application with Logging Middleware Integration
 */

import express, { Request, Response, NextFunction } from 'express';
import { LoggerService, createLoggingMiddleware, createErrorLoggingMiddleware, LogLevel } from './index';
import loggerConfig from './logger.config';

// Initialize Express app
const app = express();
app.use(express.json());

// Initialize Logger Service
const logger = new LoggerService(loggerConfig);

// Apply logging middleware to all routes
app.use(createLoggingMiddleware(logger));

/**
 * Routes with integrated logging
 */

// Health check endpoint
app.get('/health', async (req: Request, res: Response) => {
  await logger.info(
    'GET /health',
    'health-check',
    'Health check endpoint called'
  );
  
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Example login route
app.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  
  try {
    // Log login attempt
    await logger.info(
      'POST /login',
      'auth',
      'Login attempt initiated',
      { email, method: 'password' }
    );

    // Validate credentials (example only)
    if (!email || !password) {
      await logger.warning(
        'POST /login',
        'auth',
        'Login attempt failed: missing credentials',
        { email }
      );
      
      res.status(400).json({ error: 'Email and password required' });
      return;
    }

    // Simulate authentication
    if (email === 'user@example.com' && password === 'password123') {
      await logger.info(
        'POST /login',
        'auth',
        'Login successful',
        { email, userId: 'user_123' }
      );

      res.json({
        token: 'jwt_token_here',
        user: { id: 'user_123', email }
      });
    } else {
      await logger.warning(
        'POST /login',
        'auth',
        'Login failed: invalid credentials',
        { email }
      );

      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    await logger.error(
      'POST /login',
      'auth',
      'Unexpected error during login',
      { email, error: (error as Error).message }
    );

    res.status(500).json({ error: 'Internal server error' });
  }
});

// Example user endpoint
app.get('/users/:id', async (req: Request, res: Response) => {
  const userId = req.params.id;

  try {
    await logger.debug(
      `GET /users/${userId}`,
      'user-service',
      'Fetching user details',
      { userId }
    );

    // Simulate fetching user (example only)
    const user = {
      id: userId,
      name: 'John Doe',
      email: 'john@example.com'
    };

    await logger.info(
      `GET /users/${userId}`,
      'user-service',
      'User details retrieved successfully',
      { userId }
    );

    res.json(user);
  } catch (error) {
    await logger.error(
      `GET /users/${userId}`,
      'user-service',
      'Failed to retrieve user details',
      { userId, error: (error as Error).message }
    );

    res.status(500).json({ error: 'Internal server error' });
  }
});

// 404 handler
app.use((req: Request, res: Response) => {
  logger.warning(
    `${req.method} ${req.path}`,
    'app',
    'Route not found',
    { method: req.method, path: req.path }
  ).catch(err => console.error('Failed to log 404:', err));

  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use(createErrorLoggingMiddleware(logger));

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  logger.info(
    'SERVER_START',
    'app',
    `Server started on port ${PORT}`,
    { port: PORT }
  ).catch(err => console.error('Failed to log server start:', err));

  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
