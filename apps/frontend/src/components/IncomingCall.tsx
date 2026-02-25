"use client";
import React from "react";
import { Box, Typography, IconButton, Avatar } from "@mui/material";
import { Phone as PhoneIcon, PhoneDisabled as PhoneDisabledIcon } from "@mui/icons-material";
import PersonIcon from "@mui/icons-material/Person";
import colors from "@/styles/Colors";
import { formatPhoneNumberForDialer } from "@/utils/functions";

interface IncomingCallProps {
  phoneNumber: string;
  onAccept: () => void;
  onReject: () => void;
}

const IncomingCall = ({ phoneNumber, onAccept, onReject }: IncomingCallProps) => {
  return (
    <>
      <>
        <Typography variant="h6" color="rgba(255,255,255,0.7)" sx={{ animation: "pulse 2s infinite" }}>
          Incoming Call
        </Typography>

        <Avatar
          sx={{
            width: 120,
            height: 120,
            backgroundColor: colors.White,
            fontSize: 48,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
          }}
        >
          <PersonIcon fontSize="large" sx={{ color: colors.MajorelleBlue, width: 80, height: 80 }} />
        </Avatar>

        <Box textAlign="center">
          <Typography variant="h5" fontWeight={600} sx={{ mb: 1 }}>
            Unknown Caller
          </Typography>
          <Typography variant="body1" color="rgba(255,255,255,0.7)">
            {formatPhoneNumberForDialer(phoneNumber)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: 6,
            mt: 3
          }}
        >
          {/* Reject Button */}
          <IconButton
            onClick={onReject}
            sx={{
              width: 70,
              height: 70,
              backgroundColor: colors.Error,
              color: colors.White,
              boxShadow: "0 8px 25px rgba(244, 67, 54, 0.3)",
              "&:hover": {
                backgroundColor: colors.Error,
                transform: "scale(1.1)",
                boxShadow: "0 12px 35px rgba(244, 67, 54, 0.4)"
              },
              transition: "all 0.3s ease"
            }}
          >
            <PhoneDisabledIcon fontSize="large" />
          </IconButton>

          {/* Accept Button */}
          <IconButton
            onClick={onAccept}
            sx={{
              width: 70,
              height: 70,
              backgroundColor: "#16a34a",
              color: colors.White,
              boxShadow: "0 8px 25px rgba(22, 163, 74, 0.3)",
              "&:hover": {
                backgroundColor: "#16a34a",
                transform: "scale(1.1)",
                boxShadow: "0 12px 35px rgba(22, 163, 74, 0.4)"
              },
              transition: "all 0.3s ease"
            }}
          >
            <PhoneIcon fontSize="large" />
          </IconButton>
        </Box>

        <Typography variant="caption" color="rgba(255,255,255,0.5)" sx={{ mt: 2 }}>
          Click to answer
        </Typography>
      </>

      {/* Add some CSS animations */}
      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 0.7;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
};

export default IncomingCall;
