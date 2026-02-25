'use client';
import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import colors from '@/styles/Colors';
import CustomDialog from '@/components/CustomDialog';
import DispositionTagForm from './DispositionTagForm';
import DispositionTagsList from './DispositionTagsList';
import { useDispositionTags } from '@/hooks/useDispositionTags';
import { useAutomatedActions } from '@/hooks/useAutomatedActions';
import { useAppSelector } from '@/redux/hooks';

interface DispositionTag {
  id: string;
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  automatedActionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface FormData {
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  automatedActionId?: string;
}

const DispositionTagsManager = () => {
  const dispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);
  const [editingTag, setEditingTag] = useState<DispositionTag | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<DispositionTag | null>(null);

  const { loading, createDispositionTag, updateDispositionTag, deleteDispositionTag, fetchDispositionTags } = useDispositionTags();
  const { fetchAutomatedActions } = useAutomatedActions();
  const automatedActions = useAppSelector((state) => state.automatedActionsReducer.automatedActions);

  useEffect(() => {
    fetchDispositionTags();
    fetchAutomatedActions();
  }, [fetchDispositionTags, fetchAutomatedActions]);

  const handleCreate = async (data: FormData) => {
    try {
      await createDispositionTag(data);
    } catch (error) {
      console.error('Error creating disposition tag:', error);
      throw error;
    }
  };

  const handleEdit = (tag: DispositionTag) => {
    setEditingTag(tag);
  };

  const handleDelete = (tag: DispositionTag) => {
    setTagToDelete(tag);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (tagToDelete) {
      try {
        await deleteDispositionTag(tagToDelete.id);
        setDeleteDialogOpen(false);
        setTagToDelete(null);
      } catch (error) {
        console.error('Error deleting disposition tag:', error);
      }
    }
  };

  const handleEditFormSubmit = async (data: FormData) => {
    try {
      if (editingTag) {
        await updateDispositionTag(editingTag.id, data);
        setEditingTag(null);
      }
    } catch (error) {
      console.error('Error updating disposition tag:', error);
      throw error;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '16px' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          paddingBottom: '8px',
          borderBottom: `1px solid ${colors.Charcoal}`
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: colors.White,
            fontSize: '18px',
            fontWeight: 600
          }}
        >
          Disposition Tags
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: colors.Mischka,
            fontSize: '12px'
          }}
        >
          {dispositionTags.length} tags
        </Typography>
      </Box>

      <Box
        sx={{
          flexShrink: 0,
          marginBottom: '16px'
        }}
      >
        <DispositionTagForm tag={editingTag} automatedActions={automatedActions} onSubmit={editingTag ? handleEditFormSubmit : handleCreate} onCancel={() => setEditingTag(null)} />
      </Box>

      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            display: 'none'
          },
          '&': {
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }
        }}
      >
        <DispositionTagsList tags={dispositionTags} loading={loading} onEdit={handleEdit} onDelete={handleDelete} />
      </Box>

      <CustomDialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} onConfirm={handleConfirmDelete} title="Delete Disposition Tag" confirmButtonLabel="Delete" cancelButtonLabel="Cancel" confirmButtonColor={colors.Error || '#f44336'}>
        <Typography sx={{ color: colors.White }}>{`Are you sure you want to delete the disposition tag "${tagToDelete?.name}"? This action cannot be undone.`}</Typography>
      </CustomDialog>
    </Box>
  );
};

export default DispositionTagsManager;
