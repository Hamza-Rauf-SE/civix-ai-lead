/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Controller } from "react-hook-form";
import { Checkbox, FormControlLabel, CheckboxProps } from "@mui/material";
import colors from "@/styles/Colors";

interface CustomCheckboxProps extends CheckboxProps {
  name: string;
  control: any;
  label?: string | React.ReactNode;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({ name, control, label = "", ...props }) => (
  <Controller
    name={name}
    control={control}
    render={({ field: { onChange, value, ref } }) => (
      <FormControlLabel
        control={
          <Checkbox
            sx={{
              color: colors.White
            }}
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            inputRef={ref}
            {...props}
          />
        }
        label={label}
      />
    )}
  />
);

export default CustomCheckbox;
