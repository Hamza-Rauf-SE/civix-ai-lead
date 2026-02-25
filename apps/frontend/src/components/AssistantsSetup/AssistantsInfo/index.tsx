import React from "react";
import { Paper } from "@mui/material";
import colors from "@/styles/Colors";
import AssistantTable from "@/components/Table/AssistantTable/Table";

const AssistantInfo = () => {
  return (
    <Paper
      square={false}
      elevation={2}
      sx={{
        background: "transparent",
        color: colors.White,
        padding: "32px 24px 24px"
      }}
    >
      <AssistantTable />
    </Paper>
  );
};

export default AssistantInfo;
