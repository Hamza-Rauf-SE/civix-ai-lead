"use client";
import React from "react";
import { Box, Typography, Paper, IconButton, CircularProgress } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import colors from "@/styles/Colors";

interface DispositionTag {
  id: string;
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  automatedActionId?: string;
  automatedAction?: {
    id: string;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface DispositionTagsListProps {
  tags: DispositionTag[];
  loading: boolean;
  onEdit: (tag: DispositionTag) => void;
  onDelete: (tag: DispositionTag) => void;
}

const DispositionTagsList: React.FC<DispositionTagsListProps> = ({
  tags,
  loading,
  onEdit,
  onDelete
}) => {
  if (loading) {
    return (
      <Box sx={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "200px"
      }}>
        <CircularProgress sx={{ color: colors.MajorelleBlue }} />
      </Box>
    );
  }

  if (tags.length === 0) {
    return (
      <Box sx={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "200px",
        border: `1px solid ${colors.Charcoal}`,
        borderRadius: "8px",
        backgroundColor: colors.RichBlack
      }}>
        <Typography sx={{ color: colors.Mischka }}>
          No disposition tags found. Create your first tag to get started.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {tags.map((tag) => (
        <Paper
          key={tag.id}
          elevation={0}
          sx={{
            p: 2,
            backgroundColor: "rgba(255, 255, 255, 0.02)",
            border: `1px solid ${colors.Charcoal}`,
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            backdropFilter: "blur(10px)",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
              border: `1px solid ${colors.MajorelleBlue}40`
            }
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1 }}>
            <Box
              sx={{
                width: "32px",
                height: "32px",
                backgroundColor: tag.backgroundColor || colors.Charcoal,
                borderRadius: "8px",
                border: `2px solid ${tag.fontColor || colors.White}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: "bold",
                color: tag.fontColor || colors.White,
                textShadow: "0 1px 2px rgba(0,0,0,0.5)"
              }}
            >
              {tag.name.charAt(0).toUpperCase()}
            </Box>
           
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body1"
                sx={{
                  color: colors.White,
                  fontWeight: 600,
                  fontSize: "14px"
                }}
              >
                {tag.name}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: colors.Mischka,
                  fontSize: "12px"
                }}
              >
                Created {new Date(tag.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            flex: 1,
            minWidth: "200px"
          }}>
            {tag.automatedAction ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  padding: "4px 12px",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  borderRadius: "16px",
                  border: `1px solid ${colors.MajorelleBlue}40`
                }}
              >
                <Box
                  sx={{
                    width: "8px",
                    height: "8px",
                    backgroundColor: colors.MajorelleBlue,
                    borderRadius: "50%",
                    boxShadow: `0 0 8px ${colors.MajorelleBlue}`
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    color: colors.White,
                    fontSize: "12px",
                    fontWeight: 500
                  }}
                >
                  {tag.automatedAction.name}
                </Typography>
              </Box>
            ) : (
              <Typography
                variant="body2"
                sx={{
                  color: colors.Mischka,
                  fontSize: "12px",
                  fontStyle: "italic"
                }}
              >
                No action assigned
              </Typography>
            )}
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => onEdit(tag)}
              sx={{
                color: colors.MajorelleBlue,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                "&:hover": {
                  backgroundColor: colors.MajorelleBlue,
                  color: colors.White
                }
              }}
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => onDelete(tag)}
              sx={{
                color: colors.Error || "#f44336",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                "&:hover": {
                  backgroundColor: colors.Error || "#f44336",
                  color: colors.White
                }
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        </Paper>
      ))}
    </Box>
  );
};

export default DispositionTagsList;