"use client";
import React, { useState } from "react";
import usePipelines from "@/hooks/usePipelines";
import CustomPopover from "./CustomPopover";

interface PipelineSelectionPopoverProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  selectedLeadIds: string[];
  onPipelineSelect: (pipelineId: string) => Promise<void>;
}

const PipelineSelectionPopover: React.FC<PipelineSelectionPopoverProps> = ({ open, anchorEl, onClose, onPipelineSelect }) => {
  const [loading, setLoading] = useState(false);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string | null>(null);
  const { pipelines  } = usePipelines();

  const handlePipelineClick = async (pipelineId: string) => {
    try {
      setLoading(true);
      setSelectedPipelineId(pipelineId);
      await onPipelineSelect(pipelineId);
      onClose();
    } catch (error) {
      console.error("Error assigning leads to pipeline:", error);
    } finally {
      setLoading(false);
      setSelectedPipelineId(null);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const actions = pipelines.map((pipeline) => ({
    label: pipeline.name,
    onClick: () => handlePipelineClick(pipeline.id),
    loading: loading && selectedPipelineId === pipeline.id
  }));

  return (
    <CustomPopover
      anchorEl={anchorEl}
      open={open}
      onClose={handleClose}
      actions={actions}
      anchorOrigin={{ vertical: "top", horizontal: "left" }}
      transformOrigin={{ vertical: "bottom", horizontal: "right" }}
    />
  );
};

export default PipelineSelectionPopover;
