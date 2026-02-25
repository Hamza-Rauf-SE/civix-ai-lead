import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { 
  setAutomatedActions, 
  addAutomatedAction, 
  updateAutomatedAction as updateAutomatedActionAction, 
  removeAutomatedAction,
  setLoading,
  setError
} from "@/redux/reducer/automatedActions";
import useCall from "./useCall";
import { REQUEST_TYPES } from "@/utils/types";

interface AutomatedAction {
  id: string;
  name: string;
  blockUnblock?: 'BLOCK' | 'UNBLOCK';
  markAsSold?: boolean;
  addDispositionTags?: boolean;
  removeDispositionTags?: boolean;
  smsDrips?: 'INCLUDE_IN' | 'EXCLUDE_FROM';
  emailDrips?: 'INCLUDE_IN' | 'EXCLUDE_FROM';
  smsAndEmailDrips?: 'INCLUDE_IN' | 'EXCLUDE_FROM';
  smsAndEmailDripsRestOfDay?: 'INCLUDE_IN' | 'EXCLUDE_FROM';
  assignToStage?: boolean;
  updateNotes?: boolean;
  postToWebhook?: boolean;
  sendTextMessage?: boolean;
  textMessageSchedule?: string;
  scheduleTextMessages?: boolean;
  sendEmail?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateAutomatedActionDto {
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
}

interface UpdateAutomatedActionDto {
  name?: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
}

interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5001";

export const useAutomatedActions = () => {
  const dispatch = useDispatch();
  const { automatedActions, loading } = useSelector((state: RootState) => state.automatedActionsReducer);

  const { triggerPostRequest: triggerGetRequest } = useCall<ApiResponse<{ automatedActions: AutomatedAction[] }>>(
    `${BASE_URL}/automated-actions`,
    REQUEST_TYPES.GET
  );

  const { triggerPostRequest: createAction } = useCall<ApiResponse<AutomatedAction>>(
    `${BASE_URL}/automated-actions/create`,
    REQUEST_TYPES.POST
  );

  const { triggerPostRequest: updateAction } = useCall<ApiResponse<AutomatedAction>>(
    `${BASE_URL}/automated-actions/update`,
    REQUEST_TYPES.PUT
  );

  const { triggerPostRequest: deleteAction } = useCall<ApiResponse<boolean>>(
    `${BASE_URL}/automated-actions`,
    REQUEST_TYPES.DELETE
  );

  const fetchAutomatedActions = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const response = await triggerGetRequest();
      if (response?.data?.automatedActions) {
        dispatch(setAutomatedActions(response.data.automatedActions));
      } else if (response?.data && Array.isArray(response.data)) {
        dispatch(setAutomatedActions(response.data));
      }
    } catch (error) {
      console.error("Error fetching automated actions:", error);
      dispatch(setError("Failed to fetch automated actions"));
    } finally {
      dispatch(setLoading(false));
    }
  }, [triggerGetRequest, dispatch]);

  const createAutomatedAction = useCallback(async (data: CreateAutomatedActionDto) => {
    try {
      const response = await createAction(data as unknown as Record<string, unknown>);
      if (response?.data) {
        dispatch(addAutomatedAction(response.data));
      }
      return response;
    } catch (error) {
      console.error("Error creating automated action:", error);
      dispatch(setError("Failed to create automated action"));
      throw error;
    }
  }, [createAction, dispatch]);

  const updateAutomatedAction = useCallback(async (id: string, data: UpdateAutomatedActionDto) => {
    try {
      const response = await updateAction({ id, ...data } as unknown as Record<string, unknown>);
      if (response?.data) {
        dispatch(updateAutomatedActionAction({ id, ...response.data }));
      }
      return response;
    } catch (error) {
      console.error("Error updating automated action:", error);
      dispatch(setError("Failed to update automated action"));
      throw error;
    }
  }, [updateAction, dispatch]);

  const deleteAutomatedAction = useCallback(async (id: string) => {
    try {
      const response = await deleteAction({}, `${BASE_URL}/automated-actions/${id}`);
      if (response?.data) {
        dispatch(removeAutomatedAction(id));
      }
      return response;
    } catch (error) {
      console.error("Error deleting automated action:", error);
      dispatch(setError("Failed to delete automated action"));
      throw error;
    }
  }, [deleteAction, dispatch]);

  return {
    automatedActions,
    loading,
    fetchAutomatedActions,
    createAutomatedAction,
    updateAutomatedAction,
    deleteAutomatedAction
  };
};
