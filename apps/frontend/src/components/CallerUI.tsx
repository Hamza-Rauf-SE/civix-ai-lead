import React from "react";
import { Box, IconButton, Typography, Avatar, Grid } from "@mui/material";
import { CallEnd as CallEndIcon, Mic as MicIcon, MicOff as MicOffIcon } from "@mui/icons-material";
import colors from "@/styles/Colors";
import PersonIcon from "@mui/icons-material/Person";
import { formatPhoneNumberForDialer } from "@/utils/functions";

interface CallerUIProps {
  isMuted: boolean;
  formattedDuration: string;
  callerName?: string;
  callerNumber: string;
  callerID?: string;
  onEndCall: () => void;
  toggleMute: () => void;
}

const CallerUI: React.FC<CallerUIProps> = ({ isMuted, formattedDuration, callerName = "Unknown", callerNumber, callerID, onEndCall, toggleMute }) => {
  const actions = [
    { label: "Mute", icon: isMuted ? <MicOffIcon /> : <MicIcon />, onClick: toggleMute }
    // { label: "Keypad", icon: <KeypadIcon />, onClick: () => {} },
    // { label: "Audio", icon: <AudioIcon />, onClick: () => {} },
    // { label: "Add", icon: <AddIcon />, onClick: () => {} },
    // { label: "Hold", icon: <HoldIcon />, onClick: () => {} },
    // { label: "Transfer", icon: <TransferIcon />, onClick: () => {} },
    // { label: "Record", icon: <RecordIcon />, onClick: () => {} }
    // { label: "Notes", icon: <NotesIcon />, onClick: () => {} },
    // { label: "Screen share", icon: <ScreenShareIcon />, onClick: () => {} },
    // { label: "", icon: <CCIcon />, onClick: () => {} },
    // { label: "", icon: <MoreIcon />, onClick: () => {} }
  ];

  return (
    <>
      <Typography variant="body2" color={colors.White}>
        {formattedDuration}
      </Typography>

      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <Avatar
          sx={{
            width: 75,
            height: 75,
            backgroundColor: colors.White,
            fontSize: 48,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
          }}
        >
          <PersonIcon fontSize="large" sx={{ color: colors.MajorelleBlue, width: 45, height: 45 }} />
        </Avatar>
        <Box>
          <Typography variant="h6" fontWeight={600} mt={1}>
            {callerName}
          </Typography>
          <Typography color={colors.White}>{formatPhoneNumberForDialer(callerNumber)}</Typography>
          <Typography fontSize={13} color={colors.White} mt={0.5}>
            Caller ID: {formatPhoneNumberForDialer(callerID || '') || "(844) 828-3773"}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2} justifyContent="center" mt={3}>
        {actions.map((action, idx) => (
          <Grid key={idx} sx={{ textAlign: "center" }}>
            <IconButton
              onClick={action.onClick}
              sx={{
                backgroundColor: "#f5f5f5",
                width: 48,
                height: 48,
                mb: 0.5,
                "&:hover": {
                  backgroundColor: "#f5f5f5"
                }
              }}
            >
              {action.icon}
            </IconButton>
            {action.label && <Typography fontSize={13}>{action.label}</Typography>}
          </Grid>
        ))}
      </Grid>

      <Box sx={{ textAlign: "center", mt: 4 }}>
        <IconButton
          onClick={onEndCall}
          sx={{
            backgroundColor: "#ef4444",
            color: "white",
            width: 52,
            height: 52,
            "&:hover": {
              backgroundColor: "#dc2626"
            }
          }}
        >
          <CallEndIcon fontSize="large" />
        </IconButton>
      </Box>
    </>
  );
};

export default CallerUI;
