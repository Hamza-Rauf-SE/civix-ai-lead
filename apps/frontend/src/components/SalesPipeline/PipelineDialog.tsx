"use client";
import React, { useEffect } from "react";
import { Control, UseFormReset, UseFormHandleSubmit, UseFormSetValue } from "react-hook-form";
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import colors from "@/styles/Colors";
import CustomDropdown from "@/components/Fields/CustomDropdown";
import CustomMultiSelectDropdown from "@/components/Fields/CustomMultiSelectDropdown";
import CustomCalendarField from "@/components/Fields/CustomCalendarField";
import { TIME_OPTIONS } from "@/utils/functions";
import { PipelineFormValues, UpdatePipelineFormValues, AgentOption, LeadOption, Pipeline } from "@/utils/types";
import CustomLabelTextField from "../Fields/CustomLabelTextField";
import { useAppSelector } from "@/redux/hooks";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

interface PipelineDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PipelineFormValues | UpdatePipelineFormValues) => void;
  control: Control<PipelineFormValues | UpdatePipelineFormValues>;
  reset: UseFormReset<PipelineFormValues | UpdatePipelineFormValues>;
  handleSubmit: UseFormHandleSubmit<PipelineFormValues | UpdatePipelineFormValues>;
  setValue: UseFormSetValue<PipelineFormValues | UpdatePipelineFormValues>;
  editMode?: boolean;
  editPipeline?: Pipeline;
}

const PipelineDialog: React.FC<PipelineDialogProps> = ({ open, onClose, onSubmit, control, reset, handleSubmit, setValue, editMode = false, editPipeline }) => {
  const agents = useAppSelector((state) => state.aiAgentsReducer.agents);
  const leads = useAppSelector((state) => state.leadsReducer.leads);

  useEffect(() => {
    if (editMode && editPipeline && open) {
      // Parse the UTC datetime from the database and convert to local time
      const scheduleDate = dayjs.utc(editPipeline.scheduleDateTime).local();
      const period = scheduleDate.hour() >= 12 ? "PM" : "AM";
      const displayTime = scheduleDate.format("h:mm");

      setValue("name", editPipeline.name);
      setValue("agentId", editPipeline.agent.id);
      setValue(
        "leads",
        editPipeline.leads.map((lead) => lead.id)
      );
      setValue("scheduleDate", scheduleDate.format("YYYY-MM-DD"));
      setValue("time", displayTime);
      setValue("period", period);

      if ("id" in control._defaultValues) {
        setValue("id", editPipeline.id);
      }
    }
  }, [editMode, editPipeline, open, setValue, control._defaultValues]);

  const handleFormSubmit = (data: PipelineFormValues | UpdatePipelineFormValues) => {
    onSubmit(data);
  };

  const agentOptions: AgentOption[] = agents.map((agent) => ({
    label: agent.name,
    value: agent.id
  }));

  const leadOptions: LeadOption[] = leads.map((lead) => ({
    label: lead.initialDetails.fullName,
    value: lead.id
  }));

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          backgroundColor: colors.RichBlack,
          color: colors.White,
          borderRadius: "16px",
          width: "500px",
          maxWidth: "90vw"
        }
      }}
    >
      <DialogTitle>{editMode ? "Edit Pipeline" : "Create New Pipeline"}</DialogTitle>
      <DialogContent sx={{ mt: 3 }}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Box component="form" sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 3 }}>
            <CustomLabelTextField label="Pipeline Name" control={control} name="name" placeholder="Enter pipeline name" />
            <CustomDropdown label="Agent" control={control} name="agentId" options={agentOptions} />
            <CustomMultiSelectDropdown label="Select Leads" control={control} name="leads" options={leadOptions} placeholder="Select leads" />
            <CustomCalendarField label="Schedule Date" control={control} name="scheduleDate" placeholder="Select date" />
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ flex: 2 }}>
                <CustomDropdown label="Time" control={control} name="time" options={TIME_OPTIONS} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <CustomDropdown
                  label="Period"
                  control={control}
                  name="period"
                  options={[
                    { label: "AM", value: "AM" },
                    { label: "PM", value: "PM" }
                  ]}
                />
              </Box>
            </Box>
          </Box>
        </LocalizationProvider>
      </DialogContent>
      <DialogActions sx={{ mt: 3 }}>
        <Button
          onClick={handleClose}
          sx={{
            alignSelf: "flex-end",
            "&.MuiButton-root": { fontSize: "16px", height: "30px", width: "fit-content" }
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(handleFormSubmit)}
          variant="contained"
          sx={{
            color: colors.White,
            backgroundColor: colors.MajorelleBlue,
            "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
          }}
        >
          {editMode ? "Update" : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PipelineDialog;
