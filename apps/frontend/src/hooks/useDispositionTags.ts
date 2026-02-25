import { useState, useCallback } from "react";
import useCall from "./useCall";
import { REQUEST_TYPES } from "@/utils/types";
import { useAppDispatch } from "@/redux/hooks";
import { setDispositionTags, addDispositionTag, updateDispositionTag as updateDispositionTagAction, removeDispositionTag, setLoading, setError } from "@/redux/reducer/dispositionTags";

interface DispositionTag {
  id: string;
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateDispositionTagDto {
  name: string;
  backgroundColor?: string;
  fontColor?: string;
}

interface UpdateDispositionTagDto {
  name?: string;
  backgroundColor?: string;
  fontColor?: string;
}

interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5001";

export const useDispositionTags = () => {
  const dispatch = useAppDispatch();
  const [localLoading, setLocalLoading] = useState(false);

  const { triggerPostRequest: triggerGetRequest } = useCall<ApiResponse<{ dispositionTags: DispositionTag[] }>>(
    `${BASE_URL}/disposition-tags`,
    REQUEST_TYPES.GET
  );

  const { triggerPostRequest: createTag } = useCall<ApiResponse<DispositionTag>>(
    `${BASE_URL}/disposition-tags/create`,
    REQUEST_TYPES.POST
  );

  const { triggerPostRequest: updateTag } = useCall<ApiResponse<DispositionTag>>(
    `${BASE_URL}/disposition-tags/update`,
    REQUEST_TYPES.PUT
  );

  const { triggerPostRequest: deleteTag } = useCall<ApiResponse<boolean>>(
    `${BASE_URL}/disposition-tags`,
    REQUEST_TYPES.DELETE
  );

  const fetchDispositionTags = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      setLocalLoading(true);
      const response = await triggerGetRequest();
      if (response?.data?.dispositionTags) {
        dispatch(setDispositionTags(response.data.dispositionTags));
      } else if (response?.data && Array.isArray(response.data)) {
        dispatch(setDispositionTags(response.data));
      }
    } catch (error: unknown) {
      console.error("Error fetching disposition tags:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch disposition tags";
      dispatch(setError(errorMessage));
    } finally {
      dispatch(setLoading(false));
      setLocalLoading(false);
    }
  }, [triggerGetRequest, dispatch]);

  const createDispositionTag = useCallback(async (data: CreateDispositionTagDto) => {
    try {
      dispatch(setLoading(true));
      setLocalLoading(true);
      const response = await createTag(data as unknown as Record<string, unknown>);
      if (response?.data) {
        dispatch(addDispositionTag(response.data));
      }
      return response;
    } catch (error: unknown) {
      console.error("Error creating disposition tag:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to create disposition tag";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
      setLocalLoading(false);
    }
  }, [createTag, dispatch]);

  const updateDispositionTag = useCallback(async (id: string, data: UpdateDispositionTagDto) => {
    try {
      dispatch(setLoading(true));
      setLocalLoading(true);
      const response = await updateTag({ id, ...data } as unknown as Record<string, unknown>);
      if (response?.data) {
        dispatch(updateDispositionTagAction({ id, ...response.data }));
      }
      return response;
    } catch (error: unknown) {
      console.error("Error updating disposition tag:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to update disposition tag";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
      setLocalLoading(false);
    }
  }, [updateTag, dispatch]);

  const deleteDispositionTag = useCallback(async (id: string) => {
    try {
      dispatch(setLoading(true));
      setLocalLoading(true);
      const response = await deleteTag({}, `${BASE_URL}/disposition-tags/${id}`);
      if (response?.data) {
        dispatch(removeDispositionTag(id));
      }
      return response;
    } catch (error: unknown) {
      console.error("Error deleting disposition tag:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to delete disposition tag";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
      setLocalLoading(false);
    }
  }, [deleteTag, dispatch]);

  return {
    loading: localLoading,
    fetchDispositionTags,
    createDispositionTag,
    updateDispositionTag,
    deleteDispositionTag
  };
};