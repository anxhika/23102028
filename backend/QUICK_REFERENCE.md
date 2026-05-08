# Logging Middleware - Quick Reference

## Installation & Setup (5 minutes)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Initialize Logger
```typescript
import { LoggerService, createLoggingMiddleware } from './index';

const logger = new LoggerService({
  serverUrl: 'http://your-test-server.com/api'
});
```

### 3. Add to Express App
```typescript
import express from 'express';

const app = express();
app.use(express.json());
app.use(createLoggingMiddleware(logger));
```

## Basic Usage

### Log Levels
```typescript
// Information
await logger.info('POST /api/users', 'user-service', 'User created', { id: 123 });

// Warnings
await logger.warning('GET /api/users', 'user-service', 'Slow query', { duration: '5s' });

// Errors
await logger.error('POST /api/login', 'auth', 'Login failed', { error: 'Invalid password' });

// Debug
await logger.debug('GET /api/users', 'user-service', 'Fetching from cache', { cached: true });
```

## Common Patterns

### Pattern 1: Route Handler
```typescript
app.get('/api/users/:id', async (req, res) => {
  try {
    await req.logger?.info(
      `GET /api/users/${req.params.id}`,
      'user-service',
      'Fetching user',
      { userId: req.params.id }
    );
    
    const user = await db.users.findById(req.params.id);
    res.json(user);
  } catch (error) {
    await req.logger?.error(
      `GET /api/users/${req.params.id}`,
      'user-service',
      'Failed to fetch user',
      { error: error.message }
    );
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Pattern 2: Middleware
```typescript
export async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    await req.logger?.warning('AUTH', 'auth', 'Missing token', { ip: req.ip });
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  
  next();
}
```

### Pattern 3: Service/Database Call
```typescript
async function getUser(userId) {
  try {
    await logger.debug('getUser', 'db', 'Querying user', { userId });
    const user = await db.users.findById(userId);
    await logger.info('getUser', 'db', 'User retrieved', { userId });
    return user;
  } catch (error) {
    await logger.error('getUser', 'db', 'Query failed', { userId, error: error.message });
    throw error;
  }
}
```

### Pattern 4: Business Logic
```typescript
async function processPayment(orderId, amount) {
  try {
    await logger.info('processPayment', 'payment', 'Starting payment', { orderId, amount });
    
    // Process
    const result = await paymentGateway.charge(amount);
    
    await logger.info('processPayment', 'payment', 'Payment successful', { orderId, txnId: result.id });
    return result;
  } catch (error) {
    await logger.error('processPayment', 'payment', 'Payment failed', { orderId, error: error.message });
    throw error;
  }
}
```

## Log Structure

```json
{
  "stack": "POST /api/users",
  "level": "INFO",
  "package": "user-service",
  "message": "User created successfully",
  "timestamp": "2026-05-08T14:22:10.628Z",
  "metadata": {
    "userId": 123,
    "email": "user@example.com"
  }
}
```

## Configuration

```typescript
const logger = new LoggerService({
  serverUrl: 'http://localhost:3000/api',    // Required
  defaultPackage: 'app',                      // Optional
  timeout: 5000,                              // Optional
  retryAttempts: 3                           // Optional
});
```

## Environment Variables

```env
LOG_SERVER_URL=http://your-server.com/api
LOG_PACKAGE_NAME=app-name
PORT=3001
```

## Middleware Setup (Complete Example)

```typescript
import express from 'express';
import { LoggerService, createLoggingMiddleware, createErrorLoggingMiddleware } from './index';

const app = express();
const logger = new LoggerService({
  serverUrl: process.env.LOG_SERVER_URL || 'http://localhost:3000/api'
});

// Middleware order matters!
app.use(express.json());
app.use(createLoggingMiddleware(logger));  // Logging middleware

// Your routes...

app.use(createErrorLoggingMiddleware(logger));  // Error handling last
app.listen(3001);
```

## Tips & Best Practices

✅ **Always use descriptive stack names** - Include HTTP method and path
✅ **Include metadata** - Add context that helps debugging
✅ **Use correct log levels** - INFO for success, WARNING for anomalies, ERROR for failures
✅ **Don't log sensitive data** - No passwords, tokens, or PII
✅ **Use await** - Always await logger calls to ensure logs are sent
✅ **Include request IDs** - Use `req.requestId` for tracing
✅ **Log errors completely** - Include error message and stack trace
✅ **Be specific** - Don't use generic messages

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Logs not sent | Check `LOG_SERVER_URL` is correct and server is running |
| Slow requests | Logs are async, shouldn't block; check network latency |
| Missing logs | Verify logger initialized before middleware added |
| Memory usage | Don't log large objects; use summaries in metadata |

## Files Reference

| File | Purpose |
|------|---------|
| `index.ts` | Main exports |
| `LoggerService.ts` | Core logging service |
| `expressMiddleware.ts` | Express middleware |
| `logger.types.ts` | TypeScript types |
| `example.app.ts` | Complete working example |
| `USAGE_EXAMPLES.ts` | 8 practical examples |
| `LOGGING_MIDDLEWARE_README.md` | Full API documentation |
| `INTEGRATION_GUIDE.md` | Step-by-step integration |

## Quick Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run example app
npm run dev

# Run usage examples
npm run examples

# Start production
npm start
```

## Need More Help?

1. **API Details** → See `LOGGING_MIDDLEWARE_README.md`
2. **Integration Steps** → See `INTEGRATION_GUIDE.md`
3. **Code Examples** → See `USAGE_EXAMPLES.ts`
4. **Working App** → See `example.app.ts`

---

**Ready to integrate?** Start with the `INTEGRATION_GUIDE.md` file!
