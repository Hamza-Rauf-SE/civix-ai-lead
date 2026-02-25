/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { Dispatch, SetStateAction } from "react";
import { Drawer, Box, IconButton } from "@mui/material";
import colors from "@/styles/Colors";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ScheduleAgentForm from "@/components/ScheduleAgentForm";

interface SchedulerSidebarProps {
  open: boolean;
  leadId: string;
  scheduledTime: string;
  onClose: Dispatch<SetStateAction<boolean>>;
  refetch: () => void;
}

const SchedulerSidebar: React.FC<SchedulerSidebarProps> = ({ open, leadId, scheduledTime, onClose, refetch }) => {
  const onDrawerClose = () => {
    onClose(false);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onDrawerClose}
      variant="persistent"
      sx={{
        "& .MuiDrawer-paper": {
          overflow: "visible"
        }
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: 320,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D)",
          p: 2
        }}
      >
        <Box sx={{ padding: "20px 0px" }}>
          <ScheduleAgentForm leadId={leadId} scheduledTime={scheduledTime} onClose={onClose} refetch={refetch} />
        </Box>

        <IconButton
          onClick={onDrawerClose}
          sx={{
            position: "absolute",
            left: -60,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 999,
            background: colors.MajorelleBlue,
            color: colors.White,
            boxShadow: 2,
            "&:hover": {
              backgroundColor: colors.MajorelleBlue,
              boxShadow: 3
            }
          }}
        >
          <ChevronRightIcon fontSize="large" />
        </IconButton>
      </Box>
    </Drawer>
  );
};

export default SchedulerSidebar;
