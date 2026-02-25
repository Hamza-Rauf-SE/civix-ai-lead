/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC, useState } from "react";
import colors from "@/styles/Colors";
import { Controller } from "react-hook-form";
import PortalErrorMsg from "../PortalErrorMsg";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Box,
  TextField,
  IconButton,
  Typography,
  InputAdornment,
} from "@mui/material";

interface PasswordFieldProps {
  control: any;
  name: string;
  label: string;
  placeholder: string;
  notRequired?: boolean;
}

const PasswordField: FC<PasswordFieldProps> = ({
  control,
  name,
  label,
  placeholder,
  notRequired = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Box
          gap="6px"
          width="100%"
          sx={{
            display: "flex",
            flexDirection: "column",
          }}
          id={name}>
          <Box
            minWidth="158px"
            gap="7px"
            sx={{ display: "flex", justifyContent: "space-between" }}
            alignItems="center">
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: "20px",
                textAlign: "left",
              }}
              color={colors.White}>
              {label}
            </Typography>
            {notRequired && (
              <Typography
                variant="labelSB"
                fontWeight="500"
                color={colors.Mischka}>
                {"*optional"}
              </Typography>
            )}
          </Box>

          <TextField
            placeholder={placeholder}
            type={showPassword ? "text" : "password"}
            onChange={onChange}
            value={value}
            sx={{
              backgroundColor: "transparent",
              "& .MuiInputBase-root": {
                backgroundColor: "transparent",
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleTogglePassword}
                    edge="end">
                    {showPassword ? (
                      <VisibilityOff
                        sx={{ fontSize: 20, color: colors.White }}
                      />
                    ) : (
                      <Visibility sx={{ fontSize: 20, color: colors.White }} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            fullWidth
          />
          <PortalErrorMsg error={error?.message} />
        </Box>
      )}
    />
  );
};

export default PasswordField;
