import React from "react";
import colors from "@/styles/Colors";
import { CircularProgress, Box } from "@mui/material";

const Loader = () => {
  return (
    <Box
      sx={{
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.35)", 
        zIndex: 9999,
      }}
    >
      <CircularProgress sx={{ color: colors.Ceramics }} size={75} />
    </Box>
  );
};

export default Loader;
