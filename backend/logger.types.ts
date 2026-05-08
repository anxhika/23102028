/**
 * Logging Middleware Package
 * Reusable logging service for event and error logging
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR'
}

export interface LogEntry {
  stack: string;
  level: LogLevel;
  package: string;
  message: string;
  timestamp?: string;
  metadata?: Record<string, unknown>;
}

export interface LoggerConfig {
  serverUrl: string;
  defaultPackage?: string;
  timeout?: number;
  retryAttempts?: number;
}
