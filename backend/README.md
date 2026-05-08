# Backend - Logging Middleware Package

## 📋 Overview

This backend directory contains a complete, production-ready **Logging Middleware** package for Node.js/Express applications. The middleware provides structured event and error logging with seamless integration into your Express application.

## ✨ Key Features

- **Structured Logging**: Standardized log format with stack, level, package, and message
- **Multiple Log Levels**: DEBUG, INFO, WARNING, ERROR
- **Automatic Request/Response Logging**: Express middleware captures all HTTP traffic
- **Server Integration**: Sends logs to a centralized Test Server via HTTP
- **Retry Logic**: Failed submissions retry with exponential backoff
- **Request Tracking**: Automatic request ID generation and correlation
- **Type-Safe**: Full TypeScript support with complete type definitions
- **Production-Ready**: Comprehensive error handling, logging, and documentation

## 📁 Files Structure

### Core Implementation
```
LoggerService.ts              # Core logging service class
expressMiddleware.ts          # Express middleware wrappers
logger.types.ts              # TypeScript interfaces and enums
logger.config.ts             # Configuration management
index.ts                     # Main package exports
```

### Documentation
```
LOGGING_MIDDLEWARE_README.md # Complete API documentation
INTEGRATION_GUIDE.md         # Step-by-step integration guide
QUICK_REFERENCE.md          # Quick reference for common tasks
PROJECT_SUMMARY.md          # Project overview and status
README.md                   # This file
```

### Examples & Configuration
```
example.app.ts              # Complete working Express app
USAGE_EXAMPLES.ts           # 8 practical usage examples
package.json                # Dependencies and scripts
tsconfig.json              # TypeScript configuration
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Test Server URL
Set the Test Server endpoint in your environment or use the default:
```typescript
const logger = new LoggerService({
  serverUrl: 'http://localhost:3000/api'
});
```

### 3. Integrate with Express
```typescript
import { LoggerService, createLoggingMiddleware } from './index';

const logger = new LoggerService({ serverUrl: 'http://your-server.com/api' });
app.use(createLoggingMiddleware(logger));
```

### 4. Use in Your Code
```typescript
await logger.info('POST /api/users', 'user-service', 'User created', { userId: 123 });
```

## 📚 Documentation

Start with one of these based on your needs:

| Document | Purpose | Read When |
|----------|---------|-----------|
| **QUICK_REFERENCE.md** | Common usage patterns | You need to start logging immediately |
| **INTEGRATION_GUIDE.md** | Step-by-step integration | Integrating logging into existing app |
| **LOGGING_MIDDLEWARE_README.md** | Complete API reference | You need detailed API documentation |
| **USAGE_EXAMPLES.ts** | 8 practical examples | You want copy-paste ready code |
| **PROJECT_SUMMARY.md** | Project overview | You want to understand the full package |

## 🔧 Configuration

### Basic Configuration
```typescript
const logger = new LoggerService({
  serverUrl: 'http://localhost:3000/api'  // Required: Test Server endpoint
});
```

### Full Configuration
```typescript
const logger = new LoggerService({
  serverUrl: 'http://localhost:3000/api',   // Required: Test Server URL
  defaultPackage: 'my-app',                 // Optional: default package name
  timeout: 5000,                            // Optional: request timeout (ms)
  retryAttempts: 3                          // Optional: retry attempts
});
```

### Environment Variables
```env
LOG_SERVER_URL=http://your-test-server.com/api
LOG_PACKAGE_NAME=your-app
NODE_ENV=development
PORT=3001
```

## 💻 Basic Usage

### Log Levels

```typescript
// Info - Significant events
await logger.info('POST /api/users', 'auth', 'User registered', { userId: 123 });

// Warning - Potentially problematic situations
await logger.warning('GET /api/users', 'db', 'Slow query detected', { duration: '5s' });

// Error - Error conditions
await logger.error('POST /api/login', 'auth', 'Login failed', { reason: 'Invalid credentials' });

