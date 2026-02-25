import React from "react";
import "@/styles/globals.css";
import { Box } from "@mui/material";

interface PrimaryLayoutProps {
  children: React.ReactNode;
}
const PrimaryLayout = ({ children }: PrimaryLayoutProps) => {
  return (
    <Box
      style={{
        background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D) ",
      }}>
      {children}
    </Box>
  );
};

export default PrimaryLayout;
