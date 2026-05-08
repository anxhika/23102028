# Logging Middleware - Documentation

## Overview

The Logging Middleware is a reusable, TypeScript-based package that provides comprehensive event and error logging for Node.js/Express applications. It sends all logs to a centralized Test Server via HTTP API calls.

## Features

- **Structured Logging**: Logs follow a standardized structure with `stack`, `level`, `package`, and `message`
- **Multiple Log Levels**: DEBUG, INFO, WARNING, ERROR
- **Automatic Request/Response Logging**: Express middleware that logs all incoming requests and outgoing responses
- **Error Handling Middleware**: Automatically captures and logs unhandled errors
- **Retry Logic**: Failed log submissions are retried with exponential backoff
- **Contextual Metadata**: Include additional metadata with logs for better debugging
- **Request IDs**: Automatic request ID generation and tracking
- **TypeScript Support**: Full TypeScript type definitions included

## Installation

### 1. Install Dependencies

```bash
npm install axios express
npm install --save-dev typescript @types/node @types/express
```

### 2. Configure TypeScript

Ensure your `tsconfig.json` has proper settings for ES2020+ target and module resolution.

## Quick Start

### 1. Initialize Logger

```typescript
import { LoggerService } from './backend/index';

const logger = new LoggerService({
  serverUrl: 'http://localhost:3000/api',  // Your Test Server endpoint
  defaultPackage: 'my-app',
  timeout: 5000,
  retryAttempts: 3
});
```

### 2. Use in Express App

```typescript
import express from 'express';
import { createLoggingMiddleware, createErrorLoggingMiddleware } from './backend/index';

const app = express();
app.use(express.json());

// Add logging middleware
app.use(createLoggingMiddleware(logger));

// Your routes...

// Add error logging at the end
app.use(createErrorLoggingMiddleware(logger));
```

### 3. Log Events in Your Code

```typescript
// Info log
await logger.info(
  'POST /login',
  'auth-service',
  'User login successful',
  { userId: '123', email: 'user@example.com' }
);

// Error log
await logger.error(
  'POST /login',
  'auth-service',
  'Login failed due to invalid credentials',
  { email: 'user@example.com', reason: 'Invalid password' }
);

// Warning log
await logger.warning(
  'DELETE /user/123',
  'user-service',
  'Multiple failed delete attempts detected',
  { userId: '123', attempts: 3 }
);

// Debug log
await logger.debug(
  'GET /users',
  'user-service',
  'Querying database for users',
  { filters: { role: 'admin' }, limit: 10 }
);
```

## API Reference

### LoggerService Constructor

```typescript
new LoggerService(config: LoggerConfig)
```

**Parameters:**
- `config.serverUrl` (string, required): The endpoint URL of your Test Server
- `config.defaultPackage` (string, optional): Default package name for logs (default: 'app')
- `config.timeout` (number, optional): Request timeout in ms (default: 5000)
- `config.retryAttempts` (number, optional): Retry attempts for failed submissions (default: 3)

### Logging Methods

#### `logger.log(stack, level, packageName, message, metadata?)`

Main logging function with full control.

```typescript
await logger.log(
  'GET /api/users',
  LogLevel.INFO,
  'user-service',
  'Users retrieved from database',
  { count: 42 }
);
```

#### `logger.info(stack, packageName, message, metadata?)`

Log informational messages.

```typescript
await logger.info('route-path', 'package-name', 'Action completed', { data: '...' });
```

#### `logger.warning(stack, packageName, message, metadata?)`

Log warnings.

```typescript
await logger.warning('route-path', 'package-name', 'Unusual activity detected', { count: 5 });
```

#### `logger.error(stack, packageName, message, metadata?)`

Log errors.

```typescript
await logger.error('route-path', 'package-name', 'Operation failed', { error: 'Details...' });
```

#### `logger.debug(stack, packageName, message, metadata?)`

Log debug information.

```typescript
await logger.debug('route-path', 'package-name', 'Debug info', { value: 123 });
```

### Express Middleware

#### `createLoggingMiddleware(logger: LoggerService)`

Middleware for automatic request/response logging.

- Logs all incoming requests
- Tracks request duration
- Logs response status and timing
- Generates and tracks request IDs

#### `createErrorLoggingMiddleware(logger: LoggerService)`

Middleware for error handling.

- Captures unhandled errors
- Logs error details and stack traces
- Returns error response with request ID

## Log Structure

Each log sent to the Test Server has the following structure:

```json
{
  "stack": "POST /login",
  "level": "INFO",
  "package": "auth-service",
  "message": "User login successful",
  "timestamp": "2026-05-08T14:22:10.628Z",
  "metadata": {
    "userId": "123",
    "email": "user@example.com"
  }
}
```

## Best Practices

### 1. Use Descriptive Stack Names

```typescript
// Good
await logger.info('POST /api/users/register', 'auth', 'Registration successful');

// Bad
await logger.info('route1', 'service1', 'Success');
```

### 2. Include Relevant Metadata

```typescript
// Good - provides debugging context
await logger.error('GET /users/123', 'user-service', 'User not found', { userId: '123' });

// Vague - not helpful
await logger.error('GET /users/123', 'user-service', 'Error occurred');
```

### 3. Use Appropriate Log Levels

- **DEBUG**: Detailed information for debugging (variable values, execution flow)
- **INFO**: General informational messages (successful operations, important milestones)
- **WARNING**: Potentially problematic situations (unusual patterns, retries, deprecated API usage)
- **ERROR**: Error conditions (failures, exceptions, lost data)

### 4. Avoid Logging Sensitive Data

```typescript
// Bad - logs password
await logger.info('POST /login', 'auth', 'Login', { password: userPassword });

// Good - logs only relevant info
await logger.info('POST /login', 'auth', 'Login successful', { userId: user.id });
```

### 5. Environment Configuration

Use environment variables for the Test Server endpoint:

```typescript
const logger = new LoggerService({
  serverUrl: process.env.LOG_SERVER_URL || 'http://localhost:3000/api'
});
```

## Error Handling

The logger includes built-in retry logic for failed submissions:

1. First attempt: Immediate
2. Second attempt: After 200ms (2^1 * 100)
3. Third attempt: After 400ms (2^2 * 100)

If all retries fail, logs are output to console as a fallback.

## Testing

To test the logging middleware locally:

1. Start a mock Test Server that accepts POST requests at `/logs`
2. Configure logger with that endpoint
3. Trigger routes and observe logs in the Test Server

Example mock server:

```typescript
const testApp = express();
testApp.post('/logs', (req, res) => {
  console.log('Log received:', JSON.stringify(req.body, null, 2));
  res.json({ success: true });
});
testApp.listen(3000);
```

## Example Application

See `example.app.ts` for a complete working example including:
- Login endpoint with logging
- User management endpoints
- Error handling
- Request/response tracking

## Files

- `index.ts` - Main exports
- `logger.types.ts` - TypeScript type definitions
- `LoggerService.ts` - Core logging service
- `expressMiddleware.ts` - Express middleware
- `logger.config.ts` - Configuration
- `example.app.ts` - Example application
