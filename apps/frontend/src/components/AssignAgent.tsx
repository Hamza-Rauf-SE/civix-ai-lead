import { Box, Button } from "@mui/material";
import CustomDropdown from "./Fields/CustomDropdown";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { SelectAgentSchema } from "@/utils/schemas";
import { useAppSelector } from "@/redux/hooks";
import { mapAgentsToDropdownOptions } from "@/utils/functions";
import { useState } from "react";
import colors from "@/styles/Colors";
import CustomSnackbar from "./CustomSnackbar";
import useCall from "@/hooks/useCall";
import { UPDATE_LEAD_ROUTE } from "@/utils/constants";
import { REQUEST_TYPES } from "@/utils/types";

type SelectAgentType = {
  agentId: string;
};

interface Props {
  rowId: string;
  fetchLeads: () => void;
  setOpen: (open: boolean) => void;
}

const AssignAgent = ({ rowId, fetchLeads, setOpen }: Props) => {
  const agents = useAppSelector((state) => state.aiAgentsReducer.agents);
  const agentDropdownOptions = mapAgentsToDropdownOptions(agents || []);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success"
  });

  const { triggerPostRequest } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);

  const methods = useForm({
    resolver: yupResolver(SelectAgentSchema),
    defaultValues: {
      agentId: ""
    }
  });

  const { control, handleSubmit, reset } = methods;

  const onSubmit: SubmitHandler<SelectAgentType> = async (data: SelectAgentType) => {
    console.log(data);
    try {
      const response = await triggerPostRequest({
        id: rowId,
        agentId: data.agentId
      });

      if (response) {
        setSnackbar({
          open: true,
          message: "Agent assigned successfully!",
          severity: "success"
        });
        reset({
          agentId: ""
        });

        setOpen(false);
        fetchLeads();
      } else {
        setSnackbar({
          open: true,
          message: "Agent assignment failed. Please try again.",
          severity: "error"
        });
      }
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: "Agent assignment failed. Please try again.",
        severity: "error"
      });
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 2 }}>
        <CustomDropdown name="agentId" control={control} options={agentDropdownOptions} label="AI Assistant" emptyText="Create new to enable AI calling" />
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
          <Button
            variant="outlined"
            sx={{
              color: colors.White,
              borderColor: colors.White,
              "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "35px", width: "100px", minWidth: "0px" },
              ":hover": { borderColor: colors.White }
            }}
            onClick={() => {
              setOpen(false);
              reset({
                agentId: ""
              });
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            sx={{
              color: colors.White,
              backgroundColor: colors.MajorelleBlue,
              "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "35px", width: "100px", minWidth: "0px" }
            }}
          >
            Assign
          </Button>
        </Box>
      </Box>
      <CustomSnackbar open={snackbar.open} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} message={snackbar.message} severity={snackbar.severity} />
    </form>
  );
};
export default AssignAgent;
