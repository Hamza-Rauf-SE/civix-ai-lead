'use client';
import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { LocalOffer } from '@mui/icons-material';
import colors from '@/styles/Colors';
import Sidebar from '@/components/Dashboard/Sidebar';
import DispositionTagsManager from '@/components/DispositionTags/DispositionTagsManager';
import AutomatedActionsManager from '@/components/DispositionTags/AutomatedActionsManager';

const DispositionTagsTemplate = () => {
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue }}>
            <LocalOffer fontSize="small" />
          </IconButton>
          <Typography variant="h6">Disposition Tags & Automated Actions</Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flex: 1,
            minHeight: 0,
            height: 'calc(100vh - 120px)',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              backgroundColor: colors.RichBlack,
              borderRadius: '12px',
              border: `1px solid ${colors.Charcoal}`,
              overflow: 'hidden'
            }}
          >
            <DispositionTagsManager />
          </Box>

          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              backgroundColor: colors.RichBlack,
              borderRadius: '12px',
              border: `1px solid ${colors.Charcoal}`,
              overflow: 'hidden'
            }}
          >
            <AutomatedActionsManager />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DispositionTagsTemplate;
