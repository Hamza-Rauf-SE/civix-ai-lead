import { HTTP400Error, HTTP404Error, HTTP500Error } from '.';
import setupLogger from '../config/logger';

const logger = setupLogger('ErrorHandler');

class ErrorHandler {
  public handleError(err: Error) {
    logger.error('Error message from the centralized error-handling component', err);
  }

  public isTrustedError(error: Error) {
    if (error instanceof HTTP400Error) return error.isOperational;
    else if (error instanceof HTTP500Error) return error.isOperational;
    else if (error instanceof HTTP404Error) return error.isOperational;

    return false;
  }
}
export const errorHandler = new ErrorHandler();
