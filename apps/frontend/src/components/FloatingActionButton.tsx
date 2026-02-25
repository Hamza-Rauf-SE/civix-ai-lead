"use client";
import React from "react";
import { Box, Button, Typography } from "@mui/material";
import colors from "@/styles/Colors";
import AssignmentIcon from "@mui/icons-material/Assignment";

interface FloatingActionButtonProps {
  visible: boolean;
  selectedCount: number;
  onButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  visible,
  selectedCount,
  onButtonClick
}) => {
  if (!visible) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 1000,
        animation: visible ? "slideInUp 0.3s ease-out" : "slideOutDown 0.3s ease-out"
      }}
    >
      <Button
        variant="contained"
        startIcon={<AssignmentIcon />}
        onClick={onButtonClick}
        sx={{
          backgroundColor: colors.MajorelleBlue,
          color: colors.White,
          borderRadius: "24px",
          padding: "12px 24px",
          boxShadow: "0 4px 20px rgba(124, 58, 237, 0.4)",
          "&:hover": {
            backgroundColor: colors.MajorelleBlue,
            boxShadow: "0 6px 25px rgba(124, 58, 237, 0.6)",
            transform: "translateY(-2px)"
          },
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          alignItems: "center",
          gap: 1
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "14px" }}>
          Assign to Sales Pipeline
        </Typography>
        <Box
          sx={{
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            borderRadius: "12px",
            padding: "2px 8px",
            minWidth: "20px",
            textAlign: "center"
          }}
        >
          <Typography sx={{ fontSize: "12px", fontWeight: 600 }}>
            {selectedCount}
          </Typography>
        </Box>
      </Button>
      
      <style jsx>{`
        @keyframes slideInUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes slideOutDown {
          from {
            transform: translateY(0);
            opacity: 1;
          }
          to {
            transform: translateY(100px);
            opacity: 0;
          }
        }
      `}</style>
    </Box>
  );
};

export default FloatingActionButton;
