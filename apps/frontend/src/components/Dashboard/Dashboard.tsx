"use client";
import React from "react";
import MetricCard from "./MetricCard/MetricCard";
import DateRangeSelector from "./DateRangeSelector/DateRangeSelector";
import { Dashboard as DashboardMuiIcon } from "@mui/icons-material";
import { Box, Button, IconButton, Typography } from "@mui/material";
import colors from "@/styles/Colors";
import VisualizationCard from "./VisualizationCard/VisualizationCard";
import PhoneCallbackIcon from "@mui/icons-material/PhoneCallback";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import { formatCallCurrency, formatCallDuration } from "@/utils/functions";
import Loader from "../Loader";
import useCallComparison from "@/hooks/useCallComparison";

const Dashboard = () => {
  const { dashboardData, loading, selectedRange, onRangeChange } = useCallComparison();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue }}>
            <DashboardMuiIcon fontSize="small" />
          </IconButton>
          <Typography variant="h6">Dashboard</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <DateRangeSelector selectedRange={selectedRange} onRangeChange={onRangeChange} />
          <Button
            variant="contained"
            sx={{
              color: colors.White,
              backgroundColor: colors.MajorelleBlue,
              "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
            }}
          >
            Create Report
          </Button>
        </Box>
      </Box>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Typography sx={{ fontSize: "20px", fontWeight: "500", color: "white" }}>Summary</Typography>

          <Box sx={{ display: "flex", gap: 2 }}>
            <MetricCard
              title="Total Calls"
              aiValue={dashboardData?.data.vapiCost.totalNoOfCalls.toLocaleString()}
              humanValue={dashboardData?.data.twilioOutboundCallsCost.totalNoOfCalls.toLocaleString()}
              icon={<PhoneCallbackIcon fontSize="large" />}
            />
            <MetricCard
              title="Total Duration"
              aiValue={formatCallDuration(dashboardData?.data.vapiCost.totalCallsDuration)}
              humanValue={formatCallDuration(dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration)}
              icon={<AccessTimeIcon fontSize="large" />}
            />
            <MetricCard
              title="Total Cost"
              aiValue={formatCallCurrency(dashboardData?.data.vapiCost.totalCost)}
              humanValue={formatCallCurrency(
                (() => {
                  const humanDuration = dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration || 0;
                  let humanCost = dashboardData?.data.twilioOutboundCallsCost.totalCallsCost || 0;

                  if (humanDuration > 0) {
                    const extraCost = (humanDuration / 60) * 30;
                    humanCost += extraCost;
                  }

                  return humanCost.toFixed(2);
                })()
              )}
              icon={<AttachMoneyIcon fontSize="large" />}
            />
            <MetricCard
              title="Total Savings"
              savingsValue={(() => {
                const humanDuration = dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration || 0;
                let humanCost = dashboardData?.data.twilioOutboundCallsCost.totalCallsCost || 0;
                const vapiCost = dashboardData?.data.vapiCost.totalCost || 0;

                if (humanDuration > 0) {
                  const extraCost = (humanDuration / 60) * 30;
                  humanCost += extraCost;
                }

                if (humanCost === 0) return 0;
                const diff = humanCost - vapiCost;
                return ((diff / humanCost) * 100).toFixed(2);
              })()}
              icon={<AttachMoneyIcon fontSize="large" />}
            />
          </Box>

          <Typography sx={{ fontSize: "20px", fontWeight: "500", color: "white" }}>Visualizations</Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", gap: 2 }}>
              <VisualizationCard
                title="Call Volume Comparison"
                chartType="pie"
                chartTitle="Number of Calls"
                currentData={{ aiValue: dashboardData?.data.vapiCost.totalNoOfCalls, humanValue: dashboardData?.data.twilioOutboundCallsCost.totalNoOfCalls }}
              />
              <VisualizationCard
                title="Call Duration Comparison"
                chartType="bar"
                chartTitle="Minutes"
                currentData={{ aiValue: dashboardData?.data.vapiCost.totalCallsDuration, humanValue: dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration }}
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <VisualizationCard
                title="Cost Comparison"
                chartType="bar"
                chartTitle="USD"
                currentData={{
                  aiValue: dashboardData?.data.vapiCost.totalCost,
                  humanValue: (() => {
                    const humanDuration = dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration || 0;
                    let humanCost = dashboardData?.data.twilioOutboundCallsCost.totalCallsCost || 0;

                    if (humanDuration > 0) {
                      const extraCost = (humanDuration / 60) * 30;
                      humanCost += extraCost;
                    }

                    return humanCost.toFixed(2);
                  })()
                }}
              />
              <VisualizationCard
                title="Average Cost (per call)"
                chartType="bar"
                chartTitle="per call"
                currentData={{
                  aiValue: dashboardData?.data.vapiCost.averageCostPerMinute,
                  humanValue: (() => {
                    const humanDuration = dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration || 0;
                    let humanCost = dashboardData?.data.twilioOutboundCallsCost.totalCallsCost || 0;

                    if (humanDuration > 0) {
                      const extraCost = (humanDuration / 60) * 30;
                      humanCost += extraCost;
                    }

                    return humanCost.toFixed(2) / (dashboardData?.data.twilioOutboundCallsCost.totalCallsDuration);
                  })()
                }}
              />
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
};

export default Dashboard;
