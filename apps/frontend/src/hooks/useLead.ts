/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useForm } from "react-hook-form";
import useCall from "@/hooks/useCall";
import { FilterLeadsSchema } from "@/utils/schemas";
import { buildLeadsQueryParams, leadsMapper } from "@/utils/functions";
import {
  LEAD_VENDORS_OPTIONS,
  US_STATE_OPTIONS,
  TIMEZONES_OPTIONS,
  ONLY_SHOW_OPTIONS,
  GET_LEAD_ROUTE
} from "@/utils/constants";
import { yupResolver } from "@hookform/resolvers/yup";
import { REQUEST_TYPES } from "@/utils/types";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { setLeads } from "@/redux/reducer/leads";

const useLeads = () => {
  const dispatch = useAppDispatch();
  const tableData = useAppSelector((state) => state.leadsReducer.leads);
  const [pagination, setPagination] = useState({
    page: 0,
    pageSize: 10,
    total: 0,
    totalPages: 0
  });
  
  const { control, reset, getValues } = useForm({
    resolver: yupResolver(FilterLeadsSchema),
    defaultValues: {
      leadVendors: LEAD_VENDORS_OPTIONS[0].value,
      states: US_STATE_OPTIONS[0].value,
      timeZones: TIMEZONES_OPTIONS[0].value,
      onlyShow: ONLY_SHOW_OPTIONS[0].value,
      includedTags: [],
      excludedTags: [],
      namePhoneEmail: "",
      isBlocked: false
    }
  });

  const { triggerPostRequest, loading } = useCall(GET_LEAD_ROUTE, REQUEST_TYPES.GET);

  const cleanFilters = (filters: any) => {
    Object.keys(filters).forEach((key) => {
      if (filters[key] === "all" || filters[key] === "none") {
        filters[key] = "";
      }
      if (Array.isArray(filters[key])) {
        filters[key] = filters[key].join(",");
      }
    });
    return filters;
  };

  const fetchLeads = async (pageNo: number = pagination.page + 1, pageSize: number = pagination.pageSize) => {
    let filters = getValues();
    filters = cleanFilters(filters);
    const queryString = buildLeadsQueryParams(filters);
    const fullUrl = `${GET_LEAD_ROUTE}?${queryString}&pageNo=${pageNo}&pageSize=${pageSize}`;
    const apiLeads = await triggerPostRequest(undefined, fullUrl);
    if (apiLeads) {
      dispatch(setLeads(leadsMapper(apiLeads.data.leads)));
      setPagination({
        page: pageNo - 1, // Convert to 0-based index for frontend
        pageSize: pageSize,
        total: apiLeads.data.meta.count,
        totalPages: apiLeads.data.meta.pages
      });
    }
  };

  const onReset = async () => {
    reset();
    setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page
    await fetchLeads(1, pagination.pageSize);
  };

  const onSearch = async () => {
    setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page on search
    await fetchLeads(1, pagination.pageSize);
  };

  const handlePageChange = async (newPage: number, newPageSize?: number) => {
    const pageSize = newPageSize || pagination.pageSize;
    await fetchLeads(newPage + 1, pageSize); // Convert to 1-based index for API
  };

  return {
    control,
    tableData,
    loading,
    pagination,
    onSearch,
    onReset,
    fetchLeads,
    handlePageChange
  };
};

export default useLeads;
