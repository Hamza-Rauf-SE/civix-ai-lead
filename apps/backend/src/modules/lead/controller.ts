import leadService from './service';
import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { GetAllLeadsDto, UpdateLeadDto, CreateLeadDto, UpdateEmailDto, BulkCreateLeadDto } from './dto';
import * as util from 'util';

class LeadController {
  async createLead(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: CreateLeadDto = {
        ...req.body,
        createdById: user.id,
        organizationId: user.organization.id
      };
      const lead = await leadService.createLead(dto);
      const response: ApiResponse<typeof lead> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.LEAD_CREATED_SUCCESS,
        data: lead
      };
      res.status(HttpStatusCode.CREATED).json(response);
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

  async bulkCreateLead(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: BulkCreateLeadDto = {
        leads: req.body.leads.map((lead: any) => ({
          ...lead,
          createdById: user.id,
          organizationId: user.organization.id
        }))
      };

      const result = await leadService.bulkCreateLead(dto);

      // Determine the appropriate message based on results
      let message = ERRORS.BULK_LEAD_CREATED_SUCCESS;
      if (result.errorCount > 0 && result.successCount > 0) {
        message = ERRORS.BULK_LEAD_PARTIAL_SUCCESS;
      } else if (result.errorCount > 0 && result.successCount === 0) {
        message = ERRORS.BULK_LEAD_CREATION_FAILED;
      }

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message,
        data: result
      };
      res.status(HttpStatusCode.CREATED).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.BULK_LEAD_CREATION_FAILED,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async getAllLeads(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: GetAllLeadsDto = {
        pageNo: parseInt(req.query.pageNo as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10,
        receivedOnFrom: req.query.receivedOnFrom as string,
        receivedOnTo: req.query.receivedOnTo as string,
        vendor: req.query.vendor as string,
        state: req.query.state as string,
        localTime: req.query.localTime as string,
        dispositionTags: req.query.dispositionTags
          ? Array.isArray(req.query.dispositionTags)
            ? (req.query.dispositionTags as string[])
            : JSON.parse(req.query.dispositionTags as string)
          : undefined,
        excludeDispositionTags: req.query.excludeDispositionTags
          ? Array.isArray(req.query.excludeDispositionTags)
            ? (req.query.excludeDispositionTags as string[])
            : JSON.parse(req.query.excludeDispositionTags as string)
          : undefined,
        search: req.query.search as string,
        showBlocked: req.query.showBlocked ? req.query.showBlocked === 'true' : undefined,
        organizationId: user.organization.id
      };
      const result = await leadService.getAllLeads(dto);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.LEADS_FETCHED_SUCCESSFULLY,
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

  async updateLead(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: UpdateLeadDto = {
        ...req.body,
        createdById: user.id,
        organizationId: user.organization.id
      };
      const result = await leadService.updateLead(dto);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.LEAD_UPDATED_SUCCESS,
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

  async deleteLead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleteResponse = await leadService.deleteLead(id);
      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: 'Lead deleted successfully',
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

  async updateEmail(req: Request, res: Response) {
    try {
      try {
        console.log(util.inspect(req.body, { depth: null, colors: true, maxArrayLength: null, breakLength: Infinity }));
      } catch (error) {
        console.log('error printing request body:', error);
      }

      const message = req.body?.message ?? {};
      const toolCalls = message.toolCallList ?? message.toolCalls ?? [];

      if (!toolCalls.length) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
          results: [
            {
              toolCallId: 'unknown',
              result: { ok: false, error: 'NO_TOOL_CALLS' }
            }
          ]
        });
      }

      const results = [];

      for (const tc of toolCalls) {
        const toolName = tc?.name ?? tc?.function?.name;
        let args;

        if (tc?.arguments) {
          if (typeof tc.arguments === 'string') {
            try {
              args = JSON.parse(tc.arguments);
            } catch (error) {
              args = {};
            }
          } else {
            args = tc.arguments;
          }
        } else if (tc?.function?.parameters) {
          args = tc.function.parameters;
        } else {
          args = {};
        }

        const toolCallId = tc?.id ?? 'unknown';

        try {
          if (toolName !== 'update_email') {
            results.push({
              toolCallId,
              result: { ok: false, error: 'UNHANDLED_TOOL', toolName }
            });
            continue;
          }

          console.log('Tool call data:', tc);
          console.log('Function data:', tc.function);

          let userId = '';
          let email = '';

          if (tc.function && tc.function.arguments) {
            if (typeof tc.function.arguments === 'string') {
              try {
                const parsed = JSON.parse(tc.function.arguments);
                userId = parsed.userId || '';
                email = parsed.email || '';
              } catch (e) {
                console.error('Failed to parse arguments string:', e);
              }
            } else {
              userId = tc.function.arguments.userId || '';
              email = tc.function.arguments.email || '';
            }
          }

          console.log('Extracted arguments:', { userId, email });

          const dto: UpdateEmailDto = {
            userId: String(userId),
            email: String(email)
          };

          const result = await leadService.updateEmail(dto);
          results.push({
            toolCallId,
            result
          });
        } catch (error: any) {
          console.error('[update_email] handler error:', error);
          results.push({
            toolCallId,
            result: { ok: false, error: 'SERVER_ERROR', message: error.message }
          });
        }
      }

      return res.status(HttpStatusCode.OK).json({ results });
    } catch (error: any) {
      console.error('Error handling update email:', error);
      return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
        results: [
          {
            toolCallId: 'unknown',
            result: { ok: false, error: 'INTERNAL_SERVER_ERROR', message: error.message }
          }
        ]
      });
    }
  }
}

export default new LeadController();
