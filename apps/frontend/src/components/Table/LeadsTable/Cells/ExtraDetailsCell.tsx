import Chip from "@/components/Chip";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import React, { useState } from "react";
import Loader from "@/components/Loader";
import { REQUEST_TYPES } from "@/utils/types";
import { formatDate } from "@/utils/functions";
import RedoIcon from "@mui/icons-material/Redo";
import EditIcon from "@mui/icons-material/Edit";
import CustomDialog from "@/components/CustomDialog";
import { UPDATE_LEAD_ROUTE } from "@/utils/constants";
import WarningIcon from "@mui/icons-material/Warning";
import { Box, Typography, IconButton, Stack, TextField } from "@mui/material";

interface ExtraDetailCellProps {
  extraDetails: {
    receivedOn?: string;
    title?: string;
    transferredAt?: string;
    saleAmount: string;
    commission: string;
    costForLead: string;
    status?: boolean;
    transferred?: boolean;
  };
  rowId: string;
  fetchLeads: () => void;
  isBlocked: boolean;
}

const ExtraDetailCell = ({ extraDetails, rowId, fetchLeads, isBlocked }: ExtraDetailCellProps) => {
  const { receivedOn, title, transferredAt, saleAmount, commission, costForLead, status, transferred } = extraDetails;
  const [openDialog, setOpenDialog] = useState(false);
  const [currentField, setCurrentField] = useState<string>("");
  const [currentValue, setCurrentValue] = useState<string>("");

  const { triggerPostRequest, loading } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);

  const handleDialogOpen = (field: string, value: string) => {
    setCurrentField(field);
    setCurrentValue(value);
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleDialogSubmit = async (newValue: string) => {
    await triggerPostRequest({
      id: rowId,
      [currentField]: Number(newValue)
    });
    fetchLeads();
    setOpenDialog(false);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.4, opacity: isBlocked ? 0.4 : 1 }}>
      {loading && <Loader />}
      {receivedOn && (
        <>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Received on:
          </Typography>
          <Typography variant="body2">{formatDate(receivedOn)}</Typography>
        </>
      )}

      {title && (
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      )}

      {transferredAt && (
        <Typography variant="body2">
          Transferred:{" "}
          <Box component="span" sx={{ fontWeight: 600 }}>
            {transferredAt}
          </Box>
        </Typography>
      )}
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Sale amount:{" "}
          <Box
            component="span"
            sx={{
              color: saleAmount === "Not set" ? colors.Error : "inherit",
              fontWeight: 500,
              ml: 0.5,
              display: "inline"
            }}
          >
            {saleAmount}
          </Box>
        </Typography>
        <IconButton size="small" onClick={() => handleDialogOpen("saleAmount", saleAmount)} disabled={isBlocked}>
          <EditIcon fontSize="small" sx={{ color: colors.White }} />
        </IconButton>
      </Stack>
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Commission:
          <Box
            component="span"
            sx={{
              color: commission === "Not set" ? colors.Error : "inherit",
              fontWeight: 500,
              ml: 0.5,
              display: "inline"
            }}
          >
            {commission}
          </Box>
        </Typography>
        <IconButton size="small" onClick={() => handleDialogOpen("commission", commission)} disabled={isBlocked}>
          <EditIcon fontSize="small" sx={{ color: colors.White }} />
        </IconButton>
      </Stack>
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Cost for Lead:
          <Box
            component="span"
            sx={{
              color: costForLead === "Not set" ? colors.Error : "inherit",
              fontWeight: 500,
              ml: 0.5,
              display: "inline"
            }}
          >
            {costForLead}
          </Box>
        </Typography>
        <IconButton size="small" onClick={() => handleDialogOpen("costForLead", costForLead)} disabled={isBlocked}>
          <EditIcon fontSize="small" sx={{ color: colors.White }} />
        </IconButton>
      </Stack>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Chip
          label={status ? "Confirmed" : "Not Confirmed"}
          textColor={colors.Error}
          showDeleteIcon
          iconBackgroundColor={colors.Error}
          showBorder
          borderColor={colors.Ceramics}
          infoIcon={<WarningIcon fontSize="small" sx={{ color: colors.Error }} />}
        />
        <Chip
          label={transferred ? "Transferred" : "Not Transferred"}
          textColor={colors.MajorelleBlue}
          showDeleteIcon
          iconBackgroundColor={colors.MajorelleBlue}
          showBorder
          borderColor={colors.Ceramics}
          infoIcon={<RedoIcon fontSize="small" sx={{ color: colors.MajorelleBlue }} />}
        />
      </Box>

      <CustomDialog
        open={openDialog}
        onClose={handleDialogClose}
        onConfirm={() => handleDialogSubmit(currentValue)}
        title="Update field"
        confirmButtonLabel="Save"
        cancelButtonLabel="Cancel"
      >
        <TextField type="number" placeholder="Enter new value" value={currentValue} onChange={(e) => setCurrentValue(e.target.value)} />
      </CustomDialog>
    </Box>
  );
};

export default ExtraDetailCell;
