/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Controller } from "react-hook-form";
import { Switch, FormControlLabel } from "@mui/material";
import colors from "@/styles/Colors";

interface CustomRadioSwitchProps {
  control: any;
  name: string;
  label?: string;
  minWidth?: string;
}
const CustomRadioSwitch: React.FC<CustomRadioSwitchProps> = ({ name, control, label = "", minWidth = "200px", ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value }, fieldState: {} }) => (
        <FormControlLabel
          sx={{ minWidth: minWidth }}
          control={
            <Switch
              sx={{
                "& .MuiSwitch-thumb": {
                  backgroundColor: colors.MajorelleBlue
                }
              }}
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              {...props}
            />
          }
          label={label}
        />
      )}
    />
  );
};

export default CustomRadioSwitch;
