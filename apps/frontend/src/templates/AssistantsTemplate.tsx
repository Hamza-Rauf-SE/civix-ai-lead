"use client";
import AssistantInfo from "@/components/AssistantsSetup/AssistantsInfo";
import AssistantForm from "@/components/AssistantsSetup/AssistantForm";
import Sidebar from "@/components/Dashboard/Sidebar";
import colors from "@/styles/Colors";
import AssistantIcon from "@mui/icons-material/Assistant";
import { Box, IconButton, Typography } from "@mui/material";

const AssistantTemplate = () => {
  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", position: "relative" }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue }}>
              <AssistantIcon fontSize="small" />
            </IconButton>
            <Typography variant="h6">AI Assistants</Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            height: "calc(100vh - 60px)",
            overflowY: "scroll",
            "&::-webkit-scrollbar": {
              display: "none"
            },
            scrollbarWidth: "none",
            msOverflowStyle: "none"
          }}
        >
          <AssistantForm mode="create" />
          <AssistantInfo />
        </Box>
      </Box>
    </Box>
  );
};

export default AssistantTemplate;
