/**
 * Usage Guide - Logging Middleware
 * 
 * This file demonstrates different usage patterns for the logging middleware
 */

import { LoggerService, LogLevel } from './index';
import loggerConfig from './logger.config';

// Initialize the logger
const logger = new LoggerService(loggerConfig);

/**
 * Example 1: Basic Logging
 */
async function example1_basicLogging() {
  console.log('\n=== Example 1: Basic Logging ===');
  
  // Using convenience methods
  await logger.info('EXAMPLE_1', 'demo', 'This is an info message', { data: 'sample' });
  await logger.warning('EXAMPLE_1', 'demo', 'This is a warning message');
  await logger.error('EXAMPLE_1', 'demo', 'This is an error message');
  await logger.debug('EXAMPLE_1', 'demo', 'This is a debug message', { debugInfo: true });
}

/**
 * Example 2: Logging with Metadata
 */
async function example2_loggingWithMetadata() {
  console.log('\n=== Example 2: Logging with Metadata ===');
  
  const userId = 'user_456';
  const action = 'profile_update';
  
  await logger.info(
    'PUT /api/user/profile',
    'user-service',
    'User profile updated',
    {
      userId,
      action,
      fields: ['name', 'email'],
      timestamp: new Date().toISOString()
    }
  );
}

/**
 * Example 3: Error Logging with Stack Trace
 */
async function example3_errorLogging() {
  console.log('\n=== Example 3: Error Logging ===');
  
  try {
    // Simulate an error
    throw new Error('Database connection failed');
  } catch (error) {
    await logger.error(
      'GET /api/users',
      'database-service',
      'Failed to fetch users from database',
      {
        error: (error as Error).message,
        stack: (error as Error).stack,
        query: 'SELECT * FROM users',
        retryable: true
      }
    );
  }
}

/**
 * Example 4: Request/Response Logging
 */
async function example4_requestResponseLogging() {
  console.log('\n=== Example 4: Request/Response Logging ===');
  
  const requestId = 'req_789';
  const startTime = Date.now();
  
  // Log incoming request
  await logger.debug(
    'POST /api/login',
    'auth-middleware',
    'Incoming authentication request',
    {
      requestId,
      method: 'POST',
      path: '/api/login',
      ip: '192.168.1.1',
      userAgent: 'Mozilla/5.0...'
    }
  );
  
  // Simulate processing...
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Log response
  const duration = Date.now() - startTime;
  await logger.info(
    'POST /api/login',
    'auth-middleware',
    'Authentication request completed',
    {
      requestId,
      statusCode: 200,
      duration: `${duration}ms`,
      success: true
    }
  );
}

/**
 * Example 5: Business Event Logging
 */
async function example5_businessEventLogging() {
  console.log('\n=== Example 5: Business Event Logging ===');
  
  const orderId = 'order_12345';
  
  // Log order creation
  await logger.info(
    'POST /api/orders',
    'order-service',
    'New order created',
    {
      orderId,
      customerId: 'cust_999',
      total: 99.99,
      items: 3
    }
  );
  
  // Log order processing
  await logger.info(
    'PROCESS /api/orders',
    'order-service',
    'Order payment processed',
    {
      orderId,
      paymentMethod: 'credit_card',
      amount: 99.99,
      status: 'completed'
    }
  );
  
  // Log order shipment
  await logger.info(
    'SHIP /api/orders',
    'fulfillment-service',
    'Order shipped',
    {
      orderId,
      carrier: 'FedEx',
      trackingNumber: 'FX123456789',
      estimatedDelivery: '2026-05-12'
    }
  );
}

/**
 * Example 6: Performance Monitoring
 */
async function example6_performanceMonitoring() {
  console.log('\n=== Example 6: Performance Monitoring ===');
  
  const operationName = 'heavy_computation';
  const startTime = Date.now();
  
  // Simulate heavy computation
  let result = 0;
  for (let i = 0; i < 1000000; i++) {
    result += Math.sqrt(i);
  }
  
  const duration = Date.now() - startTime;
  
  if (duration > 100) {
    await logger.warning(
      'COMPUTE /api/calculate',
      'performance-monitor',
      'Slow operation detected',
      {
        operationName,
        duration: `${duration}ms`,
        threshold: '100ms',
        status: 'slow'
      }
    );
  } else {
    await logger.debug(
      'COMPUTE /api/calculate',
      'performance-monitor',
      'Operation completed within acceptable time',
      {
        operationName,
        duration: `${duration}ms`
      }
    );
  }
}

/**
 * Example 7: API Integration Logging
 */
async function example7_apiIntegrationLogging() {
  console.log('\n=== Example 7: API Integration Logging ===');
  
  const externalApiName = 'payment-gateway';
  
  // Log API call attempt
  await logger.debug(
    'CALL /payment-gateway',
    'payment-service',
    'Calling external payment API',
    {
      apiName: externalApiName,
      endpoint: 'https://api.payment-gateway.com/charge',
      amount: 99.99
    }
  );
  
  // Log API success
  await logger.info(
    'CALL /payment-gateway',
    'payment-service',
    'External API call successful',
    {
      apiName: externalApiName,
      transactionId: 'txn_abc123',
      status: 'success',
      responseTime: '250ms'
    }
  );
}

/**
 * Example 8: Security Event Logging
 */
async function example8_securityLogging() {
  console.log('\n=== Example 8: Security Event Logging ===');
  
  // Log failed authentication
  await logger.warning(
    'POST /api/login',
    'security',
    'Failed login attempt',
    {
      email: 'attacker@example.com',
      ip: '192.168.1.100',
      reason: 'invalid_credentials',
      attempts: 3
    }
  );
  
  // Log suspicious activity
  await logger.warning(
    'GET /api/users/*/password',
    'security',
    'Suspicious pattern detected: potential unauthorized access attempt',
    {
      ip: '192.168.1.100',
      pattern: 'mass_user_access',
      requestCount: 50,
      timeWindow: '5_minutes'
    }
  );
  
  // Log permission denied
  await logger.warning(
    'DELETE /api/users/123',
    'security',
    'Unauthorized access attempt',
    {
      userId: 'user_456',
      attemptedResource: 'user_123',
      requiredRole: 'admin',
      userRole: 'user'
    }
  );
}

/**
 * Run all examples
 */
async function runAllExamples() {
  try {
    await example1_basicLogging();
    await example2_loggingWithMetadata();
    await example3_errorLogging();
    await example4_requestResponseLogging();
    await example5_businessEventLogging();
    await example6_performanceMonitoring();
    await example7_apiIntegrationLogging();
    await example8_securityLogging();
    
    console.log('\n✓ All examples completed! Check your Test Server for the logs.');
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Uncomment to run examples
// runAllExamples();

export {
  example1_basicLogging,
  example2_loggingWithMetadata,
  example3_errorLogging,
  example4_requestResponseLogging,
  example5_businessEventLogging,
  example6_performanceMonitoring,
  example7_apiIntegrationLogging,
  example8_securityLogging,
  runAllExamples
};
