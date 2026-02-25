import { FC } from "react";
import colors from "@/styles/Colors";
import { Snackbar, Alert, SnackbarProps } from "@mui/material";

interface CustomSnackbarProps extends SnackbarProps {
  message: string;
  severity: "success" | "error" | "info" | "warning";
}

const CustomSnackbar: FC<CustomSnackbarProps> = ({
  message,
  severity,
  open,
  onClose,
  ...props
}) => {
  let backgroundColor = colors.Info;

  if (severity === "success") {
    backgroundColor = colors.ForgottenPurple;
  } else if (severity === "error") {
    backgroundColor = colors.Error;
  } else if (severity === "warning") {
    backgroundColor = colors.Warning;
  }

  return (
    <Snackbar
      {...props}
      open={open}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      autoHideDuration={3000}>
      <Alert
        sx={{
          backgroundColor,
          color: colors.White,
          "& .MuiAlert-icon": {
            color: colors.White,
          },
        }}
        severity={severity}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default CustomSnackbar;
