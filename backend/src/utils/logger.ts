/**
 * Logging utility
 */

import winston from 'winston';
import { defaultConfig } from '../config/default';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom format
const customFormat = printf(({ level, message, timestamp, stack }: {
  level: string;
  message: string;
  timestamp: string;
  stack?: string;
}) => {
  if (stack) {
    return `${timestamp} [${level}]: ${message}\n${stack}`;
  }
  return `${timestamp} [${level}]: ${message}`;
});

// Create logger
export const logger = winston.createLogger({
  level: defaultConfig.logging.level,
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    customFormat
  ),
  transports: [
    // File transport
    new winston.transports.File({
      filename: defaultConfig.logging.file,
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
  ],
});

// Console transport for development
if (defaultConfig.logging.console) {
  logger.add(
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'HH:mm:ss' }),
        customFormat
      ),
    })
  );
}

export default logger;
