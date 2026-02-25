import authService from './service';
import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';

class AuthController {
  async register(req: Request, res: Response) {
    try {
      const user = await authService.register(req.body);
      const response: ApiResponse<typeof user> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.USER_REGISTERED_SUCCESS,
        data: user
      };
      res.status(HttpStatusCode.CREATED).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG
      };
      res.status(status).json(response);
    }
  }

  async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.USER_LOGIN_SUCCESS,
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG
      };
      res.status(status).json(response);
    }
  }

  async updateAccessToken(req: Request, res: Response) {
    try {
      const session = await authService.updateAccessToken(req.body);
      const response: ApiResponse<typeof session> = {
        status: HttpStatusCode.OK,
        message: ERRORS.ACCESS_TOKEN_REFRESH_SUCCESS,
        data: session
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG
      };
      res.status(status).json(response);
    }
  }
}

export default new AuthController();
