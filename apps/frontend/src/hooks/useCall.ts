'use client';
import axios from 'axios';
import { REQUEST_TYPES } from '@/utils/types';
import { useCallback, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';

const REQUESTS = {
  get: axios.get,
  post: axios.post,
  put: axios.put,
  delete: axios.delete
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const useCall = <T = any>(url: string, requestType: REQUEST_TYPES) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState<T | undefined>(undefined);

  const accessToken = useAppSelector((state) => state.authReducer.accessToken);

  const config = accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {};

  const request = useCallback(
    async (body?: Record<string, unknown>, overrideUrl?: string) => {
      const callUrl = overrideUrl || url;
      if (!callUrl) return null;
      try {
        if (requestType === REQUEST_TYPES.GET) {
          setLoading(true);
          const response = await REQUESTS?.[requestType]?.(callUrl, config);
          setResponse(response?.data);
          return response?.data;
        }
        if (requestType === REQUEST_TYPES.POST || requestType === REQUEST_TYPES.PUT) {
          setLoading(true);
          const response = await REQUESTS?.[requestType]?.(callUrl, body, config);
          setResponse(response?.data);
          return response?.data;
        }
        if (requestType === REQUEST_TYPES.DELETE) {
          setLoading(true);
          const response = await REQUESTS.delete(callUrl, config);
          setResponse(response?.data);
          return response?.data;
        }
      } catch (error) {
        setError((error as Error)?.message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [requestType, url]
  );

  return {
    loading,
    error,
    response,
    triggerPostRequest: request
  };
};

export default useCall;
