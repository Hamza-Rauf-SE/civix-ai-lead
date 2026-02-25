import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import Loader from "@/components/Loader";
import { REQUEST_TYPES } from "@/utils/types";
import React, { useRef, useState } from "react";
import { UPDATE_LEAD_ROUTE } from "@/utils/constants";
import { useAppSelector } from "@/redux/hooks";
import MenuIcon from "@mui/icons-material/MoreVertSharp";
import PhoneIcon from "@mui/icons-material/LocalPhoneSharp";
import { Box, TextField, Stack, Button } from "@mui/material";
import CustomPopover from "@/components/CustomPopover";
// import ScheduleIcon from "@mui/icons-material/Schedule";
// import AttachIcon from "@mui/icons-material/AttachFile";
import Modal from "@/components/Modal/Modal";
import AssignAgent from "@/components/AssignAgent";

interface NoteCellProps {
  agentId: string | null;
  note: string;
  dispositionTags: string[] | string;
  phoneNumber: string;
  rowId: string;
  scheduledTime: string;
  fetchLeads: () => void;
  onCallClick?: (phone: string) => void;
  isBlocked: boolean;
  onScheduleClick?: (id: string, time: string) => void;
}

const NoteCell = ({  note, dispositionTags, phoneNumber, rowId, fetchLeads, onCallClick, isBlocked }: NoteCellProps) => {
  const prevNotes = useRef(note || "");
  const [notes, setNotes] = useState(note || "");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [open, setOpen] = useState(false);

  const { triggerPostRequest, loading } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);
  
  const reduxDispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);

  const handleBlur = async () => {
    if (notes !== prevNotes.current) {
      await triggerPostRequest({
        id: rowId,
        notes
      });
      fetchLeads();
      prevNotes.current = notes;
    }
  };

  const handleCallClick = () => {
    onCallClick?.(phoneNumber);
  };

  // const handleScheduleClick = () => {
  //   onScheduleClick?.(rowId, scheduledTime);
  // };

  // const handleAssignClick = () => {
  //   setOpen(true);
  // };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const [selectedTags, setSelectedTags] = useState<string[]>(
    Array.isArray(dispositionTags) ? dispositionTags : typeof dispositionTags === "string" ? dispositionTags.split(",") : []
  );

  const handleToggleTag = async (tagValue: string) => {
    let updatedTags: string[] = [];

    if (selectedTags.includes(tagValue)) {
      updatedTags = selectedTags.filter((tag) => tag !== tagValue);
    } else {
      updatedTags = [...selectedTags, tagValue];
    }

    setSelectedTags(updatedTags);

    await triggerPostRequest({
      id: rowId,
      dispositionTags: updatedTags
    });

    fetchLeads();
  };

  const dispositionActions = reduxDispositionTags.map((tag) => ({
    label: tag.name,
    onClick: () => handleToggleTag(tag.id),
    selected: selectedTags.includes(tag.id)
  }));

  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, opacity: isBlocked ? 0.4 : 1, flex: 1, alignSelf: "stretch" }}>
      {loading && <Loader />}
      <TextField
        disabled={isBlocked}
        multiline
        minRows={3}
        maxRows={10}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={handleBlur}
        fullWidth
        variant="outlined"
        size="small"
        placeholder="Enter additional notes here..."
        sx={{
          maxWidth: "400px",
          height: "100%",
          overflow: "auto",
          "& .MuiOutlinedInput-root": {
            borderRadius: "4px"
          },

          "& textarea": {
            height: "100px",
            resize: "vertical",
            overflow: "auto",
            "&.Mui-disabled": { WebkitTextFillColor: "white" }
          },
          "& .MuiInputBase-root": { fontSize: 14, "&.Mui-disabled": { "&:hover": { borderColor: "#AEB0F1", borderRadius: 1 } } }
        }}
      />
      <Box sx={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", height: "100%", gap: 20 }}>
        <Stack direction="column" spacing={1} flex={1}>
          <Button
            disabled={isBlocked}
            onClick={handleCallClick}
            variant="contained"
            startIcon={<PhoneIcon fontSize="small" />}
            sx={{
              alignSelf: "flex-end",
              color: colors.White,
              backgroundColor: colors.MajorelleBlue,
              "&.Mui-disabled": { color: colors.White, backgroundColor: colors.MajorelleBlue },
              "&.MuiButton-root": { fontSize: "14px", fontWeight: "400", height: "30px", width: "185px", minWidth: "0px", justifyContent: "flex-start" }
            }}
          >
            Click to Call
          </Button>
          {/* {agentId && (
            <Button
              disabled={isBlocked}
              variant="contained"
              startIcon={<ScheduleIcon fontSize="small" />}
              sx={{
                alignSelf: "flex-end",
                color: colors.White,
                backgroundColor: colors.MajorelleBlue,
                "&.Mui-disabled": { color: colors.White, backgroundColor: colors.MajorelleBlue },
                "&.MuiButton-root": { fontSize: "14px", fontWeight: "400", height: "30px", width: "185px", minWidth: "0px", justifyContent: "flex-start" }
              }}
              onClick={handleScheduleClick}
            >
              Schedule AI Call
            </Button>
          )} */}

          <Button
            disabled={isBlocked}
            variant="contained"
            startIcon={<MenuIcon fontSize="small" />}
            sx={{
              alignSelf: "flex-end",
              color: colors.White,
              backgroundColor: colors.MajorelleBlue,
              "&.Mui-disabled": { color: colors.White, backgroundColor: colors.MajorelleBlue },
              "&.MuiButton-root": { fontSize: "14px", fontWeight: "400", height: "30px", width: "185px", minWidth: "0px", justifyContent: "flex-start" }
            }}
            onClick={handlePopoverOpen}
          >
            Disposition
          </Button>
        </Stack>
        {/* {!agentId && (
          <Button
            disabled={isBlocked}
            variant="contained"
            startIcon={<AttachIcon fontSize="small" />}
            sx={{
              alignSelf: "flex-end",
              color: colors.MajorelleBlue,
              backgroundColor: colors.White,
              "&.Mui-disabled": { color: colors.MajorelleBlue, backgroundColor: colors.White },
              "&.MuiButton-root": { fontSize: "14px", fontWeight: "400", height: "30px", width: "185px", minWidth: "0px", justifyContent: "flex-start" }
            }}
            onClick={handleAssignClick}
          >
            Attach Agent
          </Button>
        )} */}
      </Box>

      <Modal open={open} onClose={() => setOpen(false)} title="Select AI Assistant" maxWidth="400px">
        <AssignAgent rowId={rowId} fetchLeads={fetchLeads} setOpen={setOpen} />
      </Modal>

      <CustomPopover
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handlePopoverClose}
        actions={dispositionActions}
        anchorOrigin={{ vertical: "center", horizontal: "right" }}
        transformOrigin={{ vertical: "center", horizontal: "left" }}
      />
    </Box>
  );
};

export default NoteCell;
