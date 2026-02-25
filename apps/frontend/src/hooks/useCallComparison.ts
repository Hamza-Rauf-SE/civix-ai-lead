/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import useCall from "@/hooks/useCall";
import { REQUEST_TYPES } from "@/utils/types";
import { GET_BILLING_ROUTE } from "@/utils/constants";

const getDateRange = (range: "today" | "week" | "month") => {
  const today = new Date();
  let startDate: Date;
  let endDate: Date = new Date(today);

  switch (range) {
    case "today":
      startDate = new Date(today.setHours(0, 0, 0, 0));
      endDate = new Date(today.setHours(23, 59, 59, 999));
      break;
    case "week":
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startDate = new Date(startOfWeek.setHours(0, 0, 0, 0));
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;
    case "month":
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
      break;
    default:
      startDate = endDate = today;
  }

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate)
  };
};

const useCallComparison = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [selectedRange, setSelectedRange] = useState<"today" | "week" | "month">("today");
  const [initialLoading, setInitialLoading] = useState(true);
  const { loading, error, triggerPostRequest: getDashboardData } = useCall(GET_BILLING_ROUTE, REQUEST_TYPES.GET);

  const onRangeChange = (range: "today" | "week" | "month") => {
    setSelectedRange(range);
  };

  const fetchCalls = async () => {
    try {
      const { startDate, endDate } = getDateRange(selectedRange);
      const fullUrl = `${GET_BILLING_ROUTE}??startDate=${startDate}&endDate=${endDate}`;
      const data = await getDashboardData(undefined, fullUrl);
      if (data) {
        setDashboardData(data);
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, [selectedRange]);

  return {
    dashboardData,
    loading: initialLoading || loading,
    error,
    selectedRange,
    onRangeChange
  };
};

export default useCallComparison;