// Debug - Detailed debugging information
await logger.debug('GET /api/cache', 'cache', 'Cache hit', { key: 'user_123' });
```

### Route Handler Logging

```typescript
app.post('/api/users', async (req, res) => {
  try {
    await req.logger?.info('POST /api/users', 'user-service', 'Creating user', { email: req.body.email });
    
    const user = await User.create(req.body);
    
    res.status(201).json(user);
  } catch (error) {
    await req.logger?.error('POST /api/users', 'user-service', 'User creation failed', {
      error: error.message
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

## 🔄 Log Flow

```
Your Code
    ↓
logger.info/warning/error/debug()
    ↓
LoggerService.log()
    ↓
LoggerService.sendToServer()
    ↓
Axios HTTP POST to Test Server
    ↓
Test Server Receives Log
```

## 🧪 Testing

### Run Example Application
```bash
npm run dev
```
Starts the example Express app with logging integrated.

### Run Usage Examples
```bash
npm run examples
```
Executes 8 practical examples and sends logs to your Test Server.

### Build TypeScript
```bash
npm run build
```
Compiles TypeScript to JavaScript in the `dist/` folder.

## 📊 Log Structure

Every log follows this structure:

```json
{
  "stack": "POST /api/login",
  "level": "INFO",
  "package": "auth-service",
  "message": "User login successful",
  "timestamp": "2026-05-08T14:22:10.628Z",
  "metadata": {
    "userId": 123,
    "email": "user@example.com"
  }
}
```

## 🛡️ Best Practices

✅ **Use descriptive stack names** - Include HTTP method and path
✅ **Always add metadata** - Include context for debugging
✅ **Use appropriate log levels** - Correct level for each situation
✅ **Never log sensitive data** - No passwords, tokens, or PII
✅ **Use async/await** - Always await logger calls
✅ **Track request IDs** - Use `req.requestId` for tracing
✅ **Be specific** - Avoid generic messages
✅ **Include error details** - Log error message and stack

## 🔍 Example Usage Patterns

### Pattern 1: Database Operations
```typescript
await logger.debug('query', 'db', 'Executing query', { table: 'users' });
const users = await db.users.find();
await logger.info('query', 'db', 'Query successful', { count: users.length });
```

### Pattern 2: Error Handling
```typescript
try {
  await processPayment(orderId);
} catch (error) {
  await logger.error('processPayment', 'payment', 'Payment failed', {
    orderId,
    error: error.message,
    stack: error.stack
  });
}
```

### Pattern 3: Business Events
```typescript
await logger.info('order_create', 'order-service', 'Order created', {
  orderId,
  customerId,
  total: 99.99
});
```

### Pattern 4: Performance Monitoring
```typescript
const start = Date.now();
await heavyComputation();
const duration = Date.now() - start;

if (duration > 1000) {
  await logger.warning('computation', 'perf', 'Slow operation', { duration });
}
```

## 🚨 Troubleshooting

### Problem: Logs not reaching Test Server
**Solution**: 
- Verify `serverUrl` is correct
- Check Test Server is running
- Verify network connectivity
- Check firewall settings

### Problem: High latency
**Solution**:
- Logs are sent asynchronously, shouldn't block requests
- Check network latency to Test Server
- Consider batching logs

### Problem: Memory issues
**Solution**:
- Don't log large objects
- Summarize data in metadata
- Use appropriate log levels

## 📦 Dependencies

```json
{
  "axios": "HTTP client for server communication",
  "express": "Web framework (peer dependency)",
  "typescript": "Language (dev dependency)"
}
```

## 🎯 Next Steps

1. **Install**: `npm install`
2. **Configure**: Set `LOG_SERVER_URL` environment variable
3. **Read**: Review `QUICK_REFERENCE.md` for common patterns
4. **Integrate**: Follow `INTEGRATION_GUIDE.md` step-by-step
5. **Test**: Run `npm run dev` to test with example app
6. **Deploy**: Build with `npm run build`

## 📖 Additional Resources

- **API Reference**: See `LOGGING_MIDDLEWARE_README.md`
- **Integration Steps**: See `INTEGRATION_GUIDE.md`
- **Code Examples**: See `USAGE_EXAMPLES.ts`
- **Working App**: See `example.app.ts`
- **Quick Ref**: See `QUICK_REFERENCE.md`

## ✅ Status

**Development Status**: ✅ Complete
**Documentation**: ✅ Comprehensive
**Testing**: ✅ Example app included
**Production Ready**: ✅ Yes

---

**Ready to get started?** 
1. Run `npm install` to install dependencies
2. Read `QUICK_REFERENCE.md` for common usage patterns
3. Follow `INTEGRATION_GUIDE.md` to integrate into your app

**Questions?** Check the relevant documentation file above.
