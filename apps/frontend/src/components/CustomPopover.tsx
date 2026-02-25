import React from "react";
import { Popover, PopoverOrigin, Box, Typography } from "@mui/material";
import colors from "@/styles/Colors";

interface Action {
  label: string;
  onClick: () => void;
  selected?: boolean;
  danger?: boolean;
}

interface CustomPopoverProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  actions: Action[];
  anchorOrigin?: PopoverOrigin;
  transformOrigin?: PopoverOrigin;
}

const CustomPopover: React.FC<CustomPopoverProps> = ({
  anchorEl,
  open,
  onClose,
  actions,
  anchorOrigin = { vertical: "bottom", horizontal: "left" },
  transformOrigin = { vertical: "top", horizontal: "left" }
}) => {
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={anchorOrigin}
      transformOrigin={transformOrigin}
      sx={{
        "& .MuiPaper-root": {
          background: colors.RichBlack,
          borderRadius: "16px",
          width: "232px",
          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.4)"
        }
      }}
    >
      <Box sx={{ py: 1 }}>
        {actions.map((action, index) => {
          const isDisabled = action.selected === true;

          return (
            <Box
              key={index}
              onClick={() => {
                if (!isDisabled) {
                  action.onClick();
                  onClose();
                }
              }}
              sx={{
                padding: "8px 16px",
                cursor: isDisabled ? "not-allowed" : "pointer",
                opacity: isDisabled ? 0.5 : 1,
                "&:hover": {
                  background: isDisabled ? "transparent" : colors.Black
                }
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  color: action.danger ? "red" : colors.White,
                  fontSize: 14
                }}
              >
                {action.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Popover>
  );
};

export default CustomPopover;
