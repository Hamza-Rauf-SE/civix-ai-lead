import React from "react";
import Sidebar from "@/components/Dashboard/Sidebar";
import { Box } from "@mui/material";
import Dashboard from "@/components/Dashboard/Dashboard";

const DashboardTemplate = () => {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          color: "#fff",
          ml: 0
        }}
      >
        <Dashboard />
      </Box>
    </Box>
  );
};

export default DashboardTemplate;
