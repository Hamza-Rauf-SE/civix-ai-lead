import { ERRORS } from '../constant';
import { HttpStatusCode } from '../errors';
import AuthService from '../modules/auth/service';
import { HTTP400Error } from '../errors/http400.error';
import { NextFunction, Request, Response } from 'express';

class AuthMiddleware {
  async authorization(req: Request, res: Response, next: NextFunction) {
    try {
      const authorization = req.headers['authorization'] || '';
      if (!authorization) throw new HTTP400Error(ERRORS.USER_NOT_AUTHORIZED);

      const splits = authorization?.split(' ');

      if (splits?.[0] !== 'Bearer' || !splits?.[1]) throw new HTTP400Error(ERRORS.USER_NOT_AUTHORIZED);

      const accessToken = splits?.[1];

      if (!accessToken) throw new HTTP400Error(ERRORS.USER_NOT_AUTHORIZED);

      let user = null;
      user = await AuthService.verifyAccessToken(accessToken);
      if (!user) throw new HTTP400Error(ERRORS.USER_NOT_AUTHORIZED);
      req.user = user;

      next();
    } catch (err) {
      res.status(HttpStatusCode.UNAUTHORIZED).send({
        message: ERRORS.USER_NOT_AUTHORIZED,
        status: HttpStatusCode.UNAUTHORIZED
      });
      return;
    }
  }
}

export default new AuthMiddleware();
