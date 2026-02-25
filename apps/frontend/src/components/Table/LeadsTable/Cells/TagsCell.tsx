import React, { useState } from "react";
import { Box, Button, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import Loader from "@/components/Loader";
import CustomDialog from "@/components/CustomDialog";
import useCall from "@/hooks/useCall";
import colors from "@/styles/Colors";
import { UPDATE_LEAD_ROUTE } from "@/utils/constants";
import { REQUEST_TYPES } from "@/utils/types";
import Chip from "@/components/Chip";
import { useAppSelector } from "@/redux/hooks";

interface TagCellProps {
  tagsDetails: {
    customFields: Record<string, string>;
    dispositions: string[] | string;
  };
  rowId: string;
  fetchLeads: () => void;
  isBlocked: boolean;
}

const TagsCell = ({ tagsDetails, rowId, fetchLeads, isBlocked }: TagCellProps) => {
  const [customFields, setCustomFields] = useState<Record<string, string>>(tagsDetails.customFields || {});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fieldKey, setFieldKey] = useState("");
  const [fieldValue, setFieldValue] = useState("");

  const { triggerPostRequest, loading } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);
  
  const reduxDispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => {
    setDialogOpen(false);
    setFieldKey("");
    setFieldValue("");
  };

  const handleSaveField = async () => {
    if (!fieldKey.trim()) return;

    const updatedFields = {
      ...customFields,
      [fieldKey.trim()]: fieldValue.trim()
    };

    setCustomFields(updatedFields);
    await triggerPostRequest({ id: rowId, customFields: updatedFields });
    fetchLeads();
    handleCloseDialog();
  };

  const handleDeleteTag = async (tagIdToRemove: string) => {
    const updatedTags = normalizedDispositions.filter(tagId => tagId !== tagIdToRemove);
    await triggerPostRequest({ id: rowId, dispositionTags: updatedTags });
    fetchLeads();
  };

  const normalizedDispositions: string[] = Array.isArray(tagsDetails.dispositions)
    ? tagsDetails.dispositions
    : typeof tagsDetails.dispositions === "string"
      ? tagsDetails.dispositions
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  const getDispositionTagDetails = (tagId: string) => {
    return reduxDispositionTags.find(tag => tag.id === tagId);
  };

  return (
    <Box
      sx={{
        width: "230px",
        minHeight: 60,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        opacity: isBlocked ? 0.4 : 1
      }}
    >
      {loading && <Loader />}
      {normalizedDispositions.length > 0 && (
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            mb: 1
          }}
        >
          {normalizedDispositions.map((tagId, idx) => {
            const tagDetails = getDispositionTagDetails(tagId);
            
            if (!tagDetails) {
              return (
                <Chip 
                  key={idx} 
                  label={tagId} 
                  onDelete={() => handleDeleteTag(tagId)}
                  showDeleteIcon={true}
                  backgroundColor={colors.MajorelleBlue}
                  textColor={colors.White}
                  iconColor={colors.White}
                />
              );
            }
            
            return (
              <Chip 
                key={idx} 
                label={tagDetails.name} 
                onDelete={() => handleDeleteTag(tagId)}
                showDeleteIcon={true}
                backgroundColor={tagDetails.backgroundColor || colors.MajorelleBlue}
                textColor={tagDetails.fontColor || colors.White}
                iconColor={tagDetails.fontColor || colors.White}
              />
            );
          })}
        </Box>
      )}
      {Object.entries(customFields).length > 0 && (
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 1,
            mb: 1
          }}
        >
          {Object.entries(customFields).map(([key, value], idx) => (
            <Box
              key={idx}
              sx={{
                fontSize: "14px",
                px: 1,
                py: 0.5,
                borderRadius: "4px",
                width: "100%",
                overflowWrap: "break-word"
              }}
            >
              <strong>{key}</strong>: {value}
            </Box>
          ))}
        </Box>
      )}

      <Button
        disabled={isBlocked}
        variant="outlined"
        startIcon={<AddIcon />}
        size="small"
        onClick={handleOpenDialog}
        sx={{
          fontSize: 13,
          fontWeight: 500,
          color: colors.MajorelleBlue,
          borderColor: "transparent",
          background: colors.White,
          textTransform: "none",
          px: 1.5,
          py: 1.5,
          minWidth: 0,
          width: "130px",
          "&.Mui-disabled": { color: colors.MajorelleBlue, backgroundColor: colors.White }
        }}
      >
        Add Field
      </Button>

      <CustomDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleSaveField}
        title="Add a Custom Field"
        confirmButtonLabel="Save"
        cancelButtonLabel="Cancel"
      >
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField placeholder="Field Key" value={fieldKey} onChange={(e) => setFieldKey(e.target.value)} size="small" fullWidth />
          <TextField placeholder="Field Value" value={fieldValue} onChange={(e) => setFieldValue(e.target.value)} size="small" fullWidth />
        </Box>
      </CustomDialog>
    </Box>
  );
};

export default TagsCell;
