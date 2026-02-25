"use client";
import { useState, useEffect } from "react";
import { GET_PIPELINES_ROUTE, CREATE_PIPELINE_ROUTE, DELETE_PIPELINE_ROUTE, UPDATE_PIPELINE_ROUTE } from "@/utils/constants";
import { REQUEST_TYPES, Pipeline, PipelinesResponse, PipelineFormValues, UpdatePipelineFormValues } from "@/utils/types";
import { transformToScheduleTime } from "@/utils/functions";
import useCall from "./useCall";

interface UsePipelinesReturn {
  pipelines: Pipeline[];
  createPipeline: (data: PipelineFormValues) => Promise<{ success: boolean; error?: string }>;
  updatePipeline: (data: UpdatePipelineFormValues) => Promise<{ success: boolean; error?: string }>;
  deletePipeline: (id: string) => Promise<{ success: boolean; error?: string }>;
  loading: boolean;
  createLoading: boolean;
  updateLoading: boolean;
  deleteLoading: boolean;
  refreshPipelines: () => Promise<void>;
}

const usePipelines = (): UsePipelinesReturn => {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { triggerPostRequest: fetchPipelines, loading } = useCall<{ data: PipelinesResponse }>(GET_PIPELINES_ROUTE, REQUEST_TYPES.GET);

  const { triggerPostRequest: createPipelineRequest } = useCall(CREATE_PIPELINE_ROUTE, REQUEST_TYPES.POST);

  const { triggerPostRequest: updatePipelineRequest } = useCall(UPDATE_PIPELINE_ROUTE, REQUEST_TYPES.PUT);

  const { triggerPostRequest: deletePipelineRequest } = useCall(DELETE_PIPELINE_ROUTE, REQUEST_TYPES.DELETE);

  const loadPipelines = async () => {
    try {
      const response = await fetchPipelines(undefined, `${GET_PIPELINES_ROUTE}?pageNo=1&pageSize=50`);
      if (response?.data?.pipelines) {
        setPipelines(response.data.pipelines);
      }
    } catch (error: unknown) {
      console.error("Error fetching pipelines:", error instanceof Error ? error.message : "Unknown error");
    }
  };

  useEffect(() => {
    loadPipelines();
  }, []);

  const createPipeline = async (data: PipelineFormValues): Promise<{ success: boolean; error?: string }> => {
    setCreateLoading(true);
    try {
      const scheduleDateTime = transformToScheduleTime(data.scheduleDate, data.time, data.period);

      const createData = {
        name: data.name,
        agentId: data.agentId,
        leadIds: data.leads,
        scheduleDateTime: scheduleDateTime
      };

      const response = await createPipelineRequest(createData);

      if (response) {
        await loadPipelines();
        return { success: true };
      }
      return { success: false, error: "Failed to create pipeline" };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Error creating pipeline";
      return { success: false, error: errorMessage };
    } finally {
      setCreateLoading(false);
    }
  };

  const updatePipeline = async (data: UpdatePipelineFormValues): Promise<{ success: boolean; error?: string }> => {
    setUpdateLoading(true);
    try {
      const scheduleDateTime = transformToScheduleTime(data.scheduleDate, data.time, data.period);

      const updateData = {
        id: data.id,
        name: data.name,
        agentId: data.agentId,
        leadIds: data.leads,
        scheduleDateTime: scheduleDateTime
      };

      const response = await updatePipelineRequest(updateData);

      if (response) {
        await loadPipelines();
        return { success: true };
      }
      return { success: false, error: "Failed to update pipeline" };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Error updating pipeline";
      return { success: false, error: errorMessage };
    } finally {
      setUpdateLoading(false);
    }
  };

  const deletePipeline = async (id: string): Promise<{ success: boolean; error?: string }> => {
    setDeleteLoading(true);
    try {
      const response = await deletePipelineRequest(undefined, `${DELETE_PIPELINE_ROUTE}/${id}`);
      if (response) {
        await loadPipelines();
        return { success: true };
      }
      return { success: false, error: "Failed to delete pipeline" };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Error deleting pipeline";
      return { success: false, error: errorMessage };
    } finally {
      setDeleteLoading(false);
    }
  };

  return {
    pipelines,
    createPipeline,
    updatePipeline,
    deletePipeline,
    loading,
    createLoading,
    updateLoading,
    deleteLoading,
    refreshPipelines: loadPipelines
  };
};

export default usePipelines;
