"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import Sidebar from "@/components/Dashboard/Sidebar";
import { Box, IconButton, Typography, Button, Menu, MenuItem } from "@mui/material";
import { Assessment, Add, Delete, Edit } from "@mui/icons-material";
import colors from "@/styles/Colors";
import usePipelines from "@/hooks/usePipelines";
import { PipelineFormValues, UpdatePipelineFormValues, Pipeline, REQUEST_TYPES } from "@/utils/types";

import PipelineCard from "@/components/SalesPipeline/PipelineCard";
import EmptyState from "@/components/SalesPipeline/EmptyState";
import PipelineDialog from "@/components/SalesPipeline/PipelineDialog";
import Loader from "@/components/Loader";
import CustomSnackbar from "@/components/CustomSnackbar";
import useCall from "@/hooks/useCall";
import { PROCESS_LEAD_ROUTE } from "@/utils/constants";

const SalesPipelineTemplate = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editPipeline, setEditPipeline] = useState<Pipeline | undefined>(undefined);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPipeline, setSelectedPipeline] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({ open: false, message: "", severity: "info" });

  const { control, reset, handleSubmit, setValue } = useForm<PipelineFormValues | UpdatePipelineFormValues>({
    mode: "onChange",
    defaultValues: {
      name: "",
      agentId: "",
      leads: [],
      scheduleDate: "",
      time: "",
      period: "AM"
    }
  });

  const { pipelines, createPipeline, updatePipeline, deletePipeline, loading: pipelinesLoading, createLoading, updateLoading, deleteLoading } = usePipelines();
  const { loading: processLoading, triggerPostRequest: startDialing } = useCall(PROCESS_LEAD_ROUTE, REQUEST_TYPES.POST);

  const handleStartAICalls = async () => {
    try {
      await startDialing({});
    } catch (error) {
      console.error("Error scheduling AI call:", error);
    }
  };
  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, pipelineId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedPipeline(pipelineId);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedPipeline(null);
  };

  const handleEditPipeline = (pipeline: Pipeline) => {
    setEditMode(true);
    setEditPipeline(pipeline);
    setOpenDialog(true);
    handleCloseMenu();
  };

  const handleDeletePipeline = async () => {
    if (selectedPipeline) {
      const result = await deletePipeline(selectedPipeline);
      if (result.success) {
        setSnackbar({
          open: true,
          message: "Pipeline deleted successfully!",
          severity: "success"
        });
      } else {
        setSnackbar({
          open: true,
          message: result.error || "Failed to delete pipeline",
          severity: "error"
        });
      }
      handleCloseMenu();
    }
  };

  const handleCreatePipeline = async (data: PipelineFormValues | UpdatePipelineFormValues) => {
    let result;
    if (editMode && editPipeline) {
      const updateData: UpdatePipelineFormValues = {
        ...data,
        id: editPipeline.id
      } as UpdatePipelineFormValues;

      result = await updatePipeline(updateData);
      if (result.success) {
        setSnackbar({
          open: true,
          message: "Pipeline updated successfully!",
          severity: "success"
        });
      } else {
        setSnackbar({
          open: true,
          message: result.error || "Failed to update pipeline",
          severity: "error"
        });
      }
    } else {
      result = await createPipeline(data as PipelineFormValues);
      if (result.success) {
        setSnackbar({
          open: true,
          message: "Pipeline created successfully!",
          severity: "success"
        });
      } else {
        setSnackbar({
          open: true,
          message: result.error || "Failed to create pipeline",
          severity: "error"
        });
      }
    }

    if (result.success) {
      reset();
      setOpenDialog(false);
      setEditMode(false);
      setEditPipeline(undefined);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleOpenCreateDialog = () => {
    setEditMode(false);
    setEditPipeline(undefined);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditMode(false);
    setEditPipeline(undefined);
    reset();
  };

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
        {(createLoading || updateLoading || deleteLoading || processLoading || pipelinesLoading) && <Loader />}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue }}>
              <Assessment fontSize="small" />
            </IconButton>
            <Typography variant="h6">Sales Pipeline</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button
              onClick={handleStartAICalls}
              variant="contained"
              sx={{
                color: colors.White,
                backgroundColor: colors.MajorelleBlue,
                "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
              }}
            >
              START DIALING
            </Button>
            <Button
              onClick={handleOpenCreateDialog}
              variant="contained"
              startIcon={<Add />}
              sx={{
                color: colors.White,
                backgroundColor: colors.MajorelleBlue,
                "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
              }}
            >
              Create Pipeline
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            height: "calc(100vh - 60px)",
            overflowY: "auto",
            "&::-webkit-scrollbar": {
              display: "none"
            },
            scrollbarWidth: "none",
            msOverflowStyle: "none"
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 2,
              width: "100%"
            }}
          >
            {pipelinesLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                <Typography variant="body1" color="text.secondary">Loading pipelines...</Typography>
              </Box>
            ) : pipelines.length > 0 ? (
              pipelines.map((pipeline) => <PipelineCard key={pipeline.id} pipeline={pipeline} onMenuOpen={handleOpenMenu} />)
            ) : (
              <EmptyState onCreateClick={handleOpenCreateDialog} />
            )}
          </Box>
        </Box>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        PaperProps={{
          sx: {
            backgroundColor: colors.RichBlack,
            color: colors.White,
            borderRadius: "8px",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.4)"
          }
        }}
      >
        <MenuItem
          onClick={() => {
            const pipeline = pipelines.find((p) => p.id === selectedPipeline);
            if (pipeline) {
              handleEditPipeline(pipeline);
            }
          }}
          sx={{
            color: colors.White,
            "&:hover": {
              backgroundColor: colors.Black,
              color: colors.White
            }
          }}
        >
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit Pipeline
        </MenuItem>
        <MenuItem
          onClick={handleDeletePipeline}
          sx={{
            color: colors.White,
            "&:hover": {
              backgroundColor: colors.Black,
              color: colors.White
            }
          }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete Pipeline
        </MenuItem>
      </Menu>

      <PipelineDialog
        open={openDialog}
        onClose={handleCloseDialog}
        onSubmit={handleCreatePipeline}
        control={control}
        reset={reset}
        handleSubmit={handleSubmit}
        setValue={setValue}
        editMode={editMode}
        editPipeline={editPipeline}
      />

      <CustomSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={handleCloseSnackbar} />
    </Box>
  );
};

export default SalesPipelineTemplate;
