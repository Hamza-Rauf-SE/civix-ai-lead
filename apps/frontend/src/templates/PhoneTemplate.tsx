"use client";
import colors from "@/styles/Colors";
import Sidebar from "@/components/Dashboard/Sidebar";
import React from "react";
import PhoneIcon from "@mui/icons-material/LocalPhoneSharp";
import { Box, Typography, IconButton } from "@mui/material";
import PhonePurchase from "@/components/PhoneSetup/PhonePurchase";
import MyPhoneNumbers from "@/components/PhoneSetup/MyPhoneNumbers";

const PhoneTemplate = () => {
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
              <PhoneIcon fontSize="small" />
            </IconButton>
            <Typography variant="h6">Phone Setup</Typography>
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
          <PhonePurchase />
          <MyPhoneNumbers />
        </Box>
      </Box>
    </Box>
  );
};

export default PhoneTemplate;
