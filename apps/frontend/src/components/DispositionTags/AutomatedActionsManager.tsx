"use client";
import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import colors from "@/styles/Colors";
import CustomDialog from "@/components/CustomDialog";
import AutomatedActionForm from "./AutomatedActionForm";
import AutomatedActionsList from "./AutomatedActionsList";
import { useAutomatedActions } from "@/hooks/useAutomatedActions";
import { useAppSelector } from "@/redux/hooks";

interface AutomatedAction {
  id: string;
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface BackendAutomatedActionData {
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
}

const AutomatedActionsManager = () => {
  const [editingAction, setEditingAction] = useState<AutomatedAction | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionToDelete, setActionToDelete] = useState<AutomatedAction | null>(null);

  const { 
    createAutomatedAction, 
    updateAutomatedAction, 
    deleteAutomatedAction, 
    fetchAutomatedActions 
  } = useAutomatedActions();
  const { automatedActions, loading } = useAppSelector((state) => state.automatedActionsReducer);

  useEffect(() => {
    fetchAutomatedActions();
  }, [fetchAutomatedActions]);

  const handleCreate = async (data: BackendAutomatedActionData) => {
    try {
      await createAutomatedAction(data);
    } catch (error) {
      console.error("Error creating automated action:", error);
      throw error;
    }
  };

  const handleEdit = (action: AutomatedAction) => {
    setEditingAction(action);
  };

  const handleDelete = (action: AutomatedAction) => {
    setActionToDelete(action);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (actionToDelete) {
      try {
        await deleteAutomatedAction(actionToDelete.id);
        setDeleteDialogOpen(false);
        setActionToDelete(null);
      } catch (error) {
        console.error("Error deleting automated action:", error);
      }
    }
  };

  const handleEditFormSubmit = async (data: BackendAutomatedActionData) => {
    try {
      if (editingAction) {
        await updateAutomatedAction(editingAction.id, data);
        setEditingAction(null);
      }
    } catch (error) {
      console.error("Error updating automated action:", error);
      throw error;
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", padding: "16px" }}>
      <Box sx={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between", 
        marginBottom: "16px",
        paddingBottom: "8px",
        borderBottom: `1px solid ${colors.Charcoal}`
      }}>
        <Typography variant="h6" sx={{ 
          color: colors.White, 
          fontSize: "18px",
          fontWeight: 600
        }}>
          Automated Actions
        </Typography>
        <Typography variant="body2" sx={{ 
          color: colors.Mischka,
          fontSize: "12px"
        }}>
          {automatedActions.length} actions
        </Typography>
      </Box>

      <Box sx={{ 
        flexShrink: 0,
        marginBottom: "16px"
      }}>
        <AutomatedActionForm
          action={editingAction}
          onSubmit={editingAction ? handleEditFormSubmit : handleCreate}
          onCancel={() => setEditingAction(null)}
        />
      </Box>

      <Box sx={{ 
        flex: 1,
        overflow: "auto",
        "&::-webkit-scrollbar": {
          display: "none"
        },
        "&": {
          scrollbarWidth: "none",
          msOverflowStyle: "none"
        }
      }}>
        <AutomatedActionsList
          actions={automatedActions}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </Box>

      <CustomDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Automated Action"
        confirmButtonLabel="Delete"
        cancelButtonLabel="Cancel"
        confirmButtonColor={colors.Error || "#f44336"}
      >
        <Typography sx={{ color: colors.White }}>
          {`Are you sure you want to delete the automated action "${actionToDelete?.name}"? This action cannot be undone.`}
        </Typography>
      </CustomDialog>
    </Box>
  );
};

export default AutomatedActionsManager;
