import React from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button } from "@mui/material";
import colors from "@/styles/Colors";

interface CustomDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode;
  confirmButtonLabel?: string;
  cancelButtonLabel?: string;
  confirmButtonColor?: string;
  cancelButtonColor?: string;
  width?: string;
}

const CustomDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmButtonLabel = "Confirm",
  cancelButtonLabel = "Cancel",
  confirmButtonColor = colors.White,
  cancelButtonColor = colors.White,
  width = "500px"
}: CustomDialogProps) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D)",
            borderRadius: 2,
            color: colors.White,
            maxWidth: width
          }
        }
      }}
    >
      <DialogTitle sx={{ p: 2, borderBottom: `0.5px solid ${colors.Charcoal}` }}>{title}</DialogTitle>
      <DialogContent sx={{ p: 2, mt: 2 }}>{children}</DialogContent>
      <DialogActions sx={{ p: 2, borderTop: `0.5px solid ${colors.Charcoal}` }}>
        <Button onClick={onClose} sx={{ color: cancelButtonColor }}>
          {cancelButtonLabel}
        </Button>
        <Button onClick={onConfirm} sx={{ color: confirmButtonColor }}>
          {confirmButtonLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CustomDialog;
