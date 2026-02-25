import { Request, Response } from 'express';
import twilioService from './service';
import { ApiResponse } from '../../types/response';
import { ERRORS, HttpStatusCode } from '../../constant';
import { VoiceRequest, GetBillingDto, BillingResponseDto } from './dto';
import { User } from '../../db/entities/User';

class TwilioController {
  // /**
  //  * POST /twilio/sms
  //  */
  // async sendSms(req: Request, res: Response) {
  //   try {
  //     const sid = await twilioService.sendSms(req.body);
  //     const response: ApiResponse<{ sid: string }> = {
  //       status: HttpStatusCode.OK,
  //       message: ERRORS.SMS_SENT_SUCCESS,
  //       data: { sid }
  //     };
  //     res.status(HttpStatusCode.OK).json(response);
  //   } catch (error: any) {
  //     const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
  //     const response: ApiResponse<null> = {
  //       status,
  //       message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
  //       data: null
  //     };
  //     res.status(status).json(response);
  //   }
  // }
  /**
   * GET /twilio/token
   */
  async generateToken(req: Request, res: Response) {
    try {
      const user = req.user as User;
      const token = await twilioService.generateToken(user);
      const response: ApiResponse<{ token: string }> = {
        status: HttpStatusCode.OK,
        message: ERRORS.TOKEN_GENERATED_SUCCESS,
        data: { token }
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
  /**
   * POST /twilio/voice
   * Returns TwiML XML
   */
  async voice(req: VoiceRequest, res: Response) {
    try {
      const { From, To, AccountSid, CallerId } = req.body as {
        From: string;
        To?: string;
        AccountSid: string;
        CallerId?: string;
      };
      const twimlXml = await twilioService.generateVoiceResponse(From, To, AccountSid, CallerId);
      res.type('text/xml').send(twimlXml);
    } catch (error: any) {
      console.log('error in webhook voice', error);
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async dialActionStatus(req: VoiceRequest, res: Response) {
    try {
      res.type('text/xml').send('<Response/>');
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

  async callStatus(req: VoiceRequest, res: Response) {
    try {
      console.info('CALL STATUS:', req.body);
      res.type('text/xml').send('<Response/>');
    } catch (error: any) {
      console.log('error in webhook callStatus', error);
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async getBilling(req: Request, res: Response) {
    try {
      const user = req.user as User;
      const dto: GetBillingDto = {
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string
      };

      const billingData = await twilioService.getBillingData(user, dto);

      const response: ApiResponse<BillingResponseDto> = {
        status: HttpStatusCode.OK,
        message: 'Billing data retrieved successfully',
        data: billingData
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error getting billing data:', error);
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

export default new TwilioController();
