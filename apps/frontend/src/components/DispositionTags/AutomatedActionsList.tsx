'use client';
import React from 'react';
import { Box, Typography, Paper, IconButton, CircularProgress } from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import colors from '@/styles/Colors';

interface AutomatedAction {
  id: string;
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: 'immediately' | 'scheduled';
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AutomatedActionsListProps {
  actions: AutomatedAction[];
  loading: boolean;
  onEdit: (action: AutomatedAction) => void;
  onDelete: (action: AutomatedAction) => void;
}

const AutomatedActionsList: React.FC<AutomatedActionsListProps> = ({ actions, loading, onEdit, onDelete }) => {
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '200px'
        }}
      >
        <CircularProgress sx={{ color: colors.MajorelleBlue }} />
      </Box>
    );
  }

  if (actions.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '200px',
          border: `1px solid ${colors.Charcoal}`,
          borderRadius: '8px',
          backgroundColor: colors.RichBlack
        }}
      >
        <Typography sx={{ color: colors.Mischka }}>No automated actions found. Create your first action to get started.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {actions.map((action) => (
        <Paper
          key={action.id}
          elevation={0}
          sx={{
            p: 2,
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            border: `1px solid ${colors.Charcoal}`,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              border: `1px solid ${colors.MajorelleBlue}40`
            }
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: 1 }}>
            <Typography
              variant="body1"
              sx={{
                color: colors.White,
                fontWeight: 600,
                fontSize: '14px'
              }}
            >
              {action.name}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: colors.Mischka,
                fontSize: '12px'
              }}
            >
              Created {new Date(action.createdAt).toLocaleDateString()}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            {action.actionTypes && action.actionTypes.length > 0 ? (
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
                {action.actionTypes.map((type) => (
                  <Box
                    key={type}
                    sx={{
                      backgroundColor: colors.MajorelleBlue,
                      color: colors.White,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 500,
                      textTransform: 'uppercase'
                    }}
                  >
                    {type}
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography
                variant="body2"
                sx={{
                  color: colors.Mischka,
                  fontSize: '12px',
                  fontStyle: 'italic'
                }}
              >
                No action types
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <IconButton
              size="small"
              onClick={() => onEdit(action)}
              sx={{
                color: colors.MajorelleBlue,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  backgroundColor: colors.MajorelleBlue,
                  color: colors.White
                }
              }}
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => onDelete(action)}
              sx={{
                color: colors.Error || '#f44336',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  backgroundColor: colors.Error || '#f44336',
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

export default AutomatedActionsList;
