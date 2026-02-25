import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { CreateAgentDto, UpdateAgentDto, GetAllAgentsDto, GetVapiBillingDto } from './dto';
import vapiAgentsService from './service';
import dbManager from '../../db/manager';
import { Lead } from '../../db/entities';

class VapiAgentsController {
  async createAgent(req: Request, res: Response) {
    try {
      console.log(req.body);
      const user = req.user;
      const dto: CreateAgentDto = {
        ...req.body
      };
      const result = await vapiAgentsService.createAgent(dto, user.id);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.AGENT_CREATED_SUCCESS,
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async updateAgent(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: UpdateAgentDto = {
        ...req.body
      };
      const result = await vapiAgentsService.updateAgent(dto, user.id);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AGENT_UPDATED_SUCCESS,
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async deleteAgent(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleteResponse = await vapiAgentsService.deleteAgent(id);
      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AGENT_DELETED_SUCCESS,
        data: deleteResponse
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

  async getAllAgents(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: GetAllAgentsDto = {
        pageNo: parseInt(req.query.pageNo as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10
      };
      const result = await vapiAgentsService.getAllAgents(dto, user.id);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AGENTS_FETCHED_SUCCESS,
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async getVapiBilling(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: GetVapiBillingDto = {
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
      };

      const result = await vapiAgentsService.getVapiBilling(user, dto);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: 'VAPI billing data retrieved successfully',
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error getting VAPI billing data:', error);
      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async handleCallEndWebhook(req: Request, res: Response) {
    try {
      console.log('Received VAPI call end webhook:', JSON.stringify(req.body, null, 2));

      const { message } = req.body;

      if (message?.type === 'end-of-call-report') {
        const callId = message.call?.id;
        const summary = message.analysis?.summary;

        if (callId && summary) {
          // Find the lead with this call ID and update notes
          const leadRepository = await dbManager.getRepository(Lead);
          const lead = await leadRepository.findOne({ where: { vapiCallId: callId } });

          if (lead) {
            // Append the call summary to existing notes
            const existingNotes = lead.notes || '';
            const callSummary = `\n\n[Call Summary - ${new Date().toISOString()}]: ${summary}`;
            const updatedNotes = existingNotes + callSummary;

            await leadRepository.update({ id: lead.id }, { notes: updatedNotes });

            console.log(`Updated lead ${lead.id} with call summary for call ${callId}`);
          } else {
            console.log(`No lead found with call ID: ${callId}`);
          }
        } else {
          console.log('Missing call ID or summary in webhook payload');
        }
      } else {
        console.log('Received webhook with unexpected message type:', message?.type);
      }

      // Always return 200 to acknowledge receipt
      res.status(HttpStatusCode.OK).json({ message: 'Webhook received successfully' });
    } catch (error: any) {
      console.error('Error processing VAPI call end webhook:', error);
      // Still return 200 to prevent webhook retries
      res.status(HttpStatusCode.OK).json({ message: 'Webhook received but processing failed' });
    }
  }
}

export default new VapiAgentsController();
