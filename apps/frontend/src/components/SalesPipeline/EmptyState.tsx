"use client";
import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { Add } from "@mui/icons-material";
import colors from "@/styles/Colors";

interface EmptyStateProps {
  onCreateClick: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ onCreateClick }) => {
  return (
    <Box sx={{ 
      gridColumn: "1 / -1", 
      display: "flex", 
      flexDirection: "column", 
      alignItems: "center", 
      justifyContent: "center", 
      height: "calc(100vh - 120px)", 
      backgroundColor: colors.RichBlack,
      borderRadius: 3,
      border: `1px solid ${colors.Charcoal}`,
      p: 3
    }}>
      <Typography variant="h6" sx={{ color: colors.White, mb: 2 }}>
        No pipelines yet
      </Typography>
      <Typography variant="body2" sx={{ color: colors.Mischka, textAlign: "center", mb: 3 }}>
        Create your first pipeline to start organizing your leads
      </Typography>
      <Button
        onClick={onCreateClick}
        variant="contained"
        startIcon={<Add />}
        sx={{
          color: colors.White,
          backgroundColor: colors.MajorelleBlue,
          "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "36px" }
        }}
      >
        Create Pipeline
      </Button>
    </Box>
  );
};

export default EmptyState;