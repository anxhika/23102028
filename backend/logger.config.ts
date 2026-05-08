/**
 * Logger Configuration
 * Update with your actual Test Server endpoint
 */

import { LoggerConfig } from './logger.types';

const loggerConfig: LoggerConfig = {
  // Replace with your actual Test Server URL
  serverUrl: process.env.LOG_SERVER_URL || 'http://localhost:3000/api',
  
  // Default package name for logs
  defaultPackage: 'app',
  
  // Request timeout in milliseconds
  timeout: 5000,
  
  // Number of retry attempts for failed log submissions
  retryAttempts: 3
};

export default loggerConfig;
