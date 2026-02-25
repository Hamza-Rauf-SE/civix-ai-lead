"use client";
import React from "react";
import { Controller, Control, FieldValues } from "react-hook-form";
import { Box, Typography, Button, FormControl, Select, MenuItem, Menu } from "@mui/material";
import colors from "@/styles/Colors";
import { useAppSelector } from "@/redux/hooks";

interface LeadAttachmentPopoverProps<T extends FieldValues = Record<string, unknown>> {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  selectedLead: string;
  onLeadChange: (leadId: string) => void;
  onAttach: () => void;
  dropdownControl?: {
    control: Control<T>;
  };
}

const LeadAttachmentPopover: React.FC<LeadAttachmentPopoverProps> = ({ anchorEl, open, onClose, selectedLead, onLeadChange, onAttach, dropdownControl }) => {
  const leads = useAppSelector((state) => state.leadsReducer.leads);
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          backgroundColor: colors.RichBlack,
          color: colors.White,
          borderRadius: "8px",
          padding: "10px",
          minWidth: "250px",
          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.4)"
        }
      }}
    >
      <Box sx={{ p: 1 }}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Attach Lead to Pipeline
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Controller
            control={dropdownControl?.control || undefined}
            name="lead"
            render={() => (
              <FormControl fullWidth>
                <Typography sx={{ mb: 1, fontSize: "14px" }} color={colors.White}>
                  Select Lead
                </Typography>
                <Select
                  value={selectedLead}
                  onChange={(e) => onLeadChange(e.target.value as string)}
                  displayEmpty
                  sx={{
                    color: colors.White,
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.Charcoal
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.MajorelleBlue
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.MajorelleBlue
                    }
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: colors.RichBlack,
                        color: colors.White,
                        borderRadius: "8px"
                      }
                    }
                  }}
                >
                  <MenuItem value="" disabled>
                    <Typography sx={{ color: colors.Mischka, opacity: 0.7 }}>Select a lead</Typography>
                  </MenuItem>
                  {leads.map((lead) => (
                    <MenuItem key={lead.id} value={lead.id}>
                      {lead.initialDetails.fullName || "Unnamed Lead"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
        </Box>
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
          <Button onClick={onClose} sx={{ color: colors.Mischka, mr: 1 }}>
            Cancel
          </Button>
          <Button onClick={onAttach} sx={{ color: colors.MajorelleBlue }}>
            Attach
          </Button>
        </Box>
      </Box>
    </Menu>
  );
};

export default LeadAttachmentPopover;
