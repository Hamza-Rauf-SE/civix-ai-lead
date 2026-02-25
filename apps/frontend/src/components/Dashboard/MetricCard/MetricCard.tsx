import colors from "@/styles/Colors";
import { Box, IconButton, Typography } from "@mui/material";
import React from "react";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";

interface MetricCardProps {
  title: string;
  aiValue?: string | number;
  humanValue?: string | number;
  savingsValue?: string | number;
  icon: React.ReactNode;
}
const MetricCard: React.FC<MetricCardProps> = ({ title, aiValue, humanValue, savingsValue, icon }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: savingsValue === undefined || savingsValue === null ? 3 : 0,
        p: 2,
        flex: 1,
        border: `1px solid ${colors.Charcoal}`,
        borderRadius: 3,
        background: colors.RichBlack
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {icon}
        <Typography sx={{ fontSize: "18px", fontWeight: 500, color: colors.White }}>{title}</Typography>
      </Box>

      {savingsValue === undefined || savingsValue === null ? (
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue, width: 24, height: 24 }}>
              <SmartToyIcon fontSize="small" />
            </IconButton>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <Typography sx={{ fontSize: "14px", fontWeight: 500, color: colors.Mischka }}>AI Assistant</Typography>
              <Typography sx={{ fontSize: "16px", fontWeight: 600, color: colors.MajorelleBlue }}>{aiValue}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue, width: 24, height: 24 }}>
              <PersonIcon fontSize="small" />
            </IconButton>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <Typography sx={{ fontSize: "14px", fontWeight: 500, color: colors.Mischka }}>Human</Typography>
              <Typography sx={{ fontSize: "16px", fontWeight: 600, color: colors.Success }}>{humanValue}</Typography>
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1 }}>
          <Typography sx={{ fontSize: "25px", fontWeight: 600, color: colors.Success }}>{savingsValue}%</Typography>
        </Box>
      )}
    </Box>
  );
};
export default MetricCard;
