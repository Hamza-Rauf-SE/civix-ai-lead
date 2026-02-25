import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import React, { useState } from "react";
import Loader from "@/components/Loader";
import { REQUEST_TYPES } from "@/utils/types";
import SmsIcon from "@mui/icons-material/Sms";
import EditIcon from "@mui/icons-material/Edit";
import DoneIcon from "@mui/icons-material/Done";
import CakeIcon from "@mui/icons-material/Cake";
import CustomDialog from "@/components/CustomDialog";
import { UPDATE_LEAD_ROUTE } from "@/utils/constants";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { Box, Typography, IconButton, Button, TextField } from "@mui/material";
import { useAppDispatch } from "@/redux/hooks";
import { updateLead } from "@/redux/reducer/leads";

interface LeadDetailCellProps {
  initialDetails: {
    fullName: string;
    phone: string;
    email: string;
    address1: string;
    address2?: string;
    birthday: string;
    quote?: string;
    localTime: string;
  };
  rowId: string;
  fetchLeads: () => void;
  isBlocked: boolean;
}

const LeadDetailCell = ({ initialDetails, rowId, fetchLeads, isBlocked }: LeadDetailCellProps) => {
  const dispatch = useAppDispatch();
  const { fullName, phone, email, address1, address2, birthday, quote, localTime } = initialDetails;

  const [copied, setCopied] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [quoteValue, setQuoteValue] = useState<string>("");

  const { triggerPostRequest, loading } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);

  const handleDialogOpen = (value: string) => {
    setQuoteValue(value);
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleDialogSubmit = async (newValue: string) => {
    const response = await triggerPostRequest({
      id: rowId,
      quoteStatus: newValue
    });
    if (response) {
      // Update lead in Redux store
      dispatch(updateLead({
        id: rowId,
        initialDetails: {
          ...initialDetails,
          quote: newValue
        }
      }));
    }
    fetchLeads();
    setOpenDialog(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, py: 1, opacity: isBlocked ? 0.4 : 1 }}>
      {loading && <Loader />}
      {fullName && <Typography sx={{ fontWeight: 700 }}>{fullName}</Typography>}

      {phone && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {phone}
          </Typography>
          <IconButton size="small" onClick={handleCopy} disabled={isBlocked}>
            {copied ? <DoneIcon fontSize="small" sx={{ color: colors.White }} /> : <ContentCopyIcon fontSize="small" sx={{ color: colors.White }} />}
          </IconButton>
        </Box>
      )}

      {email && <Typography variant="body2">{email}</Typography>}

      {(address1 || address2) && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box>
            {address1 && <Typography variant="body2">{address1}</Typography>}
            {address2 && <Typography variant="body2">{address2}</Typography>}
          </Box>
          <LocationOnIcon fontSize="small" sx={{ color: colors.White }} />
        </Box>
      )}

      {birthday && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2">
            <b>Birthday:</b> {birthday}
          </Typography>
          <CakeIcon fontSize="small" sx={{ color: colors.White }} />
        </Box>
      )}

      {quote && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2">
            <b>Quote:</b>{" "}
            <Box
              component="span"
              sx={{
                color: quote === "Not set" ? colors.Error : "inherit",
                fontWeight: 500,
                ml: 0.5,
                display: "inline"
              }}
            >
              {quote}
            </Box>
          </Typography>
          <IconButton size="small" onClick={() => handleDialogOpen(quote)} disabled={isBlocked}>
            <EditIcon fontSize="small" sx={{ color: colors.White }} />
          </IconButton>
        </Box>
      )}

      {localTime && (
        <Typography variant="body2">
          <b>Local time:</b> {localTime}
        </Typography>
      )}

      {phone && (
        <Button
          disabled={isBlocked}
          variant="text"
          startIcon={<SmsIcon />}
          sx={{
            alignSelf: "flex-start",
            p: 0,
            minWidth: 0,
            color: "primary.main",
            fontWeight: 600,
            mt: 0.5,
            textTransform: "none",
            "&.Mui-disabled": { color: colors.White }
          }}
        >
          Send SMS
        </Button>
      )}

      <CustomDialog
        open={openDialog}
        onClose={handleDialogClose}
        onConfirm={() => handleDialogSubmit(quoteValue)}
        title="Edit quote"
        confirmButtonLabel="Save"
        cancelButtonLabel="Cancel"
      >
        <TextField placeholder="Enter new value for quote" value={quoteValue} onChange={(e) => setQuoteValue(e.target.value)} />
      </CustomDialog>
    </Box>
  );
};

export default LeadDetailCell;
