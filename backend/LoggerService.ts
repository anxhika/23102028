import axios, { AxiosInstance } from 'axios';
import { LogEntry, LogLevel, LoggerConfig } from './logger.types';

export class LoggerService {
  private serverUrl: string;
  private defaultPackage: string;
  private timeout: number;
  private retryAttempts: number;
  private axiosInstance: AxiosInstance;

  constructor(config: LoggerConfig) {
    if (!config.serverUrl) {
      throw new Error('Server URL is required in LoggerConfig');
    }

    this.serverUrl = config.serverUrl;
    this.defaultPackage = config.defaultPackage || 'app';
    this.timeout = config.timeout || 5000;
    this.retryAttempts = config.retryAttempts || 3;

    this.axiosInstance = axios.create({
      timeout: this.timeout,
      baseURL: this.serverUrl
    });
  }

  /**
   * Main logging function matching the required signature
   * Log(stack, level, package, message)
   */
  async log(
    stack: string,
    level: LogLevel,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    const logEntry: LogEntry = {
      stack,
      level,
      package: packageName || this.defaultPackage,
      message,
      timestamp: new Date().toISOString(),
      metadata
    };

    await this.sendToServer(logEntry);
  }

  /**
   * Convenience methods for different log levels
   */
  async debug(stack: string, packageName: string, message: string, metadata?: Record<string, unknown>): Promise<void> {
    await this.log(stack, LogLevel.DEBUG, packageName, message, metadata);
  }

  async info(stack: string, packageName: string, message: string, metadata?: Record<string, unknown>): Promise<void> {
    await this.log(stack, LogLevel.INFO, packageName, message, metadata);
  }

  async warning(stack: string, packageName: string, message: string, metadata?: Record<string, unknown>): Promise<void> {
    await this.log(stack, LogLevel.WARNING, packageName, message, metadata);
  }

  async error(stack: string, packageName: string, message: string, metadata?: Record<string, unknown>): Promise<void> {
    await this.log(stack, LogLevel.ERROR, packageName, message, metadata);
  }

  /**
   * Send log entry to the Test Server with retry logic
   */
  private async sendToServer(logEntry: LogEntry, attempt: number = 1): Promise<void> {
    try {
      await this.axiosInstance.post('/logs', logEntry);
    } catch (error) {
      if (attempt < this.retryAttempts) {
        // Retry with exponential backoff
        const delay = Math.pow(2, attempt) * 100;
        await new Promise(resolve => setTimeout(resolve, delay));
        await this.sendToServer(logEntry, attempt + 1);
      } else {
        // Log to console as fallback
        console.error('[Logger Fallback]', logEntry);
        throw error;
      }
    }
  }
}
