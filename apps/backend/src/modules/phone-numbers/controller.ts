import PhoneNumberService from './service';
import { Request, Response } from 'express';
import { User } from '../../db/entities/User';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { PhoneNumberStatus, PurchasePhoneNumberDto } from './dto';

class PhoneNumberController {
  async purchaseNumber(req: Request, res: Response) {
    const dto = req.body;

    try {
      const purchasedPhoneNumbers = await PhoneNumberService.purchaseNumber(dto, req.user);

      const response: ApiResponse<typeof purchasedPhoneNumbers> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.PHONE_NUMBER_PURCHASED_SUCCESSFULLY,
        data: purchasedPhoneNumbers
      };

      return res.status(HttpStatusCode.CREATED).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async getAllPhoneNumbers(req: Request, res: Response) {
    try {
      const user = req.user as User;
      const phoneNumbers = await PhoneNumberService.getAllPhoneNumbers(user);

      const response: ApiResponse<typeof phoneNumbers> = {
        status: HttpStatusCode.OK,
        message: ERRORS.PHONE_NUMBERS_FETCHED_SUCCESSFULLY,
        data: phoneNumbers
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async updatePhoneNumber(req: Request, res: Response) {
    try {
      const updatedPhoneNumber = await PhoneNumberService.UpdatePhoneNumber(req.body, req.user);

      const response: ApiResponse<typeof updatedPhoneNumber> = {
        status: HttpStatusCode.OK,
        message: ERRORS.PHONE_NUMBER_UPDATED_SUCCESSFULLY,
        data: updatedPhoneNumber
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async vapiOutboundCall(req: Request, res: Response) {
    try {
      const callResponse = await PhoneNumberService.vapiOutboundCall(req.body, req.user);

      const response: ApiResponse<typeof callResponse> = {
        status: HttpStatusCode.OK,
        message: ERRORS.VAPI_OUTBOUND_CALL_SUCCESS,
        data: callResponse
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }
}

export default new PhoneNumberController();
