/**
 * Entry point for starting the VAPI Queue Processor
 * Run this as a separate Node.js process: node ./dist/src/workers/start-vapi-processor.js
 */

import { config as dotenvConfig } from 'dotenv';
import VapiQueueProcessor from './vapi-queue-processor';
import { config } from '../config/env';

dotenvConfig();
process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully...');
  VapiQueueProcessor.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  VapiQueueProcessor.stop();
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception in VAPI Queue Processor:', error);
  VapiQueueProcessor.stop();
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection in VAPI Queue Processor:', reason);
  VapiQueueProcessor.stop();
  process.exit(1);
});

async function startProcessor() {
  try {
    console.log('Starting VAPI Queue Processor...');
    await VapiQueueProcessor.start();
  } catch (error) {
    console.error('Failed to start VAPI Queue Processor:', error);
    process.exit(1);
  }
}

startProcessor();
