# Integration Guide - Logging Middleware

This guide explains how to integrate the logging middleware into your existing Express application.

## Step-by-Step Integration

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

This will install:
- `express`: Web framework
- `axios`: HTTP client for sending logs
- `typescript`: Language compiler
- `ts-node`: TypeScript runtime (for development)

### Step 2: Configure Environment Variables

Create a `.env` file in the backend directory:

```env
# Test Server Configuration
LOG_SERVER_URL=http://your-test-server.com/api
LOG_PACKAGE_NAME=your-app-name

# Application Configuration
PORT=3001
NODE_ENV=development
```

### Step 3: Initialize Logger in Your App

In your main application file:

```typescript
import express from 'express';
import { LoggerService, createLoggingMiddleware, createErrorLoggingMiddleware } from './index';

const app = express();
app.use(express.json());

// Initialize logger
const logger = new LoggerService({
  serverUrl: process.env.LOG_SERVER_URL || 'http://localhost:3000/api',
  defaultPackage: process.env.LOG_PACKAGE_NAME || 'app'
});

// Add logging middleware FIRST (before other middleware)
app.use(createLoggingMiddleware(logger));

// Your other middleware...

// Your routes...
app.get('/api/health', async (req, res) => {
  await req.logger?.info(
    'GET /api/health',
    'health-check',
    'Health check endpoint called'
  );
  res.json({ status: 'ok' });
});

// Error handling middleware LAST
app.use(createErrorLoggingMiddleware(logger));

// Start server
app.listen(3001, () => {
  logger.info('SERVER', 'app', 'Server started on port 3001');
});
```

### Step 4: Add Logging to Route Handlers

In each route handler, log significant events:

