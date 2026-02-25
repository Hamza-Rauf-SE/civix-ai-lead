import { NextFunction, Request, Response } from 'express';
import setupLogger from '../config/logger';
import { HttpStatusCode } from '../errors';
import { errorHandler } from '../errors/errorHandler';
import AuthMiddleware from './auth.middleware';
import ValidateMiddleware from './validate.middleware';
const { handleError, isTrustedError } = errorHandler;
const logger = setupLogger('General Error');

type ExpressMethod<T> = (req: Request, res: Response, next: NextFunction) => Promise<T>;

export const catchAsync = <T>(fn: ExpressMethod<T>) => {
  return (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    return fn(req, res, next)
      .then((data) => {
        return res.status(HttpStatusCode.SUCCESS).json({
          status: 'success',
          data
        });
      })
      .catch((error) => {
        logger.error(error);
        handleError(error);
        if (!isTrustedError(error)) {
          return res.status(HttpStatusCode.INTERNAL_SERVER).json({
            message: 'Internal Server Error'
          });
        }
        return res.status(error.httpCode).json({
          message: error.message
        });
      });
  };
};

export { AuthMiddleware, ValidateMiddleware };
