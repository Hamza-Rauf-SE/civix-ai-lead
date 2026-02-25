"use client";
import React from "react";
import { Box, Card, CardContent, CardHeader, IconButton, Typography } from "@mui/material";
import { MoreVert } from "@mui/icons-material"
import colors from "@/styles/Colors";
import { Pipeline } from "@/utils/types";
import { formatLastCalledDate } from "@/utils/functions";

interface PipelineCardProps {
  pipeline: Pipeline;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, pipelineId: string) => void;
}

const PipelineCard: React.FC<PipelineCardProps> = ({ pipeline, onMenuOpen }) => {
  return (
    <Card
      sx={{
        backgroundColor: colors.RichBlack,
        borderRadius: 3,
        border: `1px solid ${colors.Charcoal}`,
        display: "flex",
        flexDirection: "column",
        height: "400px"
      }}
    >
      <CardHeader
        sx={{
          backgroundColor: colors.MajorelleBlue,
          color: colors.White,
          p: 1
        }}
        title={
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
            {pipeline.name}
          </Typography>
        }
        action={
          <IconButton aria-label="settings" onClick={(e) => onMenuOpen(e, pipeline.id)} sx={{ color: colors.White }}>
            <MoreVert />
          </IconButton>
        }
      />
      <CardContent
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            display: "none"
          },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          p: 0
        }}
      >
        {pipeline.leads.length > 0 ? (
          pipeline.leads.map((lead) => {
            return (
              <Box
                key={lead.id}
                sx={{
                  p: 2,
                  backgroundColor: colors.Black,
                  borderRadius: 1,
                  border: `1px solid ${colors.Charcoal}`
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: "bold", color: colors.White, mb: 0.5 }}>
                      {`${lead.name}` || "Unknown Lead"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.Mischka }}>
                      {lead.email || "No email"}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right", minWidth: "120px" }}>
                    <Typography variant="caption" sx={{ color: colors.Mischka, display: "block" }}>
                      Phone: {lead.phone || "No phone"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.Mischka, display: "block" }}>
                      Last called: {formatLastCalledDate(lead.lastCalled)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })
        ) : (
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" sx={{ color: colors.Mischka, fontStyle: "italic" }}>
              No leads attached.
            </Typography>
          </Box>
        )}
      </CardContent>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 1, borderTop: `1px solid ${colors.Charcoal}` }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography variant="caption" sx={{ color: colors.Mischka }}>
            Calls today: 0
          </Typography>
          <Typography variant="caption" sx={{ color: colors.Mischka }}>
            Total leads: {pipeline.leads.length}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
};

export default PipelineCard;