```typescript
app.post('/api/users', async (req: Request, res: Response) => {
  const { email, name } = req.body;

  try {
    // Log the incoming data
    await req.logger?.info(
      'POST /api/users',
      'user-service',
      'Creating new user',
      { email, name }
    );

    // Validate input
    if (!email || !name) {
      await req.logger?.warning(
        'POST /api/users',
        'user-service',
        'Invalid input provided',
        { email, name }
      );
      res.status(400).json({ error: 'Email and name are required' });
      return;
    }

    // Create user (example)
    const user = { id: '123', email, name };

    // Log success
    await req.logger?.info(
      'POST /api/users',
      'user-service',
      'User created successfully',
      { userId: user.id, email }
    );

    res.status(201).json(user);

  } catch (error) {
    // Log errors
    await req.logger?.error(
      'POST /api/users',
      'user-service',
      'Failed to create user',
      { email, error: (error as Error).message }
    );

    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Step 5: Add Logging to Middleware

Create custom middleware with logging:

```typescript
import { Request, Response, NextFunction } from 'express';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];

  await req.logger?.debug(
    'AUTH_MIDDLEWARE',
    'auth',
    'Validating authentication token'
  );

  if (!token) {
    await req.logger?.warning(
      'AUTH_MIDDLEWARE',
      'auth',
      'Request without authentication token',
      { ip: req.ip }
    );
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Validate token...
  if (isValidToken(token)) {
    await req.logger?.debug(
      'AUTH_MIDDLEWARE',
      'auth',
      'Token validated successfully'
    );
    next();
  } else {
    await req.logger?.warning(
      'AUTH_MIDDLEWARE',
      'auth',
      'Invalid authentication token',
      { tokenPrefix: token.substring(0, 10) }
    );
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

### Step 6: Build and Run

```bash
# Build TypeScript
npm run build

# Run in development (with ts-node)
npm run dev

# Run in production
npm start
```

## Common Integration Patterns

### Pattern 1: Logging Database Operations

```typescript
app.get('/api/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    await req.logger?.debug(
      `GET /api/users/${id}`,
      'database',
      'Querying user from database',
      { userId: id }
    );

    const user = await database.users.findById(id);

    if (!user) {
      await req.logger?.warning(
        `GET /api/users/${id}`,
        'database',
        'User not found',
        { userId: id }
      );
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await req.logger?.info(
      `GET /api/users/${id}`,
      'database',
      'User retrieved successfully',
      { userId: id }
    );

    res.json(user);

  } catch (error) {
    await req.logger?.error(
      `GET /api/users/${id}`,
      'database',
      'Database query failed',
      { userId: id, error: (error as Error).message }
    );
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Pattern 2: Logging External API Calls

```typescript
async function callExternalAPI(endpoint: string, data: any) {
  try {
    await logger.debug(
      `EXTERNAL_API_CALL`,
      'api-client',
      `Calling external API: ${endpoint}`,
      { endpoint, dataSize: JSON.stringify(data).length }
    );

    const response = await axios.post(endpoint, data);

    await logger.info(
      `EXTERNAL_API_CALL`,
      'api-client',
      `External API call successful`,
      { endpoint, statusCode: response.status, duration: '150ms' }
    );

    return response.data;

  } catch (error) {
    await logger.error(
      `EXTERNAL_API_CALL`,
      'api-client',
      `External API call failed`,
      { endpoint, error: (error as Error).message, statusCode: 503 }
    );
    throw error;
  }
}
```

### Pattern 3: Logging Business Logic

```typescript
async function processOrder(orderId: string) {
  try {
    await logger.info(
      `PROCESS_ORDER`,
      'order-processing',
      'Starting order processing',
      { orderId }
    );

    // Step 1: Validate order
    await logger.debug(`PROCESS_ORDER`, 'order-processing', 'Validating order', { orderId });
    // ... validation logic

    // Step 2: Process payment
    await logger.debug(`PROCESS_ORDER`, 'order-processing', 'Processing payment', { orderId });
    // ... payment logic

    // Step 3: Update inventory
    await logger.debug(`PROCESS_ORDER`, 'order-processing', 'Updating inventory', { orderId });
    // ... inventory logic

    await logger.info(
      `PROCESS_ORDER`,
      'order-processing',
      'Order processing completed successfully',
      { orderId, status: 'completed' }
    );

  } catch (error) {
    await logger.error(
      `PROCESS_ORDER`,
      'order-processing',
      'Order processing failed',
      { orderId, error: (error as Error).message, status: 'failed' }
    );
    throw error;
  }
}
```

## Testing the Integration

### 1. Mock Test Server

Create a simple test server to verify logs:

```typescript
import express from 'express';

const testApp = express();
testApp.use(express.json());

testApp.post('/api/logs', (req, res) => {
  console.log('📝 Log Received:');
  console.log(JSON.stringify(req.body, null, 2));
  console.log('---');
  res.json({ success: true });
});

testApp.listen(3000, () => {
  console.log('📊 Test Server running on http://localhost:3000');
});
```

### 2. Run Example Application

```bash
# In one terminal, start the test server
node test-server.js

# In another terminal, start the app
npm run dev
```

### 3. Test Endpoints

```bash
# Test health endpoint
curl http://localhost:3001/health

# Test login
curl -X POST http://localhost:3001/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Test error handling
curl http://localhost:3001/nonexistent
```

## Troubleshooting

### Logs not appearing in Test Server

1. **Check Configuration**: Verify `LOG_SERVER_URL` is correct
2. **Check Network**: Ensure the Test Server is running and accessible
3. **Check Logs**: Look for error messages in the console
4. **Check Firewall**: Ensure no firewall is blocking the connection

### Slow Log Submissions

1. **Increase Timeout**: Set `timeout` to higher value in logger config
2. **Batch Logs**: Consider batching multiple logs together
3. **Use Async**: Ensure you're not awaiting logs in performance-critical paths

### High Memory Usage

1. **Limit Metadata**: Don't log large objects in metadata
2. **Use Debug Level**: Use debug logs only during development
3. **Check Retry Logic**: Ensure failed retries aren't stacking up

## Next Steps

1. **Integrate with your app**: Add the logger initialization code
2. **Add logging throughout**: Log at key business logic points
3. **Monitor logs**: Watch the Test Server for incoming logs
4. **Adjust configuration**: Tune log levels and filters as needed
5. **Set up alerting**: Create alerts based on ERROR level logs

---

For more detailed documentation, see `LOGGING_MIDDLEWARE_README.md`
